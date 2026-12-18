// Renders public/favicon.svg to the PNG icons used by iOS/Android and old browsers.
import sharp from 'sharp';
const svg = 'public/favicon.svg';
for (const [file, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['favicon-32.png', 32]]) {
  await sharp(svg, { density: 1200 }).resize(size, size).png().toFile(`public/${file}`);
  console.log(`public/${file}`);
}
