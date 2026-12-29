// Descarga en data-originals/sholem-aleichem, que git ignora, lo que usa el paseo por Mercurio.
// Uso: node scripts/download-mercury.mjs   (unos 67 MB). Necesita `unzip`.
//
// - Relieve de 3,3 m: Tenthoff, Wohlfarth y Wöhler (2020), CC BY 4.0. Calculado con las sombras de una foto.
// - Foto MESSENGER MDIS-NAC EN1051631967M, calibrada (CN…) y con las coordenadas de cada píxel (DN…). NASA PDS.
// - Relieve lejano de 665 m: Mercury_Messenger_USGS_DEM_Global_665m_v2, Becker y otros (2016). USGS.
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { read, readTable, readTags, unpackBits } from './geotiff.mjs';

const MODELS = 'https://www.mdpi.com/2072-4292/12/23/3989/s1';
const PDS = 'https://d29bxnxiw0kjau.cloudfront.net';
const GLOBAL = 'https://planetarymaps.usgs.gov/mosaic/Mercury_Messenger_USGS_DEM_Global_665m_v2.tif';
const RADIUS = 2439400;
/** El único modelo que se usa de los ocho del artículo. */
const MODEL = 'Hollows_Sholem_Aleichem_Equirectangular_E271.93_N51.982_SfS_DTM.tif';
const output = fileURLToPath(new URL('../data-originals/sholem-aleichem/', import.meta.url));

async function get(url, range) {
  const headers = { 'User-Agent': 'Mozilla/5.0', ...(range && { Range: range }) };
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(300_000) });
  if (response.status !== (range ? 206 : 200)) throw new Error(`${url}: el servidor ha respondido ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}
const save = async (name, data) => {
  await writeFile(`${output}${name}`, data);
  console.log(`${name}: ${(data.length / 1e6).toFixed(1)} MB`);
};

/** El modelo viene en números de 64 bits y teselas PackBits: se deja como una tabla de 32 bits, por filas. */
async function unpackModel() {
  const file = `${output}models/${MODEL}`;
  const { 256: columns, 257: lines, 322: side, 324: offsets, 325: sizes, 33550: scale, 33922: origin } = await readTags(file);
  const [width, height, tile] = [columns, lines, side].map(({ values }) => values[0]);
  const across = Math.ceil(width / tile);
  const count = across * Math.ceil(height / tile);
  const [starts, lengths] = await Promise.all([offsets, sizes].map((table) => readTable(file, table, 0, count)));
  const values = new Float32Array(width * height);
  for (let n = 0; n < count; n++) {
    const data = unpackBits(await read(file, starts[n], lengths[n]), tile * tile * 8);
    for (let i = 0; i < tile * tile; i++) {
      const [x, y] = [(n % across) * tile + (i % tile), Math.floor(n / across) * tile + Math.floor(i / tile)];
      if (x < width && y < height) values[y * width + x] = data.readDoubleLE(i * 8);
    }
  }
  await writeFile(`${output}relief.f32`, Buffer.from(values.buffer));
  // Grados por píxel y esquina noroeste.
  await writeFile(`${output}relief.json`, `${JSON.stringify({
    width, height, stepX: scale.values[0], stepY: scale.values[1], west: origin.values[3], north: origin.values[4] }, null, 2)}\n`);
}

await mkdir(`${output}models`, { recursive: true });
await Promise.all([
  get(MODELS).then(async (data) => {
    await save('models.zip', data);
    execFileSync('unzip', ['-oq', `${output}models.zip`, MODEL, '-d', `${output}models`]);
    await unpackModel();
  }),
  ...['CN1051631967M_IF_5', 'DN1051631967M_DE_1'].flatMap((name) => ['IMG', 'xml'].map(async (extension) =>
    save(`${name}.${extension}`, await get(`${PDS}/${name.startsWith('CN') ? 'MSGRMDS_2001/CDR' : 'MSGRMDS_3001/DDR'}/2014_241/${name}.${extension}`)))),
  // Filas del mapa global entre 51 y 53 grados norte.
  readTags(GLOBAL).then(async ({ 256: columns, 273: offsets, 33550: scale, 33922: origin }) => {
    const [width, size, north] = [columns.values[0], scale.values[0], origin.values[4]];
    const rowOf = (latitude) => Math.floor((north - (latitude * Math.PI * RADIUS) / 180) / size);
    const [first, last] = [rowOf(53), rowOf(51)];
    const [start] = await readTable(GLOBAL, offsets, first, 1);
    await save('distance.i16', await read(GLOBAL, start, (last - first) * width * 2));
    await writeFile(`${output}distance.json`, `${JSON.stringify({ width, rows: last - first, first, size, north, west: origin.values[3] }, null, 2)}\n`);
  }),
]);
