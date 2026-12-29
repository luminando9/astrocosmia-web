// Lee partes de un GeoTIFF enorme sin descargarlo entero. Lo usan los guiones que descargan zonas de Marte, Venus y la Tierra.
import { open } from 'node:fs/promises';

let downloaded = 0;
export const downloadedBytes = () => downloaded;

/** `url`: una dirección o la ruta completa de un archivo ya descargado. */
export async function read(url, start, length) {
  if (url.startsWith('/')) {
    const file = await open(url);
    try {
      const data = Buffer.alloc(length);
      const { bytesRead } = await file.read(data, 0, length, start);
      return data.subarray(0, bytesRead);
    } finally {
      await file.close();
    }
  }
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
export async function readTags(url) {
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
export async function readTable(url, { offset, size }, first, count) {
  const data = await read(url, offset + first * size, count * size);
  return Array.from({ length: count }, (_, i) =>
    size === 4 ? data.readUInt32LE(i * 4) : Number(data.readBigUInt64LE(i * 8)),
  );
}

/** LZW de TIFF: códigos de 9 a 12 bits, con el bit más alto primero. */
export function unpackLzw(input, length) {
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

export function unpackBits(input, length) {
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
export async function inTurns(tasks) {
  const pending = [...tasks];
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (pending.length > 0) await pending.shift()();
  }));
}

/** Deshace el predictor de coma flotante (3): cada fila guarda las diferencias, con los bytes separados por peso. */
function undoFloatPredictor(tile, width) {
  const bytes = width * 4;
  for (let row = 0; row < tile.length; row += bytes) {
    const line = tile.subarray(row, row + bytes);
    for (let i = 1; i < bytes; i++) line[i] = (line[i] + line[i - 1]) & 255;
    const mixed = Buffer.from(line);
    for (let i = 0; i < width; i++) for (let b = 0; b < 4; b++) line[i * 4 + b] = mixed[(3 - b) * width + i];
  }
}

/** Ventana de un GeoTIFF de alturas en teselas LZW. Lo que queda fuera de la imagen es NaN. */
export async function readFloatWindow(url, { left, top, width, height }) {
  const tags = await readTags(url);
  const [columns, rows, tile] = [256, 257, 322].map((tag) => tags[tag].values[0]);
  if (tags[259].values[0] !== 5 || tags[258].values[0] !== 32) throw new Error('El formato ha cambiado');
  const predictor = tags[317]?.values[0] ?? 1;
  const across = Math.ceil(columns / tile);
  const result = new Float32Array(width * height).fill(NaN);
  const [firstX, lastX] = [Math.max(0, Math.floor(left / tile)), Math.floor((Math.min(columns, left + width) - 1) / tile)];
  const [firstY, lastY] = [Math.max(0, Math.floor(top / tile)), Math.floor((Math.min(rows, top + height) - 1) / tile)];
  await inTurns(Array.from({ length: Math.max(0, lastY - firstY + 1) }, (_, k) => async () => {
    const tileY = firstY + k;
    const count = lastX - firstX + 1;
    if (count <= 0) return;
    const [offsets, sizes] = await Promise.all([324, 325].map((tag) => readTable(url, tags[tag], tileY * across + firstX, count)));
    for (let n = 0; n < count; n++) {
      if (sizes[n] === 0) continue;
      const data = unpackLzw(await read(url, offsets[n], sizes[n]), tile * tile * 4);
      if (predictor === 3) undoFloatPredictor(data, tile);
      for (let y = 0; y < tile; y++) {
        for (let x = 0; x < tile; x++) {
          const [toX, toY] = [(firstX + n) * tile + x - left, tileY * tile + y - top];
          if (toX < 0 || toX >= width || toY < 0 || toY >= height) continue;
          const value = data.readFloatLE((y * tile + x) * 4);
          if (value > -9000) result[toY * width + toX] = value;
        }
      }
    }
  }));
  return { values: result, tags };
}
