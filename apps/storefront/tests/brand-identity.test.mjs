// The storefront shipped two identities at once: the app icon carried the GT
// mark on navy and gold, while the inline components still drew the retired
// HGT monogram in #1769E0 and the social card still used it as its accent.
// These tests keep the surfaces in step and keep the wordmark drawn, not typed.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (rel) => readFile(new URL(rel, root), "utf8");

// The accent and band of the identity that was retired. If either reappears in
// a brand component, two surfaces have drifted apart again.
const RETIRED = [
  [0x17, 0x69, 0xe0],
  [0x0c, 0x44, 0x7c],
];

test("the wordmark is drawn, never typed", async () => {
  const [mark, paths] = await Promise.all([
    read("src/components/common/brand-mark.tsx"),
    read("src/components/common/brand-wordmark-path.ts"),
  ]);
  for (const [name, source] of [
    ["brand-mark.tsx", mark],
    ["brand-wordmark-path.ts", paths],
  ]) {
    assert.ok(
      !/<text[\s>]/.test(source),
      `${name} renders live <text>. The lockup needs glyphs from three Unicode ` +
        `blocks that no shipped face covers at once, so typed text would change ` +
        `width per device and draw tofu where the font falls short.`,
    );
  }
  const d = /WORDMARK_PATH =\s*\n?\s*"([^"]*)"/.exec(paths);
  assert.ok(d, "WORDMARK_PATH is gone");
  assert.ok(d[1].length > 1_000, "the wordmark path is too short to be the full lockup");
  assert.match(paths, /WORDMARK_VIEWBOX = "0 0 \d+ 200"/, "the wordmark viewBox lost its fixed ink height");
});

test("the inline mark carries the shipped identity, not the retired one", async () => {
  const mark = await read("src/components/common/brand-mark.tsx");
  for (const [r, g, b] of RETIRED) {
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    assert.ok(
      !new RegExp(hex, "i").test(mark),
      `brand-mark.tsx still paints ${hex}, a colour of the retired identity`,
    );
  }
  assert.match(mark, /#000824|#00143D|#001F5B/i, "the mark lost its navy field");
  assert.match(mark, /#E2A22D|#FCD96F|#8A662B/i, "the mark lost its gold");
  // Several marks render on one page; colliding gradient ids would make the
  // document invalid and let one instance repaint another.
  assert.match(mark, /useId\(\)/, "gradient ids must be per-instance");
  assert.ok(
    !/\bid="[a-z-]+"/.test(mark),
    "a gradient id is hard-coded; two marks on one page would collide",
  );
});

test("the guest watermark draws the same mark as everything else", async () => {
  const source = await read("src/routes/__root.tsx");
  const uri = /url\("(data:image\/svg\+xml,[^"]+)"\)/.exec(source);
  assert.ok(uri, "the guest watermark is gone");
  const svg = decodeURIComponent(uri[1].slice("data:image/svg+xml,".length));
  for (const [r, g, b] of RETIRED) {
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    assert.ok(
      !new RegExp(hex, "i").test(svg),
      `the guest watermark still paints ${hex}; it carries the retired monogram`,
    );
  }
  const mark = await read("src/components/common/brand-mark.tsx");
  const gt = /const GT_PATH =\s*\n?\s*"([^"]*)"/.exec(mark);
  assert.ok(gt, "GT_PATH is gone");
  assert.ok(
    svg.includes(gt[1]),
    "the guest watermark draws a different monogram from the inline mark",
  );
  assert.match(svg, /aria-label="Hawiya Store"/, "the watermark lost its accessible name");
});

test("the social card previews the identity it ships", async () => {
  const source = await read("src/routes/og[.]png.ts");
  const chunks = /DATA_BASE64\s*=\s*((?:\s*"[^"]*"\s*\+?)+)\s*;/.exec(source);
  assert.ok(chunks, "the social card payload is gone");
  const png = Buffer.from([...chunks[1].matchAll(/"([^"]*)"/g)].map((m) => m[1]).join(""), "base64");

  assert.ok(
    png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "the social card is not a PNG",
  );
  assert.equal(png.readUInt32BE(16), 1200, "social cards must stay 1200px wide");
  assert.equal(png.readUInt32BE(20), 630, "social cards must stay 630px tall");

  // Walk the chunks to the palette rather than guessing an offset.
  const palette = [];
  for (let at = 8; at + 8 <= png.length; ) {
    const len = png.readUInt32BE(at);
    const type = png.toString("ascii", at + 4, at + 8);
    if (type === "PLTE") {
      for (let i = 0; i < len; i += 3) {
        palette.push([png[at + 8 + i], png[at + 9 + i], png[at + 10 + i]]);
      }
      break;
    }
    if (type === "IDAT" || type === "IEND") break;
    at += 12 + len;
  }
  assert.ok(palette.length > 0, "the social card has no palette to check");

  const near = ([r, g, b], [R, G, B], tol) =>
    Math.abs(r - R) <= tol && Math.abs(g - G) <= tol && Math.abs(b - B) <= tol;

  for (const retired of RETIRED) {
    const hit = palette.find((c) => near(c, retired, 24));
    assert.ok(
      !hit,
      `the social card still carries the retired accent rgb(${retired}); ` +
        `a shared link would preview an identity the app icon no longer uses`,
    );
  }
  assert.ok(
    palette.some(([r, g, b]) => r < 40 && g < 45 && b < 70),
    "the social card lost its navy field",
  );
  assert.ok(
    palette.some(([r, g, b]) => r > 170 && g > 120 && b < 130 && r > b),
    "the social card lost its gold",
  );
});
