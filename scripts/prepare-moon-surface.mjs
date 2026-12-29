// Convierte los recortes de scripts/download-moon.mjs en los archivos ligeros de src/assets/hadley.
// Uso: node scripts/prepare-moon-surface.mjs
//
// Zona: borde de la grieta Hadley junto al cráter Elbow, por donde pasó el Apolo 15. Proyección equirrectangular
// con paralelo base 26° N y radio 1737,4 km, la de LROC. +X es el este y +Z el sur, en metros desde el centro.
// - heights.bin y terrain.json: relieve cercano, 1024 x 1024 m. Medido cada 2 m; los puntos intermedios se
//   interpolan sin añadir formas.
// - photo.ktx2 y photo-closer.ktx2: foto orbital, 0,5 m por píxel.
// - photo-far.ktx2: la misma foto a 2,5 m por píxel, para los alrededores.
// - tone.bin: dónde hay rocas en esa foto, cada 4 m. Decide dónde hay más piedras.
// - distance.bin y distance.json: relieve lejano. LROC donde lo hay; el resto, SLDEM2015.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { compress } from './ktx2.mjs';

const source = fileURLToPath(new URL('../data-originals/hadley/', import.meta.url));
const output = fileURLToPath(new URL('../src/assets/hadley/', import.meta.url));
const read = async (name) => {
  const { buffer, byteOffset, length } = await readFile(`${source}${name}.f32`);
  const { width, first, rows } = JSON.parse(await readFile(`${source}${name}.json`, 'utf8'));
  const values = new Float32Array(buffer.slice(byteOffset, byteOffset + length));
  /** Valor de un píxel por su columna y su fila en la imagen completa; NaN si no hay. */
  const at = (column, row) => {
    const [x, y] = [Math.round(column), Math.round(row) - first];
    const value = x < 0 || x >= width || y < 0 || y >= rows ? NaN : values[y * width + x];
    return value > -1e6 ? value : NaN;
  };
  return { width, first, rows, at };
};
const [relief, photo, photoFar, distance] = await Promise.all(['relief', 'photo', 'photo-far', 'distance'].map(read));
await mkdir(output, { recursive: true });

const RADIUS = 1737400;
const DEGREE = Math.PI / 180;
const PARALLEL = Math.cos(26 * DEGREE);
/** Centro de la zona en la proyección. Los bordes de los datos salen de sus etiquetas. */
const CENTRE = { east: -4807677, north: 789805 };
const RELIEF = { west: -4810338, north: 804664, size: 2 };
const PHOTO = { west: -4810337, north: 804663.5, size: 0.5 };
const PHOTO_FAR = { west: -4810338, north: 804664, size: 2 };
/** Parte de los alrededores con foto, en metros desde el centro, y metros por píxel. */
const FAR_PHOTO = { minX: -1920, minZ: -3000, width: 3840, depth: 5120, pixel: 2.5 };
const CELLS = 1024;
const POINTS = CELLS + 1;
const WALKABLE = { minX: -220, maxX: 260, minZ: -260, maxZ: 220 };
const CLOSER = { minX: -364, minZ: -404, size: 768 };
const START = { x: 86, z: -38 };
const round = (value, digits) => Number(value.toFixed(digits));

/** Interpolación de Catmull-Rom: pasa por los puntos medidos. */
const cubic = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function reliefAt(x, z) {
  const column = (CENTRE.east + x - RELIEF.west) / RELIEF.size - 0.5;
  const row = (RELIEF.north - CENTRE.north + z) / RELIEF.size - 0.5;
  const [i, j] = [Math.floor(column), Math.floor(row)];
  const lines = [-1, 0, 1, 2].map((dy) =>
    cubic(...[-1, 0, 1, 2].map((dx) => relief.at(i + dx, j + dy)), column - i));
  return cubic(...lines, row - j);
}
function sldemAt(x, z) {
  const longitude = 180 + (CENTRE.east + x) / (RADIUS * PARALLEL * DEGREE);
  const latitude = (CENTRE.north - z) / (RADIUS * DEGREE);
  const [column, row] = [longitude * 512 - 0.5, (30 - latitude) * 512 - 0.5];
  const [i, j] = [Math.floor(column), Math.floor(row)];
  const [s, t] = [column - i, row - j];
  const line = (y) => (1 - s) * distance.at(i, y) + s * distance.at(i + 1, y);
  return 1000 * ((1 - t) * line(j) + t * line(j + 1));
}

