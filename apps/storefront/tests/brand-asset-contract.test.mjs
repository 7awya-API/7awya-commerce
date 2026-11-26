import assert from "node:assert/strict"; import {readFileSync} from "node:fs"; import test from "node:test"; const read=(p)=>readFileSync(p,"utf8");
test("storefront is image-free by contract",()=>{const root=read("src/routes/__root.tsx");const manifest=JSON.parse(read("public/manifest.webmanifest"));assert.match(root,/img, picture, video, canvas/);assert.equal(manifest.icons.length,0);});
