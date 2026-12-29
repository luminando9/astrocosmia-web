// Descarga los originales de las superficies de Fobos, Deimos, las lunas heladas de Saturno, las de Urano, Tritón,
// Plutón y Caronte en data-originals (unos 480 MB; git la ignora).
// Uso: node scripts/download-small-worlds.mjs [phobos] [deimos] [mimas] ... Sin nombres, todos.
//
// - Fotos de Cassini, Voyager 2 y New Horizons: archivo PDS de la NASA, por medio de OPUS (https://opus.pds-rings.seti.org).
// - Fobos y Mimas: forma de Robert Gaskell, en el PDS. Deimos: forma de Peter Thomas y fotos de las Viking.
// - Plutón y Caronte: relieve de New Horizons, en el USGS. Solo se bajan las filas de la zona.
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';

const root = new URL('../data-originals/', import.meta.url).pathname;
const SHAPES = 'https://sbn.psi.edu/pds/shape-models/files/';
const MOSAICS = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/';
const VIKING = 'https://planetarydata.jpl.nasa.gov/img/data/viking/viking_orbiter/vo_1059/';
/** Filas del mapa que se bajan: la zona y unos 100 km alrededor. */
const PLACES = {
  phobos: { folder: 'phobos-ground', files: [`${SHAPES}phobos/phobos_ver512q.tab.obj`, `${MOSAICS}Phobos_Viking_Mosaic_40ppd_DLRcontrol.tif`] },
  deimos: {
    folder: 'deimos-ground',
    files: [
      'https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/DEIMOS_K005_THO_V02.OBJ',
      ...['f418bxx/f418b62', 'f423bxx/f423b61', 'f423bxx/f423b62', 'f423bxx/f423b63', 'f428bxx/f428b60', 'f428bxx/f428b80'].map((name) => `${VIKING}${name}.imq`),
    ],
  },
  mimas: { folder: 'mimas-ground', opus: ['co-iss-n1644777693'], files: [`${SHAPES}mimas/mimas_ver512q.tab.obj`] },
  tethys: { folder: 'tethys-ground', opus: ['co-iss-n1825947748', 'co-iss-n1825947970'] },
  dione: { folder: 'dione-ground', opus: ['co-iss-n1507745522'] },
  rhea: { folder: 'rhea-ground', opus: ['co-iss-n1567129584', 'co-iss-n1567130234'] },
  iapetus: { folder: 'iapetus-ground', opus: ['co-iss-n1568127025', 'co-iss-n1568126740'] },
  miranda: { folder: 'miranda-ground', opus: ['vg-iss-2-u-c2684629', 'vg-iss-2-u-c2684620'] },
  ariel: { folder: 'ariel-ground', opus: ['vg-iss-2-u-c2684539'] },
  umbriel: { folder: 'umbriel-ground', opus: ['vg-iss-2-u-c2684004'] },
  titania: { folder: 'titania-ground', opus: ['vg-iss-2-u-c2684315'] },
  oberon: { folder: 'oberon-ground', opus: ['vg-iss-2-u-c2683629'] },
  triton: { folder: 'triton-ground', opus: ['vg-iss-2-n-c1139629', 'vg-iss-2-n-c1139623'] },
  pluto: { folder: 'pluto-ground', opus: ['nh-lorri-lor_0299179724'], rows: ['Pluto_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif', -2, 18] },
  charon: { folder: 'charon-ground', opus: ['nh-lorri-lor_0299180418'], rows: ['Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif', -6, 24] },
};

async function get(url, range) {
  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', ...(range && { range: `bytes=${range.join('-')}` }) } });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  if (range && response.status !== 206) throw new Error(`No se pueden pedir partes de ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

async function write(file, data) {
  await writeFile(`${file}.part`, data);
  await rename(`${file}.part`, file);
  console.log(`${file.replace(root, '')}: ${(data.length / 1e6).toFixed(1)} MB`);
}

/** Filas entre dos latitudes de un GeoTIFF sin comprimir, con una fila por tira. Guarda los enteros en `rows.bin`. */
async function saveRows(target, name, south, north) {
  if (existsSync(`${target}rows.bin`)) return;
  const url = `${MOSAICS}${name}`;
  const head = await get(url, [0, 210000]);
  const tags = {};
  const at = head.readUInt32LE(4);
  for (let i = 0; i < head.readUInt16LE(at); i++) {
    const entry = at + 2 + i * 12;
    const [type, count] = [head.readUInt16LE(entry + 2), head.readUInt32LE(entry + 4)];
    const size = { 2: 1, 3: 2, 4: 4, 12: 8 }[type];
    const place = size * count > 4 ? head.readUInt32LE(entry + 8) : entry + 8;
    const read = { 3: 'readUInt16LE', 4: 'readUInt32LE', 12: 'readDoubleLE' }[type];
    if (read) tags[head.readUInt16LE(entry)] = Array.from({ length: count }, (_, k) => head[read](place + k * size));
  }
  const { 256: [width], 257: [height], 273: strips, 33550: [pixel], 33922: tie } = tags;
  const degrees = 180 / height;
  const [first, last] = [north, south].map((latitude) => Math.round((90 - latitude) / degrees));
  const data = await get(url, [strips[first], strips[last] + width * 2 - 1]);
  if (data.length !== (last - first + 1) * width * 2) throw new Error('Las filas no están seguidas');
  await writeFile(`${target}rows.json`, JSON.stringify({ width, height, first, rows: last - first + 1, pixel, tie }, null, 2));
  await write(`${target}rows.bin`, data);
}

const chosen = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PLACES);
await Promise.all(chosen.map(async (id) => {
  const { folder, opus = [], files = [], rows } = PLACES[id];
  const target = `${root}${folder}/`;
  await mkdir(target, { recursive: true });
  // La versión calibrada; de Voyager, además, la que corrige la deformación de la cámara. Con la geometría de cada foto.
  const photos = await Promise.all(opus.map(async (photo) => {
    const listed = JSON.parse(await get(`https://opus.pds-rings.seti.org/opus/api/files/${photo}.json`)).data[photo];
    await writeFile(`${target}${photo}.json`, await get(`https://opus.pds-rings.seti.org/opus/api/metadata/${photo}.json`));
    return (listed.coiss_calib ?? listed.vgiss_geomed ?? listed.nh_lorri_calib).filter((url) => /\.(IMG|LBL|fit)$/i.test(url));
  }));
  await Promise.all([...files, ...photos.flat()].map(async (url) => {
    const file = `${target}${url.split('/').pop()}`;
    if (!existsSync(file)) await write(file, await get(url));
  }));
  if (rows) await saveRows(target, ...rows);
}));
