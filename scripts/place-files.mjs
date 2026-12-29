// Lo común al preparar los archivos de un lugar: relieve, fotos y mapa de piedras.
// Lo usan prepare-mercury-surface.mjs, prepare-venus-surface.mjs y prepare-earth-surface.mjs.
// En todos, +X es el este y +Z el sur, en metros desde el centro de la zona.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { compress } from './ktx2.mjs';

export const CELLS = 1024;
export const POINTS = CELLS + 1;
/** Las mismas capas de relieve lejano en todos; `far` son los metros entre puntos de la última. */
export const layersTo = (far) => [
  { spacing: 8, west: -1024, north: -1024, width: 257, height: 257 },
  { spacing: 32, west: -4096, north: -4096, width: 257, height: 257 },
  { spacing: far, west: -128 * far, north: -128 * far, width: 257, height: 257 },
];
export const round = (value, digits) => Number(value.toFixed(digits));
export const folder = (path) => fileURLToPath(new URL(`../${path}/`, import.meta.url));

export async function readNumbers(file, Type) {
  const { buffer, byteOffset, length } = await readFile(file);
  return new Type(buffer.slice(byteOffset, byteOffset + length));
}

/** Interpolación de Catmull-Rom: pasa por los puntos medidos. */
const cubic = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/** Lee `values`, de `width` columnas, entre sus puntos. NaN fuera. */
export function createGrid(values, width) {
  const height = values.length / width;
  const at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? NaN : values[y * width + x]);
  return {
    width, height, at,
    cubic: (column, row) => {
      const [i, j] = [Math.floor(column), Math.floor(row)];
      return cubic(...[-1, 0, 1, 2].map((dy) => cubic(...[-1, 0, 1, 2].map((dx) => at(i + dx, j + dy)), column - i)), row - j);
    },
    linear: (column, row) => {
      const [i, j] = [Math.floor(column), Math.floor(row)];
      const [s, t] = [column - i, row - j];
      return (1 - t) * ((1 - s) * at(i, j) + s * at(i + 1, j)) + t * ((1 - s) * at(i, j + 1) + s * at(i + 1, j + 1));
    },
  };
}

/** Enteros de 16 bits desde `first`, y la altura del valor 0. Con `first` 1, el 0 es que no hay suelo (NaN). */
function pack(heights, first) {
  let [lowest, highest] = [Infinity, -Infinity];
  const gaps = first > 0;
  for (const height of heights) if (!gaps || !Number.isNaN(height)) [lowest, highest] = [Math.min(lowest, height), Math.max(highest, height)];
  if (!Number.isFinite(lowest + highest) || (!gaps && heights.some(Number.isNaN))) throw new Error('Faltan alturas');
  const step = Number(((highest - lowest) / (65535 - first)).toPrecision(9));
  return { values: Uint16Array.from(heights, (height) => (Number.isNaN(height) ? 0 : first + Math.round((height - lowest) / step))), base: round(lowest - first * step, 4), step, lowest, highest };
}

/** Escribe heights.bin, distance.bin y sus descripciones. `info`: lo propio del lugar. */
export async function writeRelief(output, { nearAt, farAt, layers, info }) {
  await mkdir(output, { recursive: true });
  const near = pack(Float64Array.from({ length: POINTS * POINTS }, (_, i) => nearAt((i % POINTS) - CELLS / 2, Math.floor(i / POINTS) - CELLS / 2)), 0);
  const far = pack(Float64Array.from(layers.flatMap(({ spacing, west, north, width, height }) =>
    Array.from({ length: width * height }, (_, i) => farAt(west + (i % width) * spacing, north + Math.floor(i / width) * spacing)))), 1);
  await Promise.all([
    writeFile(`${output}heights.bin`, near.values),
    writeFile(`${output}distance.bin`, far.values),
    writeFile(`${output}distance.json`, `${JSON.stringify({ base: far.base, step: far.step, layers }, null, 2)}\n`),
    writeFile(`${output}terrain.json`, `${JSON.stringify({ points: POINTS, spacing: 1, base: near.base, step: near.step, ...info }, null, 2)}\n`),
  ]);
  console.log(`Cerca, de ${near.lowest.toFixed(1)} a ${near.highest.toFixed(1)} m; lejos, de ${far.lowest.toFixed(0)} a ${far.highest.toFixed(0)} m`);
}

