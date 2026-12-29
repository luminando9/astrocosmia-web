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

const SERVER = 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL';
const [east = 8141570, north = -278250, side = 1100] = process.argv.slice(2).map(Number);
const west = east - side / 2;
const top = north + side / 2;
const output = fileURLToPath(new URL('../data-originals/gale/', import.meta.url));
let downloaded = 0;

async function read(url, start, length) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Range: `bytes=${start}-${start + length - 1}` },
        signal: AbortSignal.timeout(120_000),
      });
      // Sin 206, el servidor enviaría el archivo completo.
      if (response.status !== 206) {
        await response.body?.cancel();
        throw new Error(`El servidor ha respondido ${response.status}`);
      }
      const data = Buffer.from(await response.arrayBuffer());
      if (data.length !== length) throw new Error('Respuesta incompleta');
      downloaded += length;
      return data;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

/** Lee las etiquetas de un TIFF o BigTIFF en orden Intel. Las tablas largas quedan como posición. */
async function readTags(url) {
  const head = await read(url, 0, 16);
  if (head.toString('latin1', 0, 2) !== 'II') throw new Error('Solo se admite el orden de bytes de Intel');
  const big = head.readUInt16LE(2) === 43;
  const start = big ? Number(head.readBigUInt64LE(8)) : head.readUInt32LE(4);
  const directory = await read(url, start, 2048);
  const count = big ? Number(directory.readBigUInt64LE(0)) : directory.readUInt16LE(0);
  const tags = {};
  for (let i = 0; i < count; i++) {
    const at = (big ? 8 : 2) + i * (big ? 20 : 12);
    const [tag, type] = [directory.readUInt16LE(at), directory.readUInt16LE(at + 2)];
    const items = big ? Number(directory.readBigUInt64LE(at + 4)) : directory.readUInt32LE(at + 4);
    const field = at + (big ? 12 : 8);
    const size = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8, 16: 8 }[type];
    if (!size) continue;
    const inline = size * items <= (big ? 8 : 4);
    const offset = inline ? null : big ? Number(directory.readBigUInt64LE(field)) : directory.readUInt32LE(field);
    const data = inline ? directory.subarray(field) : size * items < 1000 ? await read(url, offset, size * items) : null;
    const value = (n) => {
      if (size === 1) return data[n];
      if (size === 2) return data.readUInt16LE(n * 2);
      if (size === 4) return data.readUInt32LE(n * 4);
      return type === 12 ? data.readDoubleLE(n * 8) : Number(data.readBigUInt64LE(n * 8));
    };
    tags[tag] = { offset, size, values: data ? Array.from({ length: items }, (_, n) => value(n)) : null };
  }
  return tags;
}

/** Parte de una tabla de posiciones o tamaños. */
async function readTable(url, { offset, size }, first, count) {
  const data = await read(url, offset + first * size, count * size);
  return Array.from({ length: count }, (_, i) =>
    size === 4 ? data.readUInt32LE(i * 4) : Number(data.readBigUInt64LE(i * 8)),
  );
}

/** LZW de TIFF: códigos de 9 a 12 bits, con el bit más alto primero. */
function unpackLzw(input, length) {
  const result = Buffer.alloc(length);
  const starts = new Int32Array(4096);
  const lengths = new Int32Array(4096);
  let [written, next, width, bits, held, position] = [0, 258, 9, 0, 0, 0];
  while (written < length) {
    while (held < width) {
      if (position >= input.length) throw new Error('LZW incompleto');
      bits = ((bits << 8) | input[position++]) & 0xffffff;
      held += 8;
    }
    const code = (bits >> (held - width)) & ((1 << width) - 1);
    held -= width;
    if (code === 257) break;
    if (code === 256) {
      [next, width] = [258, 9];
      continue;
    }
    const start = written;
    if (code < 256) result[written++] = code;
    else {
      // Cada código repite el anterior y un byte más, que ya está escrito justo detrás.
      if (code >= next) throw new Error('LZW dañado');
      for (let i = 0; i < lengths[code]; i++) result[written++] = result[starts[code] + i];
    }
    // La entrada nueva es el texto de este código más el byte que venga después.
    if (next < 4096) {
      starts[next] = start;
      lengths[next] = written - start + 1;
      next++;
    }
    if (next >= (1 << width) && width < 12) width++;
  }
  if (written !== length) throw new Error(`LZW: ${written} bytes en vez de ${length}`);
  return result;
}

function unpackBits(input, length) {
  const result = Buffer.alloc(length);
  let written = 0;
  for (let i = 0; i < input.length && written < length; ) {
    const count = input.readInt8(i++);
    if (count >= 0) {
      input.copy(result, written, i, i + count + 1);
      written += count + 1;
      i += count + 1;
    } else if (count !== -128) {
      result.fill(input[i++], written, written + 1 - count);
      written += 1 - count;
    }
  }
  if (written !== length) throw new Error('PackBits dañado');
  return result;
}

/** Ejecuta las tareas de tres en tres, para no cargar el servidor. */
async function inTurns(tasks) {
  const pending = [...tasks];
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (pending.length > 0) await pending.shift()();
  }));
}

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
console.log(`Descargados ${(downloaded / 1e6).toFixed(1)} MB en ${output}`);
