#!/usr/bin/env python3
"""GARHY TECH source-contact gate. Uses Python stdlib and Git tracked files only.

Protects the public/company contact surfaces from introducing any phone number
other than the verified founder's. It is not a substitute for access control,
secret scanning, review of PDFs/images, or a forensic scan of Git history.
"""
from __future__ import annotations

import hashlib
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
FOUNDER = "Ahmed Atef Ali Salem El Garhy"
ALLOWED_DIGITS = frozenset({"01222339088", "201222339088"})
TEXT_EXTENSIONS = frozenset({
    ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte",
    ".html", ".htm", ".css", ".scss", ".md", ".mdx", ".txt", ".json",
    ".jsonc", ".yaml", ".yml", ".toml", ".xml", ".php", ".sql", ".py",
    ".sh", ".rb", ".go", ".rs", ".java", ".kt", ".dart", ".astro",
    ".env", ".ini", ".properties", ".conf", ".csv", ".svg",
})
SPECIAL_TEXT_NAMES = frozenset({
    "README", "Dockerfile", "Procfile", "CODEOWNERS",
    ".env.example", ".dev.vars.example", ".gitignore",
})
# Concrete phone number shapes, not short country dialing codes or examples
# such as +20 (Egypt) and +968 (Oman) alone.
PATTERNS = (
    # Prefix + or 00 is unambiguous when followed by a complete dialable number.
    re.compile(r"(?<![\w@])(?:\+|00)\s?[1-9](?:[\d\s().-]{7,21})\d(?!\w)"),
    # Strict complete E.164 numeric formats; never flag dates, hashes or version IDs.
    re.compile(r"(?<!\w)(?:201[0125]\d{8}|968\d{8}|9647\d{9}|9715\d{8}|9665\d{8})(?!\w)"),
    # Egyptian national phone format (not an arbitrary 0-leading numeric ID).
    re.compile(r"(?<!\w)01[0125]\d{8}(?!\w)"),
)
CONTEXTUAL_LOCAL = re.compile(r"(?<![A-Za-z0-9])(?:[5-9]\d{7}|0[2-9]\d{7,9})(?![A-Za-z0-9])")
PHONE_CONTEXT = re.compile(
    r"tel:|wa\.me/|whatsapp|phone|mobile|telephone|contact|"
    r"\u0647\u0627\u062a\u0641|\u062a\u0644\u064a\u0641\u0648\u0646|"
    r"\u0648\u0627\u062a\u0633\u0627\u0628|\u0645\u0648\u0628\u0627\u064a\u0644|"
    r"\u0627\u062a\u0635\u0627\u0644", re.I
)
MAX_TEXT_BYTES = 20 * 1024 * 1024


def candidates(line: str):
    # Vector drawing path data are SVG coordinates, not phone numbers.
    # Strip only their tags, preserving any surrounding text/contact markup.
    line = re.sub(r"<path\\b[^>]*>", "", line, flags=re.IGNORECASE)
    seen: set[tuple[int, int]] = set()
    for regex in PATTERNS:
        for hit in regex.finditer(line):
            span = hit.span()
            if span not in seen:
                seen.add(span)
                yield hit.group()
    if PHONE_CONTEXT.search(line):
        for hit in CONTEXTUAL_LOCAL.finditer(line):
            span = hit.span()
            if span not in seen:
                seen.add(span)
                yield hit.group()


def is_nonfounder_phone(value: str) -> bool:
    digits = re.sub(r"\D", "", value)
    if digits.startswith("00"):
        digits = digits[2:]
    if not (8 <= len(digits) <= 15):
        return False
    return digits not in ALLOWED_DIGITS


def check_file(path: pathlib.Path) -> list[tuple[int, str]]:
    try:
        content = path.read_bytes()
    except OSError as exc:
        raise RuntimeError(f"unreadable file: {path}") from exc
    if len(content) > MAX_TEXT_BYTES:
        raise RuntimeError(f"text file too large to verify: {path}")
    if b"\x00" in content[:8192]:
        raise RuntimeError(f"binary content under text extension: {path}")
    text = content.decode("utf-8-sig")
    failures = []
    for line_no, line in enumerate(text.splitlines(), start=1):
        for value in candidates(line):
            if is_nonfounder_phone(value):
                # Do not reveal phone data in security CI logs.
                digest = hashlib.sha256(re.sub(r"\D", "", value).encode()).hexdigest()[:10]
                failures.append((line_no, digest))
    return failures


def self_test() -> None:
    allowed = [
        "01222339088", "+201222339088", "+20 122 233 9088",
        "201222339088", "tel:+201222339088",
        "https://wa.me/201222339088",
    ]
    local_other = "".join(map(str, (7, 6, 6, 4, 2, 6, 8, 8)))
    egypt_other = "".join(map(str, (0, 1, 0, 1, 2, 0, 6, 4, 3, 3, 4)))
    manager_other = "".join(map(str, (7, 2, 8, 0, 5, 1, 5, 6)))
    uae_other = "".join(map(str, (5, 0, 1, 2, 3, 4, 5, 6, 7)))
    forbidden = [
        "+968 " + local_other, "968" + local_other, egypt_other,
        "+971 " + uae_other, "tel:" + local_other, "Phone: " + manager_other,
    ]
    for item in allowed:
        assert not any(is_nonfounder_phone(s) for s in candidates(item)), item
    for item in forbidden:
        assert any(is_nonfounder_phone(s) for s in candidates(item)), item
    for harmless in ["Egypt dial code +20", "Oman dial code +968", "Date: 2026-10-10"]:
        assert not any(is_nonfounder_phone(s) for s in candidates(harmless)), harmless
    print("Founder-only contact scanner self-test: passed")


def main() -> int:
    if len(sys.argv) > 1 and sys.argv[1] == "--self-test":
        self_test()
        return 0
    tracked = subprocess.check_output(["git", "-C", str(ROOT), "ls-files", "-z"]).decode().split("\x00")
    scanned = 0
    findings = 0
    errors = 0
    for rel in tracked:
        if not rel:
            continue
        path = ROOT / rel
        if path.suffix.lower() not in TEXT_EXTENSIONS and path.name not in SPECIAL_TEXT_NAMES:
            continue
        if not path.is_file():
            continue
        try:
            problems = check_file(path)
            scanned += 1
            for line_no, fp in problems:
                print(f"BLOCKED: {rel}:{line_no}: non-founder phone detected (hash={fp})")
            findings += len(problems)
        except Exception as exc:
            errors += 1
            print(f"SCAN ERROR: {rel}: {type(exc).__name__}")
    print(f"Source contact audit: {scanned} text files checked, {findings} policy violations, {errors} scan errors")
    if findings or errors:
        print("Blocked: GARHY TECH has exactly one authorized corporate phone: +201222339088.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
