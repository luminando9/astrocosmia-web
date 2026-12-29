// Descarga en data-originals/hadley, que git ignora, los recortes que usa el paseo por Hadley (Luna).
// Uso: node scripts/download-moon.mjs [relief|photo|photo-far|distance|apollo]...   (sin nada, todo; unos 254 MB)
//
// - Relieve de 2 m y fotos orbitales de 0,5 y 2 m: LROC NAC, NAC_DTM_APOLLO15. Archivo PDS, dominio público
//   (https://lroc.im-ldi.com/about/terms). Crédito: NASA/GSFC/Intuitive Machines.
// - Relieve lejano de 59 m: SLDEM2015, dominio público según el USGS
//   (https://astrogeology.usgs.gov/search/map/moon_lro_lola_selene_kaguya_tc_dem_merge_60n60s_59m).
// - Fotos de la superficie: misiones Apolo, NASA (https://www.nasa.gov/nasa-brand-center/images-and-media/).
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const LROC =
  'https://pds.mcp.nasa.gov/data/store/img/lunar_reconnaissance_orbiter/pds4/lroc/lro-l-lroc-5-rdr/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO15/NAC_DTM_APOLLO15';
const SLDEM = 'https://imbrium.mit.edu/DATA/SLDEM2015/TILES/FLOAT_IMG/SLDEM2015_512_00N_30N_000_045_FLOAT.IMG';
const output = fileURLToPath(new URL('../data-originals/hadley/', import.meta.url));

/** Filas seguidas de una imagen sin comprimir: `start` es el byte de la primera fila de la imagen. */
const STRIPS = {
  relief: [{ name: 'relief', url: `${LROC}.TIF`, start: 115159, width: 2555, first: 5500, rows: 3000 }],
  photo: [
    { name: 'photo-far', url: `${LROC}_M111571816_2M.IMG`, start: 10220, width: 2555, first: 5500, rows: 3000 },
    { name: 'photo', url: `${LROC}_M111571816_50CM.IMG`, start: 40872, width: 10218, first: 28690, rows: 2070 },
  ],
  distance: [{ name: 'distance', url: SLDEM, start: 0, width: 23040, first: 1450, rows: 1024 }],
};
const PHOTOS = ['as11-40-5878', 'as15-88-11894', 'as15-82-11168', 'as17-137-20910', 'as17-140-21496'];

async function get(url, range) {
  const response = await fetch(url, { headers: range ? { Range: range } : {}, signal: AbortSignal.timeout(500_000) });
  if (response.status !== (range ? 206 : 200)) throw new Error(`${url}: el servidor ha respondido ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function save(name, data) {
  await writeFile(`${output}${name}`, data);
  console.log(`${name}: ${(data.length / 1e6).toFixed(1)} MB`);
}

await mkdir(output, { recursive: true });
const wanted = process.argv.slice(2);
const include = (group) => wanted.length === 0 || wanted.includes(group);
const tasks = Object.entries(STRIPS).flatMap(([group, strips]) =>
  strips.filter(({ name }) => include(group) || wanted.includes(name)).map(async ({ name, url, start, width, first, rows }) => {
    const from = start + first * width * 4;
    const data = await get(url, `bytes=${from}-${from + rows * width * 4 - 1}`);
    await save(`${name}.f32`, data);
    await writeFile(`${output}${name}.json`, JSON.stringify({ width, first, rows }));
  }),
);
if (include('apollo')) {
  tasks.push(...PHOTOS.map(async (id) =>
    save(`${id}.jpg`, await get(`https://images-assets.nasa.gov/image/${id}/${id}~orig.jpg`))));
}
await Promise.all(tasks);
