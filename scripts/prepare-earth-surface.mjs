// Convierte lo que baja scripts/download-earth.mjs en los archivos ligeros de src/assets/meteor-crater.
// Uso: node scripts/prepare-earth-surface.mjs
//
// Zona: borde sur de Meteor Crater. Proyección UTM 12N (NAD83).
// - Relieve cercano: 1 m, sin cambios. Lejano: 1 m junto a la zona y 1 segundo de arco más allá.
// - Foto aérea: solo cambia el tamaño.
// - tone.bin: dónde es irregular el relieve. Decide dónde hay más piedras.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { createGrid, folder, layersTo, localRoughness, readNumbers, round, writePhoto, writeRelief, writeStones } from './place-files.mjs';

const source = folder('data-originals/meteor-crater');
const output = folder('src/assets/meteor-crater');
const json = async (name) => JSON.parse(await readFile(`${source}${name}.json`, 'utf8'));
const [reliefInfo, distanceInfo] = await Promise.all(['relief', 'distance'].map(json));
const [relief, distance] = [
  createGrid(await readNumbers(`${source}relief.f32`, Float32Array), reliefInfo.width),
  createGrid(await readNumbers(`${source}distance.f32`, Float32Array), distanceInfo.width),
];
const CENTRE = { east: 497950, north: 3875500 };

/** Latitud y longitud de un punto UTM 12N, con las series habituales (elipsoide GRS80). */
function geographic(x, z) {
  const [a, f, k] = [6378137, 1 / 298.257222101, 0.9996];
  const e2 = f * (2 - f);
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const m = (CENTRE.north - z) / k / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const p = m + ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * m) + ((21 * e1 ** 2) / 16) * Math.sin(4 * m) + ((151 * e1 ** 3) / 96) * Math.sin(6 * m);
  const second = e2 / (1 - e2);
  const [c, t] = [second * Math.cos(p) ** 2, Math.tan(p) ** 2];
  const n = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2);
  const r = (a * (1 - e2)) / (1 - e2 * Math.sin(p) ** 2) ** 1.5;
  const d = (CENTRE.east + x - 500000) / (n * k);
  const latitude = p - ((n * Math.tan(p)) / r) * (d ** 2 / 2 - ((5 + 3 * t + 10 * c - 4 * c ** 2 - 9 * second) * d ** 4) / 24);
  const longitude = (d - ((1 + 2 * t + c) * d ** 3) / 6 + ((5 - 2 * c + 28 * t) * d ** 5) / 120) / Math.cos(p);
  return { latitude: (latitude * 180) / Math.PI, longitude: -111 + (longitude * 180) / Math.PI };
}

const nearAt = (x, z) => relief.cubic(CENTRE.east + x - reliefInfo.west - 0.5, reliefInfo.north - CENTRE.north + z - 0.5);
function distantAt(x, z) {
  const { latitude, longitude } = geographic(x, z);
  return distance.linear((longitude - distanceInfo.west) * distanceInfo.perDegree - 0.5, (distanceInfo.north - latitude) * distanceInfo.perDegree - 0.5);
}
function farAt(x, z) {
  // El relieve de 1 m acaba a unos 2 km: en los últimos 300 m se pasa poco a poco al otro.
  const [column, row] = [CENTRE.east + x - reliefInfo.west, reliefInfo.north - CENTRE.north + z];
  const share = Math.min(1, (Math.min(column, row, relief.width - column, relief.height - row) - 4) / 300);
  if (share <= 0) return distantAt(x, z);
  return share === 1 ? nearAt(x, z) : share * nearAt(x, z) + (1 - share) * distantAt(x, z);
}

const WALKABLE = { minX: -220, maxX: 260, minZ: -140, maxZ: 340 };
const CLOSER = { minX: -364, minZ: -284, size: 768 };
const FAR_PHOTO = { minX: -4000, minZ: -4000, width: 8000, depth: 8000 };
// El punto alto y llano del borde, frente al cráter.
let start = null;
for (let z = -90; z <= 0; z += 2) {
  for (let x = -60; x <= 100; x += 2) {
    const slope = Math.max(...[0, 2, 4].flatMap((reach) => [Math.hypot(nearAt(x + 1 + reach, z) - nearAt(x - 1 + reach, z), nearAt(x, z + 1 + reach) - nearAt(x, z - 1 + reach)) / 2]));
    const drop = nearAt(x, z) - nearAt(x, z - 60);
    if (slope < 0.2 && (!start || drop > start.drop)) start = { x, z, drop };
  }
}
console.log('Punto de partida', start, geographic(start.x, start.z));
await writeRelief(output, {
  nearAt, farAt, layers: [...layersTo(200), { spacing: 600, west: -76800, north: -76800, width: 257, height: 257 }],
  info: {
    walkable: WALKABLE, closerPhoto: CLOSER, farPhoto: FAR_PHOTO, start: { x: start.x, z: start.z },
    centre: Object.fromEntries(Object.entries(geographic(20, 100)).map(([key, value]) => [key, round(value, 5)])), checked: '2026-12-29',
  },
});

const readPhoto = async (name) => {
  const { side, pixels } = await json(name);
  const { data } = await sharp(`${source}${name}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { size: side / pixels, side, pixels, data };
};
const [photo, photoFar] = await Promise.all(['photo', 'photo-far'].map(readPhoto));
/** Promedio de los píxeles que caen en un cuadro de `pixel` metros. */
const colourAt = ({ size, side, pixels, data }, pixel) => (x, z) => {
  const [left, right] = [x - pixel / 2, x + pixel / 2].map((value) => Math.min(pixels - 1, Math.max(0, Math.round((value + side / 2) / size - 0.5))));
  const [top, bottom] = [z - pixel / 2, z + pixel / 2].map((value) => Math.min(pixels - 1, Math.max(0, Math.round((value + side / 2) / size - 0.5))));
  const sum = [0, 0, 0];
  for (let row = top; row <= bottom; row++) for (let column = left; column <= right; column++) for (let c = 0; c < 3; c++) sum[c] += data[(row * pixels + column) * 3 + c];
  return sum.map((value) => value / ((right - left + 1) * (bottom - top + 1)));
};
await Promise.all([
  writePhoto(`${output}photo.ktx2`, { minX: -512, minZ: -512, width: 1024, pixel: 1 }, 3, colourAt(photo, 1), 200),
  writePhoto(`${output}photo-closer.ktx2`, { minX: CLOSER.minX, minZ: CLOSER.minZ, width: CLOSER.size, pixel: 0.375 }, 3, colourAt(photo, 0.375), 200),
  writePhoto(`${output}photo-far.ktx2`, { ...FAR_PHOTO, pixel: 2.5 }, 3, colourAt(photoFar, 2.5), 180),
  writeStones(output, localRoughness(nearAt, 1), [0.3, 0.97]),
]);
