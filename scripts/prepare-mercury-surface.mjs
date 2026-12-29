// Convierte lo que baja scripts/download-mercury.mjs en los archivos ligeros de src/assets/sholem-aleichem.
// Uso: node scripts/prepare-mercury-surface.mjs
//
// Zona: una de las hondonadas («hollows») de la cuenca Sholem Aleichem.
// - Relieve cercano: Tenthoff y otros (2020), un punto cada 3,3 m; los intermedios se interpolan.
// - Relieve lejano: el mismo hasta 1 km y el mapa global de 665 m más allá, ajustado en altura para que unan.
// - Fotos: MESSENGER EN1051631967M, colocada con las coordenadas que da la NASA para cada píxel.
import { readFile } from 'node:fs/promises';
import { createGrid, folder, layersTo, localRoughness, readNumbers, round, writePhoto, writeRelief, writeStones } from './place-files.mjs';

const source = folder('data-originals/sholem-aleichem');
const output = folder('src/assets/sholem-aleichem');
const METRES = (2439400 * Math.PI) / 180;
const json = async (name) => JSON.parse(await readFile(`${source}${name}.json`, 'utf8'));
const [model, globe] = await Promise.all(['relief', 'distance'].map(json));
const relief = createGrid(await readNumbers(`${source}relief.f32`, Float32Array), model.width);
const distance = createGrid(await readNumbers(`${source}distance.i16`, Int16Array), globe.width);

/** Centro de la zona en píxeles del modelo. */
const MIDDLE = { column: 404, row: 395 };
const CENTRE = { latitude: model.north - (MIDDLE.row + 0.5) * model.stepY, longitude: model.west + (MIDDLE.column + 0.5) * model.stepX };
const PARALLEL = Math.cos((CENTRE.latitude * Math.PI) / 180);
const geographic = (x, z) => ({ latitude: CENTRE.latitude - z / METRES, longitude: CENTRE.longitude + x / (METRES * PARALLEL) });
const nearAt = (x, z) => relief.cubic(MIDDLE.column + x / (METRES * PARALLEL * model.stepX), MIDDLE.row + z / (METRES * model.stepY));
function globeAt(x, z) {
  const { latitude, longitude } = geographic(x, z);
  const column = ((longitude - 180) * METRES - globe.west) / globe.size - 0.5;
  const row = (globe.north - latitude * METRES) / globe.size - globe.first - 0.5;
  // El archivo guarda medios metros.
  return 0.5 * distance.linear(column, row);
}
const rim = (x, z) => {
  const [column, row] = [MIDDLE.column + x / (METRES * PARALLEL * model.stepX), MIDDLE.row + z / (METRES * model.stepY)];
  return 3.28 * Math.min(column, row, model.width - 1 - column, model.height - 1 - row) - 8;
};
// Diferencia media de altura entre los dos mapas en los alrededores.
let [sum, count] = [0, 0];
for (let z = -1100; z <= 1100; z += 100) for (let x = -1100; x <= 1100; x += 100) if (rim(x, z) > 0) [sum, count] = [sum + nearAt(x, z) - globeAt(x, z), count + 1];
const SHIFT = sum / count;
console.log('Diferencia media con el mapa global:', SHIFT.toFixed(1), 'm');
const farAt = (x, z) => {
  const share = Math.min(1, Math.max(0, rim(x, z) / 250));
  return (share > 0 ? share * nearAt(x, z) : 0) + (share < 1 ? (1 - share) * (globeAt(x, z) + SHIFT) : 0);
};