/** Enteros de 16 bits desde `first`, y la altura del valor 0. */
function pack(heights, first) {
  let [lowest, highest] = [Infinity, -Infinity];
  for (const height of heights) {
    if (Number.isNaN(height)) continue;
    [lowest, highest] = [Math.min(lowest, height), Math.max(highest, height)];
  }
  const step = Number(((highest - lowest) / (65535 - first)).toPrecision(9));
  const values = Uint16Array.from(heights, (height) => (Number.isNaN(height) ? 0 : first + Math.round((height - lowest) / step)));
  return { values, base: round(lowest - first * step, 4), step, lowest, highest };
}

const near = pack(Float64Array.from({ length: POINTS * POINTS }, (_, i) => {
  const height = reliefAt((i % POINTS) - CELLS / 2, Math.floor(i / POINTS) - CELLS / 2);
  if (Number.isNaN(height)) throw new Error('Faltan alturas en la zona');
  return height;
}), 0);
await writeFile(`${output}heights.bin`, near.values);
console.log(`Alturas de ${near.lowest.toFixed(1)} a ${near.highest.toFixed(1)} m`);

const pixelAt = (x, z) => photo.at(
  (CENTRE.east + x - PHOTO.west) / PHOTO.size - 0.5, (PHOTO.north - CENTRE.north + z) / PHOTO.size - 0.5);
// Los límites dejan fuera el 0,5 % más oscuro y el 0,2 % más claro.
const SIDE = CELLS / PHOTO.size;
const bright = Float32Array.from({ length: SIDE * SIDE }, (_, i) =>
  pixelAt(((i % SIDE) + 0.5) * PHOTO.size - CELLS / 2, (Math.floor(i / SIDE) + 0.5) * PHOTO.size - CELLS / 2));
const sorted = Float32Array.from(bright).sort();
const [BLACK, WHITE] = [0.005, 0.998].map((share) => sorted[Math.floor(share * sorted.length)]);
const grey = Buffer.from(Uint8Array.from(bright, (value) =>
  Math.round(255 * Math.min(1, Math.max(0, (value - BLACK) / (WHITE - BLACK))))));

// En los bordes de la franja, la foto se va igualando al tono central, el del relieve sin foto.
const MIDDLE = (sorted[sorted.length >> 1] - BLACK) / (WHITE - BLACK);
const farPixel = (x, z) => photoFar.at(
  (CENTRE.east + x - PHOTO_FAR.west) / PHOTO_FAR.size - 0.5, (PHOTO_FAR.north - CENTRE.north + z) / PHOTO_FAR.size - 0.5);
const [farWidth, farHeight] = [FAR_PHOTO.width / FAR_PHOTO.pixel, FAR_PHOTO.depth / FAR_PHOTO.pixel];
const farGrey = Buffer.alloc(farWidth * farHeight);
for (let row = 0; row < farHeight; row++) {
  for (let column = 0; column < farWidth; column++) {
    const [x, z] = [FAR_PHOTO.minX + (column + 0.5) * FAR_PHOTO.pixel, FAR_PHOTO.minZ + (row + 0.5) * FAR_PHOTO.pixel];
    const rim = Math.min(column, farWidth - 1 - column, row, farHeight - 1 - row) * FAR_PHOTO.pixel;
    let share = Math.min(1, rim / 200);
    for (const away of [40, 80, 120, 160, 200]) {
      if (Number.isNaN(farPixel(x - away, z)) || Number.isNaN(farPixel(x + away, z))) share = Math.min(share, (away - 40) / 200);
    }
    const value = share > 0 ? farPixel(x, z) : NaN;
    const tone = Number.isNaN(value) ? MIDDLE : Math.min(1, Math.max(0, (value - BLACK) / (WHITE - BLACK)));
    farGrey[row * farWidth + column] = Math.round(255 * (MIDDLE + share * (tone - MIDDLE)));
  }
}
await writeFile(`${output}photo-far.ktx2`, await compress(
  await sharp(farGrey, { raw: { width: farWidth, height: farHeight, channels: 1 } }).png().toBuffer(), 'grey', 230));
const image = () => sharp(grey, { raw: { width: SIDE, height: SIDE, channels: 1 } });
const crop = { left: (CLOSER.minX + CELLS / 2) * 2, top: (CLOSER.minZ + CELLS / 2) * 2, width: CLOSER.size * 2, height: CLOSER.size * 2 };
await writeFile(`${output}photo.ktx2`, await compress(await image().resize(1024).png().toBuffer(), 'grey', 230));
await writeFile(`${output}photo-closer.ktx2`, await compress(await image().extract(crop).png().toBuffer(), 'grey', 255));
console.log(`Foto: de ${BLACK.toFixed(0)} a ${WHITE.toFixed(0)}; tono central ${((sorted[sorted.length >> 1] - BLACK) / (WHITE - BLACK)).toFixed(2)}`);

