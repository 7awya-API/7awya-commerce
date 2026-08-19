import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const assetsRoot = path.resolve("public/assets");
const videoParts = Array.from(
  { length: 12 },
  (_, index) => path.join(assetsRoot, "intro", `garhy-intro.${String(index).padStart(2, "0")}.b64`),
);

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

test("GARHY TECH optimized brand media is intact", async () => {
  const logo = await readFile(path.join(assetsRoot, "garhy-tech-logo.webp"));
  assert.equal(logo.byteLength, 5658);
  assert.equal(logo.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(logo.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(sha256(logo), "3922b7d1be2a4a78859671ffe02a04bc5e5143f4fb7deb7f292a87549ec8517a");

  const poster = await readFile(path.join(assetsRoot, "intro", "garhy-intro-poster.webp"));
  assert.equal(poster.byteLength, 3208);
  assert.equal(poster.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(poster.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(sha256(poster), "106f5f910ba09ef04cb736475950e17e13d37527f02beff05b9833044e68d603");

  const encodedParts = await Promise.all(videoParts.map((part) => readFile(part, "utf8")));
  const video = Buffer.from(encodedParts.join("").replace(/\s+/g, ""), "base64");
  assert.equal(video.byteLength, 53252);
  assert.equal(video.subarray(4, 8).toString("ascii"), "ftyp");
  assert.equal(sha256(video), "d3add5af83a6b04cfad84d842dc366ab970d2353da44349942ff5e5b8c384d5d");

  await assert.rejects(access(path.join(assetsRoot, "logo.png")));
});
