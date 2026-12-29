// Descarga el relieve lejano que se ve desde Murray Buttes: filas sueltas del mismo mosaico que
// scripts/download-mars-surface.mjs, cada vez más separadas con la distancia. Son unos 43 MB.
// Uso: node scripts/download-mars-distance.mjs   (después de download-mars-surface.mjs)
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { downloadedBytes, inTurns, read, readTable, readTags, unpackLzw } from './geotiff.mjs';

const output = fileURLToPath(new URL('../data-originals/gale/', import.meta.url));
const near = JSON.parse(await readFile(`${output}elevation.json`, 'utf8'));
/** Metros entre dos puntos y zona de cada capa, desde el centro del terreno cercano. */
const LAYERS = [
  { step: 16, west: -1536, east: 1536, north: -1536, south: 1536 },
  { step: 64, west: -6144, east: 6144, north: -6144, south: 6144 },
  // Todo el mosaico.
  { step: 192, west: -13440, east: 19392, north: -33408, south: 23808 },
];

const { url } = near;
const tags = await readTags(url);
const [columns, rows] = [tags[256].values[0], tags[257].values[0]];
const [originX, originY] = tags[33922].values.slice(3);
// El centro del terreno cercano, el mismo que en scripts/prepare-mars-surface.mjs.
const centreColumn = Math.round(near.west - originX) + 512;
const centreRow = Math.round(originY - near.north) + 512;
const [offsets, sizes] = await Promise.all([readTable(url, tags[273], 0, rows), readTable(url, tags[279], 0, rows)]);

const layers = LAYERS.map((layer) => ({
  ...layer,
  width: (layer.east - layer.west) / layer.step + 1,
  height: (layer.south - layer.north) / layer.step + 1,
}));
const values = layers.map(({ width, height }) => new Float32Array(width * height));
const wanted = new Map();
layers.forEach(({ step, north, height }, layer) => {
  for (let i = 0; i < height; i++) {
    const row = centreRow + north + i * step;
    // Las capas comparten las filas que coinciden.
    if (!wanted.has(row)) wanted.set(row, []);
    wanted.get(row).push([layer, i]);
  }
});
console.log(`Filas: ${wanted.size}, ${([...wanted.keys()].reduce((sum, row) => sum + sizes[row], 0) / 1e6).toFixed(1)} MB`);

await inTurns([...wanted].map(([row, uses]) => async () => {
  const line = unpackLzw(await read(url, offsets[row], sizes[row]), columns * 4);
  for (const [layer, i] of uses) {
    const { step, west, width } = layers[layer];
    for (let c = 0; c < width; c++) {
      values[layer][i * width + c] = line.readFloatLE((centreColumn + west + c * step) * 4);
    }
  }
}));
await writeFile(`${output}distance.f32`, Buffer.concat(values.map((layer) => Buffer.from(layer.buffer))));
await writeFile(`${output}distance.json`, `${JSON.stringify({ url, date: new Date().toISOString().slice(0, 10), layers }, null, 2)}\n`);
console.log(`Descargados ${(downloadedBytes() / 1e6).toFixed(1)} MB`);