// Donde hay rocas, el brillo cambia mucho de un píxel al siguiente. Se promedia en 12 m.
const contrast = Float32Array.from({ length: 256 * 256 }, (_, i) => {
  const [left, top] = [(i % 256) * 8, Math.floor(i / 256) * 8];
  let [sum, count] = [0, 0];
  for (let y = Math.max(1, top - 8); y < Math.min(SIDE - 1, top + 16); y++) {
    for (let x = Math.max(1, left - 8); x < Math.min(SIDE - 1, left + 16); x++) {
      const k = y * SIDE + x;
      sum += Math.abs(4 * grey[k] - grey[k - 1] - grey[k + 1] - grey[k - SIDE] - grey[k + SIDE]);
      count++;
    }
  }
  return sum / count;
});
const ordered = Float32Array.from(contrast).sort();
const [smooth, rocky] = [0.5, 0.99].map((share) => ordered[Math.floor(share * ordered.length)]);
await writeFile(`${output}tone.bin`, Uint8Array.from(contrast, (value) =>
  Math.round(255 * Math.min(1, Math.max(0, (value - smooth) / (rocky - smooth))))));

const LAYERS = [
  { spacing: 8, west: -1024, north: -1024, width: 257, height: 257 },
  { spacing: 32, west: -4096, north: -4096, width: 257, height: 257 },
  { spacing: 240, west: -30720, north: -30720, width: 257, height: 237 },
];
/** Parte de los alrededores que tiene relieve de LROC: junto al borde se pasa poco a poco a SLDEM2015. */
const REACH = 160;
function farAt(x, z) {
  const own = reliefAt(x, z);
  if (Number.isNaN(own)) return sldemAt(x, z);
  let known = 0;
  for (let k = 0; k < 16; k++) {
    const [angle, away] = [(k * Math.PI) / 4, k < 8 ? REACH : REACH / 2];
    if (!Number.isNaN(reliefAt(x + away * Math.cos(angle), z + away * Math.sin(angle)))) known++;
  }
  const share = Math.min(1, Math.max(0, (known / 16 - 0.6) / 0.4));
  return share * own + (1 - share) * sldemAt(x, z);
}
const far = pack(LAYERS.flatMap(({ spacing, west, north, width, height }) =>
  Array.from({ length: width * height }, (_, i) => farAt(west + (i % width) * spacing, north + Math.floor(i / width) * spacing))), 1);
await writeFile(`${output}distance.bin`, far.values);
await writeFile(`${output}distance.json`, `${JSON.stringify({ base: far.base, step: far.step, layers: LAYERS }, null, 2)}\n`);
console.log(`Relieve lejano: de ${far.lowest.toFixed(0)} a ${far.highest.toFixed(0)} m; sin datos, ${far.values.filter((value) => value === 0).length}`);

const middle = { x: (WALKABLE.minX + WALKABLE.maxX) / 2, z: (WALKABLE.minZ + WALKABLE.maxZ) / 2 };
await writeFile(`${output}terrain.json`, `${JSON.stringify({
  points: POINTS,
  spacing: 1,
  base: near.base,
  step: near.step,
  walkable: WALKABLE,
  closerPhoto: CLOSER,
  farPhoto: { minX: FAR_PHOTO.minX, minZ: FAR_PHOTO.minZ, width: FAR_PHOTO.width, depth: FAR_PHOTO.depth },
  start: START,
  centre: {
    latitude: round((CENTRE.north - middle.z) / (RADIUS * DEGREE), 5),
    longitude: round(180 + (CENTRE.east + middle.x) / (RADIUS * PARALLEL * DEGREE), 5),
  },
  checked: '2026-12-29',
}, null, 2)}\n`);

// La Tierra que se ve en el cielo mide unas decenas de píxeles: basta una copia pequeña de la del proyecto.
const earth = fileURLToPath(new URL('../src/assets/earth/', import.meta.url));
const clouds = await sharp(`${earth}clouds.webp`).resize(256, 128).greyscale().raw().toBuffer();
const surface = await sharp(`${earth}surface-2048.webp`).resize(256, 128).removeAlpha().raw().toBuffer();
await sharp(Buffer.from(surface.map((value, i) => value + (255 - value) * (clouds[Math.floor(i / 3)] / 255))),
  { raw: { width: 256, height: 128, channels: 3 } }).webp({ quality: 85 }).toFile(`${output}earth.webp`);
