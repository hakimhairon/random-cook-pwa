// Rasterize original SVG icons to PNGs locally (no external assets/services).
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const base = readFileSync(join(dir, 'icon.svg'));
const maskable = readFileSync(join(dir, 'icon-maskable.svg'));

const targets = [
  { src: base, size: 192, out: 'icon-192.png' },
  { src: base, size: 512, out: 'icon-512.png' },
  { src: maskable, size: 512, out: 'icon-maskable-512.png' },
  { src: base, size: 180, out: 'apple-touch-icon.png' },
];

for (const t of targets) {
  await sharp(t.src, { density: 384 })
    .resize(t.size, t.size)
    .png()
    .toFile(join(dir, t.out));
  // eslint-disable-next-line no-console
  console.log(`Generated ${t.out} (${t.size}x${t.size})`);
}
