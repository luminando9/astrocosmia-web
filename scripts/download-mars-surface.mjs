// Descarga solo la zona que se necesita de los dos mosaicos del USGS del cráter Gale, que completos
// ocupan 28 GB. El servidor admite peticiones parciales: se leen las tablas del GeoTIFF y después las
// filas o teselas de la zona. No hacen falta GDAL ni otras herramientas.
//
// Uso: node scripts/download-mars-surface.mjs [este] [norte] [lado]
//   Centro y lado en metros. Por defecto, Murray Buttes. Guarda los recortes en data-originals/gale,
//   que git ignora.
//
// Sistema de referencia de ambos mosaicos: proyección equirectangular de Marte (latitud y meridiano
// centrales 0°), latitud planetocéntrica, este positivo y esfera de 3 396 190 m de radio:
//   este = longitud · π/180 · R       norte = latitud · π/180 · R
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { downloadedBytes, inTurns, read, readTable, readTags, unpackBits, unpackLzw } from './geotiff.mjs';

const SERVER = 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL';
const [east = 8141570, north = -278250, side = 1100] = process.argv.slice(2).map(Number);
const west = east - side / 2;
const top = north + side / 2;
const output = fileURLToPath(new URL('../data-originals/gale/', import.meta.url));
/** El relieve está guardado por filas completas de 33 km: de cada una se conserva la zona. */
async function downloadElevation() {
  const url = `${SERVER}/MSL_Gale_DEM_Mosaic_1m_v3.tif`;
  const tags = await readTags(url);
  const columns = tags[256].values[0];
  const [originX, originY] = tags[33922].values.slice(3);
  if (tags[259].values[0] !== 5 || tags[278].values[0] !== 1) throw new Error('El formato del relieve ha cambiado');
  const [column, row] = [Math.round(west - originX), Math.round(originY - top)];
  const [offsets, sizes] = await Promise.all([
    readTable(url, tags[273], row, side),
    readTable(url, tags[279], row, side),
  ]);
  const window = Buffer.alloc(side * side * 4);
  const BLOCK = 50;
  await inTurns(Array.from({ length: Math.ceil(side / BLOCK) }, (_, block) => async () => {
    const first = block * BLOCK;
    const last = Math.min(first + BLOCK, side) - 1;
    const start = offsets[first];
    const length = offsets[last] + sizes[last] - start;
    if (length > 20e6 || length <= 0) throw new Error('Las filas no están seguidas');
    const data = await read(url, start, length);
    for (let y = first; y <= last; y++) {
      const line = unpackLzw(data.subarray(offsets[y] - start, offsets[y] - start + sizes[y]), columns * 4);
      line.copy(window, y * side * 4, column * 4, (column + side) * 4);
    }
  }));
  await writeFile(`${output}elevation.f32`, window);
  return { url, west: originX + column, north: originY - row, width: side, height: side, metresPerPixel: 1 };
}

async function downloadPhoto() {
  const url = `${SERVER}/MSL_Gale_Orthophoto_Mosaic_25cm_v3.tif`;
  const tags = await readTags(url);
  const TILE = 128;
  const METRES = 0.25;
  const across = Math.ceil(tags[256].values[0] / TILE);
  const [originX, originY] = tags[33922].values.slice(3);
  if (tags[259].values[0] !== 32773 || tags[322].values[0] !== TILE) throw new Error('El formato de la foto ha cambiado');
  const size = side / METRES;
  const [left, upper] = [Math.round((west - originX) / METRES), Math.round((originY - top) / METRES)];
  const [firstX, lastX] = [Math.floor(left / TILE), Math.floor((left + size - 1) / TILE)];
  const [firstY, lastY] = [Math.floor(upper / TILE), Math.floor((upper + size - 1) / TILE)];
  const window = Buffer.alloc(size * size);
  await inTurns(Array.from({ length: lastY - firstY + 1 }, (_, i) => async () => {
    const tileY = firstY + i;
    const count = lastX - firstX + 1;
    const [offsets, sizes] = await Promise.all([
      readTable(url, tags[324], tileY * across + firstX, count),
      readTable(url, tags[325], tileY * across + firstX, count),
    ]);
    // Las teselas de una fila están casi seguidas: se piden juntas.
    const start = Math.min(...offsets.filter((_, n) => sizes[n] > 0));
    const end = Math.max(...offsets.map((offset, n) => offset + sizes[n]));
    if (end - start > 5e6) throw new Error('Las teselas no están seguidas');
    const data = await read(url, start, end - start);
    for (let n = 0; n < count; n++) {
      if (sizes[n] === 0) continue; // tesela vacía
      const from = offsets[n] - start;
      const tile = unpackBits(data.subarray(from, from + sizes[n]), TILE * TILE);
      for (let y = 0; y < TILE; y++) {
        const targetY = tileY * TILE + y - upper;
        const targetX = (firstX + n) * TILE - left;
        if (targetY < 0 || targetY >= size) continue;
        const first = Math.max(0, -targetX);
        const last = Math.min(TILE, size - targetX);
        tile.copy(window, targetY * size + targetX + first, y * TILE + first, y * TILE + last);
      }
    }
  }));
  await writeFile(`${output}photo.u8`, window);
  return { url, west: originX + left * METRES, north: originY - upper * METRES, width: size, height: size, metresPerPixel: METRES };
}

await mkdir(output, { recursive: true });
const date = new Date().toISOString().slice(0, 10);
const save = async (name, download) => {
  const window = await download();
  await writeFile(`${output}${name}.json`, `${JSON.stringify({ date, ...window }, null, 2)}\n`);
  console.log(`${name}: listo`);
};
await Promise.all([save('photo', downloadPhoto), save('elevation', downloadElevation)]);
console.log(`Descargados ${(downloadedBytes() / 1e6).toFixed(1)} MB en ${output}`);
