// npm install --no-save --package-lock=false sharp
// node scripts/render-favicons.cjs
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
(async () => {
  const root = path.resolve(__dirname, '..');
  const source = fs.readFileSync(path.join(root, 'favicon.svg'));
  for (const n of [16, 32, 48, 180, 192]) {
    const {data, info} = await sharp(source, {density: 384}).resize(n, n).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    // Remove subpixel resampling residue at the four transparent outer corners.
    for (const i of [0, n-1, n*(n-1), n*n-1]) data[i*4+3] = 0;
    await sharp(data, {raw: info}).png().toFile(path.join(root, n === 180 ? 'apple-touch-icon.png' : `favicon-${n}x${n}.png`));
  }
  const images = [16,32,48].map(n => fs.readFileSync(path.join(root, `favicon-${n}x${n}.png`)));
  const header = Buffer.alloc(54);
  header.writeUInt16LE(1,2); header.writeUInt16LE(3,4);
  let offset = 54;
  images.forEach((image,i) => {
    const p = 6+i*16;
    header[p] = header[p+1] = [16,32,48][i];
    header.writeUInt16LE(1,p+4); header.writeUInt16LE(32,p+6);
    header.writeUInt32LE(image.length,p+8); header.writeUInt32LE(offset,p+12);
    offset += image.length;
  });
  fs.writeFileSync(path.join(root, 'favicon.ico'), Buffer.concat([header,...images]));
  console.log('Generated PNG and ICO assets from favicon.svg.');
})().catch(error => { console.error(error); process.exitCode=1; });
