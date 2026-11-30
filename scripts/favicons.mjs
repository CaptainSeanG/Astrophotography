// Run after HTML generation and before publishing. No runtime dependencies.
import {readFileSync, writeFileSync, readdirSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
const sizes = [16,32,48,192];
const links = [
  '<link rel="icon" href="/Astrophotography/favicon.ico" sizes="16x16 32x32 48x48">',
  ...sizes.map(n => `<link rel="icon" type="image/png" sizes="${n}x${n}" href="/Astrophotography/favicon-${n}x${n}.png">`),
  '<link rel="icon" type="image/svg+xml" sizes="any" href="/Astrophotography/favicon.svg">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/Astrophotography/apple-touch-icon.png">'
];
const block = `<!-- astronomy-favicons:start -->\n  ${links.join('\n  ')}\n  <!-- astronomy-favicons:end -->`;
for (const file of readdirSync(root).filter(f => f.endsWith('.html'))) {
  const path = join(root,file);
  let html = readFileSync(path,'utf8');
  if (process.argv.includes('--write')) {
    html = html.replace(/\s*<!-- astronomy-favicons:start -->[\s\S]*?<!-- astronomy-favicons:end -->/g, '')
      .replace(/\s*<link\b(?=[^>]*\brel=["'](?:shortcut icon|icon|apple-touch-icon)["'])[^>]*>/gi, '');
    assert(html.includes('</head>'), `${file}: missing head`);
    html = html.replace('</head>', `  ${block}\n</head>`);
    writeFileSync(path,html);
  }
  for (const link of links) assert(html.includes(link), `${file}: favicon missing; run node scripts/favicons.mjs --write`);
}
for (const n of [...sizes,180]) {
  const p = join(root,n===180?'apple-touch-icon.png':`favicon-${n}x${n}.png`);
  const png = readFileSync(p);
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),n); assert.equal(png.readUInt32BE(20),n);
}
const ico = readFileSync(join(root,'favicon.ico'));
assert.equal(ico.readUInt16LE(2),1); assert.equal(ico.readUInt16LE(4),3);
for (const [i,n] of [16,32,48].entries()) {
  const offset=6+i*16;
  assert.equal(ico[offset],n); assert.equal(ico[offset+1],n);
  assert(ico.readUInt32LE(offset+12)+ico.readUInt32LE(offset+8)<=ico.length);
}
assert(existsSync(join(root,'favicon.svg')));
console.log('Favicon references, files, PNG dimensions and ICO entries validated.');
