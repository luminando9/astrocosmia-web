// Descarga los originales de los descensos a Júpiter, Saturno, Urano y Neptuno en data-originals (menos de 6 MB; git la ignora).
// Uso: node scripts/download-descents.mjs
//
// - Júpiter: medidas de la sonda Galileo, en el archivo PDS de la NASA (volumen GP_0001).
// - Presión y temperatura de Urano y Neptuno: perfiles de radio de la Voyager 2, en el nodo de atmósferas del PDS.
// - Presión y temperatura de Saturno: atmósfera de referencia de Fletcher y otros (2023), doi 10.5281/zenodo.10103328, CC BY 4.0.
//   Se baja de la misma versión en GitHub: el archivo de Zenodo ocupa 555 MB.
// - Interior de Júpiter: modelo de Militzer y Hubbard (2024), en Zenodo, CC BY 4.0. El de seis capas solo sirve para comparar.
// - Interior de Saturno: muestra de perfiles de Movshovitz y otros (2020), doi 10.7291/D1P07G, CC BY 4.0. Se baja de la copia de Zenodo.
// - Interior de Urano y Neptuno: modelo de Militzer (2024), en Zenodo, CC BY 4.0.
// - Interior de la Tierra: PREM, en el apéndice de «Theory of the Earth» (Anderson, 1989), que permite su uso no comercial.
//   Sus páginas son imágenes: la tabla está copiada a mano en scripts/prem.mjs.
// - Fotos de Juno, Cassini y Voyager 2: Photojournal de la NASA.
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';

const root = new URL('../data-originals/', import.meta.url).pathname;
const GALILEO = 'https://pds-atmospheres.nmsu.edu/PDS/data/gp_0001/';
const TABLES = 'https://atmos.nmsu.edu/planetary_datasets/';
const PHOTOS = 'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/';
const ICE = 'https://zenodo.org/api/records/13937364/files/';
const INTERIOR = 'https://zenodo.org/api/records/10471389/files/';
const FILES = {
  'jupiter-descent': [
    `${GALILEO}aareadme.txt`, `${GALILEO}errata.txt`,
    ...['descent', 'upperatm', 'loweratm'].flatMap((name) => ['lbl', 'tab'].map((type) => `${GALILEO}data/asi/${name}.${type}`)),
    ...['wind.lbl', 'wind.tab'].map((name) => `${GALILEO}data/dwe/${name}`),
    ...['nepinfo.txt', 'scatter.lbl', 'scatter.tab', 'ptz.lbl', 'ptz.tab'].map((name) => `${GALILEO}data/nep/${name}`),
    `${TABLES}jupitertemppres.txt`,
    `${PHOTOS}photojournal/pia/pia24/pia24298/PIA24298.jpg`,
  ],
  'jupiter-interior': [`${INTERIOR}out10969_layers_mrt_with_header.txt/content`, `${INTERIOR}out10967_layers_mrt_with_header.txt/content`],
  'saturn-interior': ['https://zenodo.org/api/records/4966719/files/pqs_posterior.txt/content'],
  'uranus-interior': [`${ICE}logU2_layers_mrt_with_header.txt/content`],
  'neptune-interior': [`${ICE}logN2_layers_mrt_with_header.txt/content`],
  'earth-interior': ['https://authors.library.caltech.edu/records/aggx4-1hg90/files/TOE17.pdf'],
  'saturn-descent': ['https://raw.githubusercontent.com/JWSTGiantPlanets/saturn-atmosphere-miri/v0.3.0/SatAtm.ref', `${PHOTOS}photojournal/pia/pia21/pia21617/PIA21617.jpg`],
  'uranus-descent': [`${TABLES}uranustemppres.txt`],
  'neptune-descent': [`${TABLES}neptunetempprestable.txt`, `${PHOTOS}solar/2023/09/p/i/a/0/PIA00058.jpg`],
};

for (const [folder, urls] of Object.entries(FILES)) {
  await mkdir(`${root}${folder}`, { recursive: true });
  for (const url of urls) {
    const file = `${root}${folder}/${url.replace(/\/content$/, '').split('/').pop()}`;
    if (existsSync(file)) continue;
    // El servidor de fotos de la NASA falla a ratos con un 504.
    let response;
    for (let attempt = 0; attempt < 4 && !response?.ok; attempt++) response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const data = Buffer.from(await response.arrayBuffer());
    await writeFile(`${file}.part`, data);
    await rename(`${file}.part`, file);
    console.log(`${file.replace(root, '')}: ${(data.length / 1e3).toFixed(0)} kB`);
  }
}
