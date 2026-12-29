// Convierte los recortes de scripts/download-mars-surface.mjs en los archivos ligeros de src/assets/gale.
// Uso: node scripts/prepare-mars-surface.mjs
//
// Zona: Murray Buttes, cráter Gale. Sistema de referencia en scripts/download-mars-surface.mjs.
// - Terreno que se ve: 1024 x 1024 m.
// - Zona transitable: 480 x 480 m, sin la costura del mosaico, que está justo al este: allí el
//   relieve viene de otro par de fotos, con un escalón de casi 1 m y más ruido.
// No se suaviza, exagera ni completa nada. Las alturas se redondean a menos de 1 mm.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = fileURLToPath(new URL('../data-originals/gale/', import.meta.url));
const output = fileURLToPath(new URL('../src/assets/gale/', import.meta.url));
const CELLS = 1024;
const POINTS = CELLS + 1;
/** Zona transitable en metros desde la esquina noroeste del recorte. */
const WALKABLE = { west: 130, east: 610, north: 240, south: 720 };
/** Punto de partida: por donde pasó Curiosity el sol 1446, según el recorrido de la NASA. */
const START = { east: 8141557.519, north: -278179.377 };
const RADIUS = 3396190;

const json = async (name) => JSON.parse(await readFile(`${source}${name}.json`, 'utf8'));
const [elevation, photo] = await Promise.all([json('elevation'), json('photo')]);
await mkdir(output, { recursive: true });

// Cada altura es la del centro de su píxel.
const west = elevation.west + 0.5;
const north = elevation.north - 0.5;
const raw = await readFile(`${source}elevation.f32`);
const heights = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const crop = new Float32Array(POINTS * POINTS);
for (let row = 0; row < POINTS; row++) {
  crop.set(heights.subarray(row * elevation.width, row * elevation.width + POINTS), row * POINTS);
}
let [lowest, highest] = [Infinity, -Infinity];
for (const height of crop) {
  if (!(height > -9000)) throw new Error('Faltan alturas en la zona');
  lowest = Math.min(lowest, height);
  highest = Math.max(highest, height);
}
const step = (highest - lowest) / 65535;
await writeFile(`${output}heights.bin`, Uint16Array.from(crop, (height) => Math.round((height - lowest) / step)));

// La foto, desde el mismo punto que las alturas.
const left = Math.round((west - photo.west) / photo.metresPerPixel);
const top = Math.round((photo.north - north) / photo.metresPerPixel);
const size = CELLS / photo.metresPerPixel;
const pixels = await readFile(`${source}photo.u8`);
// Tonos rojizos ilustrativos: el original es en blanco y negro.
const [DARK, BRIGHT] = [[52, 35, 27], [222, 176, 137]];
const [BLACK, WHITE] = [12, 190];
/**
 * En las sombras más negras, el original tiene motas casi blancas: valores que se salieron de la escala.
 * Un punto claro rodeado sobre todo de negro toma el valor central de sus vecinos.
 */
let repaired = 0;
const valueAt = (x, y) => {
  const value = pixels[y * photo.width + x];
  if (value < 130) return value;
  const nearby = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) nearby.push(pixels[(y + dy) * photo.width + x + dx] ?? value);
  }
  const middle = nearby.sort((a, b) => a - b)[24];
  if (middle > 40) return value;
  repaired++;
  return middle;
};
const colour = Buffer.alloc(size * size * 3);
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const tone = Math.min(1, Math.max(0, (valueAt(x + left, y + top) - BLACK) / (WHITE - BLACK)));
    for (let c = 0; c < 3; c++) colour[(y * size + x) * 3 + c] = Math.round(DARK[c] + (BRIGHT[c] - DARK[c]) * tone);
  }
}
await Promise.all([4096, 2048].map((width) =>
  sharp(colour, { raw: { width: size, height: size, channels: 3 } })
    .resize(width)
    .webp({ quality: 82 })
    .toFile(`${output}photo-${width}.webp`),
));

const round = (value, digits) => Number(value.toFixed(digits));
const local = (metres) => metres - CELLS / 2;
const degrees = (metres) => round((metres / RADIUS) * (180 / Math.PI), 5);
await writeFile(`${output}terrain.json`, `${JSON.stringify({
  points: POINTS,
  spacing: 1,
  base: round(lowest, 4),
  step: Number(step.toPrecision(9)),
  walkable: {
    minX: local(WALKABLE.west), maxX: local(WALKABLE.east),
    minZ: local(WALKABLE.north), maxZ: local(WALKABLE.south),
  },
  start: { x: round(local(START.east - west), 1), z: round(local(north - START.north), 1) },
  centre: {
    latitude: degrees(north - (WALKABLE.north + WALKABLE.south) / 2),
    longitude: degrees(west + (WALKABLE.west + WALKABLE.east) / 2),
  },
  checked: elevation.date,
}, null, 2)}\n`);
console.log(`Motas corregidas: ${repaired} de ${size * size} píxeles`);
console.log(`Alturas de ${lowest.toFixed(1)} a ${highest.toFixed(1)} m`);
