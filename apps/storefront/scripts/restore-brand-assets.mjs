#!/usr/bin/env node
/**
 * Restores the approved binary brand artwork (living masthead scenes and the
 * GT next-gen cart) from the pinned design commit into public/assets before
 * the Cloudflare build. The artwork lives in git history; this keeps binary
 * uploads out of text-only tooling while making every build deterministic.
 *
 * Fails the build loudly if an asset can be neither found locally nor
 * restored, so production can never ship with a missing masthead.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const DESIGN_COMMIT = "874f80804420d7ad1e231f6dd6ec40d0f03c3207";
const DESIGN_REF = "refs/heads/keep/release-images-20261112";
const ASSETS = [
  "garhy-cart-3d.webp",
  "gt-mobile-header-hd.webp",
  "gt-mobile-header.webp",
  "gt-hero-night.webp",
  "gt-hero-flow.webp",
];

const outDir = path.resolve("public/assets");

function git(args, options = {}) {
  return execFileSync("git", args, {
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });
}

function hasCommit() {
  try {
    git(["cat-file", "-e", `${DESIGN_COMMIT}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

function ensureCommit() {
  if (hasCommit()) return true;
  for (const target of [DESIGN_COMMIT, DESIGN_REF]) {
    try {
      git(["fetch", "--no-tags", "--depth=1", "origin", target]);
      if (hasCommit()) return true;
    } catch {
      // try the next fetch target
    }
  }
  return false;
}

const missing = ASSETS.filter((name) => !existsSync(path.join(outDir, name)));
if (missing.length === 0) {
  console.log("[brand-assets] all artwork already present");
  process.exit(0);
}

if (!ensureCommit()) {
  console.error(`[brand-assets] cannot reach design commit ${DESIGN_COMMIT}; missing: ${missing.join(", ")}`);
  process.exit(1);
}

const prefix = git(["rev-parse", "--show-prefix"]).toString().trim();
mkdirSync(outDir, { recursive: true });
for (const name of missing) {
  const blob = git(["show", `${DESIGN_COMMIT}:${prefix}public/assets/${name}`]);
  if (!blob.length) {
    console.error(`[brand-assets] empty blob for ${name}`);
    process.exit(1);
  }
  writeFileSync(path.join(outDir, name), blob);
  console.log(`[brand-assets] restored ${name} (${blob.length} bytes)`);
}
