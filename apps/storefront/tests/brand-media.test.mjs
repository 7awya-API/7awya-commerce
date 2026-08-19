import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const assetsRoot = path.resolve("public/assets");

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

test("GARHY TECH brand asset is intact and intro media is absent", async () => {
  const logo = await readFile(path.join(assetsRoot, "garhy-tech-logo.webp"));
  assert.equal(logo.byteLength, 5658);
  assert.equal(logo.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(logo.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(sha256(logo), "3922b7d1be2a4a78859671ffe02a04bc5e5143f4fb7deb7f292a87549ec8517a");

  await assert.rejects(access(path.join(assetsRoot, "logo.png")));
  await assert.rejects(access(path.join(assetsRoot, "intro")));
});