/** Imagen cuadrada o no, píxel a píxel: `at(x, z)` da un valor de 0 a 1 o tres de 0 a 255. */
export async function writePhoto(file, { minX, minZ, width, depth = width, pixel }, channels, at, quality) {
  const [columns, rows] = [Math.round(width / pixel), Math.round(depth / pixel)];
  const data = Buffer.alloc(columns * rows * channels);
  const byte = (value) => Math.round(Math.min(255, Math.max(0, value)));
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const value = at(minX + (column + 0.5) * pixel, minZ + (row + 0.5) * pixel);
      if (channels === 1) data[row * columns + column] = byte(value * 255);
      else for (let c = 0; c < 3; c++) data[(row * columns + column) * 3 + c] = byte(value[c]);
    }
  }
  const png = await sharp(data, { raw: { width: columns, height: rows, channels } }).png().toBuffer();
  const compressed = await compress(png, channels === 1 ? 'grey' : 'colour', quality);
  await writeFile(file, compressed);
  console.log(`${file.split('/').pop()}: ${columns} x ${rows}, ${(compressed.length / 1024).toFixed(0)} kB`);
}

/** Mapa de piedras, cada 4 m: de menos a más según `roughness`, entre dos partes del total ordenado. */
export async function writeStones(output, roughness, [low, high] = [0.5, 0.99]) {
  const values = Float32Array.from({ length: 256 * 256 }, (_, i) => roughness(((i % 256) + 0.5) * 4 - CELLS / 2, (Math.floor(i / 256) + 0.5) * 4 - CELLS / 2));
  const ordered = Float32Array.from(values).sort();
  const [from, to] = [low, high].map((share) => ordered[Math.floor(share * ordered.length)]);
  await writeFile(`${output}tone.bin`, Uint8Array.from(values, (value) => Math.round(255 * Math.min(1, Math.max(0, (value - from) / (to - from))))));
}

/** Cuánto se aparta el centro de sus vecinos, en promedio, en 12 m: indica rocas o bloques. */
export const localRoughness = (at, step) => (x, z) => {
  let sum = 0;
  for (let dz = -6; dz <= 6; dz += 2) {
    for (let dx = -6; dx <= 6; dx += 2) {
      const own = at(x + dx, z + dz);
      sum += Math.abs(4 * own - at(x + dx - step, z + dz) - at(x + dx + step, z + dz) - at(x + dx, z + dz - step) - at(x + dx, z + dz + step));
    }
  }
  return sum;
};

const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * t * (t * (6 * t - 15) + 10);
function hash(x, y, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Ruido suave de 0 a 1, siempre igual. Con `period`, se repite cada tantas unidades. */
export function noise(x, y, seed, period = 0) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const wrap = (value) => (period ? ((value % period) + period) % period : value);
  const corner = (dx, dy) => hash(wrap(i + dx), wrap(j + dy), seed);
  const [s, t] = [smooth(x - i), smooth(y - j)];
  return mix(mix(corner(0, 0), corner(1, 0), s), mix(corner(0, 1), corner(1, 1), s), t);
}
/** Celdas irregulares: distancia al punto más cercano y al segundo, y un número propio de la celda. */
export function cells(x, y, seed, period) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const wrap = (value) => ((value % period) + period) % period;
  let [first, second, own] = [9, 9, 0];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const [a, b] = [wrap(i + dx), wrap(j + dy)];
      const away = Math.hypot(i + dx + hash(a, b, seed) - x, j + dy + hash(a, b, seed + 1) - y);
      if (away < first) [first, second, own] = [away, first, hash(a, b, seed + 2)];
      else second = Math.min(second, away);
    }
  }
  return { first, second, own };
}