// Coordenadas de cada píxel de la foto: bandas de latitud y longitud, números de 32 bits con el byte alto primero.
const SIDE = 512;
const bands = async (name) => {
  const data = await readFile(`${source}${name}.IMG`);
  const start = data.length % (SIDE * SIDE * 4);
  return (band, i) => data.readFloatBE(start + (band * SIDE * SIDE + i) * 4);
};
const [image, place] = await Promise.all(['CN1051631967M_IF_5', 'DN1051631967M_DE_1'].map(bands));
/** Mínimos cuadrados: columna y fila de la foto como polinomio de segundo grado de x y z. */
function fit(target) {
  const terms = (x, z) => [1, x, z, x * x, x * z, z * z];
  const matrix = Array.from({ length: 6 }, () => new Float64Array(7));
  for (let row = 0; row < SIDE; row += 8) {
    for (let column = 0; column < SIDE; column += 8) {
      const i = row * SIDE + column;
      const x = ((place(1, i) - CENTRE.longitude) * METRES * PARALLEL) / 1000;
      const z = ((CENTRE.latitude - place(0, i)) * METRES) / 1000;
      const t = terms(x, z);
      for (let a = 0; a < 6; a++) {
        for (let b = 0; b < 6; b++) matrix[a][b] += t[a] * t[b];
        matrix[a][6] += t[a] * target(column, row);
      }
    }
  }
  for (let a = 0; a < 6; a++) {
    for (let b = 0; b < 6; b++) {
      if (b === a) continue;
      const factor = matrix[b][a] / matrix[a][a];
      for (let c = a; c < 7; c++) matrix[b][c] -= factor * matrix[a][c];
    }
  }
  const weights = matrix.map((line, a) => line[6] / line[a]);
  return (x, z) => terms(x / 1000, z / 1000).reduce((total, value, a) => total + value * weights[a], 0);
}
const [columnAt, rowAt] = [fit((column) => column), fit((_, row) => row)];
const photo = createGrid(Float32Array.from({ length: SIDE * SIDE }, (_, i) => {
  const value = image(0, i);
  return value > 0 && value < 1 ? value : 0;
}), SIDE);
const sorted = Float32Array.from({ length: SIDE * SIDE }, (_, i) => photo.at(i % SIDE, Math.floor(i / SIDE))).filter((value) => value > 0).sort();
const [BLACK, WHITE, MEDIAN] = [0.003, 0.995, 0.5].map((share) => sorted[Math.floor(share * sorted.length)]);
const tone = (value) => Math.min(1, Math.max(0, (value - BLACK) / (WHITE - BLACK)));
/** Brillo de 0 a 1. Junto al borde de la foto y fuera de ella, el tono central. */
function toneAt(x, z) {
  const [column, row] = [columnAt(x, z), rowAt(x, z)];
  const share = Math.min(1, Math.max(0, (Math.min(column, row, SIDE - 1 - column, SIDE - 1 - row) - 3) / 24));
  return share > 0 ? tone(MEDIAN) + share * (tone(photo.linear(column, row)) - tone(MEDIAN)) : tone(MEDIAN);
}
console.log('Tono central', tone(MEDIAN).toFixed(3), 'centro de la zona', CENTRE);

const WALKABLE = { minX: -260, maxX: 220, minZ: -220, maxZ: 260 };
const CLOSER = { minX: -404, minZ: -364, size: 768 };
const FAR_PHOTO = { minX: -1280, minZ: -1280, width: 2560, depth: 2560 };
/** Al borde de la hondonada, en lo alto. */
const START = { x: -60, z: -40 };
await writeRelief(output, {
  nearAt, farAt, layers: layersTo(240),
  info: {
    walkable: WALKABLE, closerPhoto: CLOSER, farPhoto: FAR_PHOTO, start: START,
    centre: Object.fromEntries(Object.entries(geographic(-20, 20)).map(([key, value]) => [key, round(value, 5)])), checked: '2026-12-29',
  },
});
await Promise.all([
  writePhoto(`${output}photo.ktx2`, { minX: -512, minZ: -512, width: 1024, pixel: 1 }, 1, toneAt, 230),
  // La foto no tiene más detalle que 3 m por píxel: ampliada solo evita que se vean los cuadros.
  writePhoto(`${output}photo-closer.ktx2`, { minX: CLOSER.minX, minZ: CLOSER.minZ, width: CLOSER.size, pixel: 1.5 }, 1, toneAt, 230),
  writePhoto(`${output}photo-far.ktx2`, { ...FAR_PHOTO, pixel: 2.5 }, 1, toneAt, 230),
  writeStones(output, localRoughness(toneAt, 3)),
]);
