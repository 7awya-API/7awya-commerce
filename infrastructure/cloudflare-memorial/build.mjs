import assert from 'node:assert/strict';
import { mkdir, rm, cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const source='projects/invitations/amira-memorial-2026',out='cloudflare-preview-output';
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const path of ['index.html','app.js','styles.css','assets'])await cp(join(source,path),join(out,path),{recursive:true});
const config=JSON.parse(await readFile(join(source,'vercel.json'),'utf8'));
const global=config.headers.find(x=>x.source==='/(.*)');
assert.ok(global,'Missing production response configuration');
const headers=global.headers.filter(x=>x.key.toLowerCase()!=='cache-control').map(x=>'  '+x.key+': '+x.value);
headers.push('  Cache-Control: no-store','  X-Robots-Tag: noindex, noarchive, nofollow');
await writeFile(join(out,'_headers'),'/*\n'+headers.join('\n')+'\n');
await writeFile(join(out,'404.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>Not found</title><h1>404</h1><p>This page was not found.</p></html>\n');
const html=await readFile(join(out,'index.html'),'utf8');
assert.ok(html.includes('lang="ar"')&&html.includes('dir="rtl"'),'Arabic RTL source contract missing');
for(const file of ['index.html','app.js','styles.css','assets/memorial-mark.svg']){
  assert.deepEqual(await readFile(join(out,file)),await readFile(join(source,file)));
}
console.log('Pinned memorial preview built; all four public source files byte-identical; configuration/secrets excluded.');
