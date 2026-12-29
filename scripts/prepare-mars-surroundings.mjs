// Prepara lo que rodea al paseo por Marte, en src/assets/gale:
// - distance.bin y distance.json: relieve lejano real, de scripts/download-mars-distance.mjs.
// - tone.bin: brillo medio de la foto orbital cada 4 m. Decide dónde hay más piedras.
// Uso: node scripts/prepare-mars-surroundings.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../data-originals/gale/', import.meta.url));
const output = fileURLToPath(new URL('../src/assets/gale/', import.meta.url));
const json = async (name) => JSON.parse(await readFile(`${source}${name}.json`, 'utf8'));
const [elevation, photo, distance] = await Promise.all([json('elevation'), json('photo'), json('distance')]);

const raw = await readFile(`${source}distance.f32`);
const heights = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
let [lowest, highest, missing] = [Infinity, -Infinity, 0];
for (const height of heights) {
  if (!(height > -9000)) missing++;
  else [lowest, highest] = [Math.min(lowest, height), Math.max(highest, height)];
}
// El valor 0 marca dónde no hay datos: ahí no se dibuja nada.
const step = (highest - lowest) / 65534;
await writeFile(`${output}distance.bin`, Uint16Array.from(heights, (height) =>
  height > -9000 ? 1 + Math.round((height - lowest) / step) : 0));
await writeFile(`${output}distance.json`, `${JSON.stringify({
  base: Number((lowest - step).toFixed(4)),
  step: Number(step.toPrecision(9)),
  layers: distance.layers.map(({ step: spacing, west, north, width, height }) => ({ spacing, west, north, width, height })),
}, null, 2)}\n`);
console.log(`Relieve lejano: de ${lowest.toFixed(0)} a ${highest.toFixed(0)} m; sin datos, ${missing} de ${heights.length} puntos`);

// Mismo origen y mismos límites que la foto de scripts/prepare-mars-surface.mjs.
const [CELL, SIDE, BLACK, WHITE] = [4, 256, 12, 190];
const pixels = await readFile(`${source}photo.u8`);
const left = Math.round((elevation.west + 0.5 - photo.west) / photo.metresPerPixel);
const top = Math.round((photo.north - (elevation.north - 0.5)) / photo.metresPerPixel);
const across = CELL / photo.metresPerPixel;
await writeFile(`${output}tone.bin`, Uint8Array.from({ length: SIDE * SIDE }, (_, i) => {
  const [x, y] = [left + (i % SIDE) * across, top + Math.floor(i / SIDE) * across];
  let sum = 0;
  for (let dy = 0; dy < across; dy++) for (let dx = 0; dx < across; dx++) sum += pixels[(y + dy) * photo.width + x + dx];
  return Math.round(Math.min(1, Math.max(0, (sum / across ** 2 - BLACK) / (WHITE - BLACK))) * 255);
}));
