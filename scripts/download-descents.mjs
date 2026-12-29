// Descarga los originales de los descensos a Júpiter, Saturno, Urano y Neptuno en data-originals (menos de 2 MB; git la ignora).
// Uso: node scripts/download-descents.mjs
//
// - Júpiter: medidas de la sonda Galileo, en el archivo PDS de la NASA (volumen GP_0001).
// - Presión y temperatura de los cuatro: perfiles de radio de las Voyager, en el nodo de atmósferas del PDS.
// - Fotos de Juno, Cassini y Voyager 2: Photojournal de la NASA.
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';

const root = new URL('../data-originals/', import.meta.url).pathname;
const GALILEO = 'https://pds-atmospheres.nmsu.edu/PDS/data/gp_0001/';
const TABLES = 'https://atmos.nmsu.edu/planetary_datasets/';
const PHOTOS = 'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/';
const FILES = {
  'jupiter-descent': [
    `${GALILEO}aareadme.txt`, `${GALILEO}errata.txt`,
    ...['descent', 'upperatm', 'loweratm'].flatMap((name) => ['lbl', 'tab'].map((type) => `${GALILEO}data/asi/${name}.${type}`)),
    ...['wind.lbl', 'wind.tab'].map((name) => `${GALILEO}data/dwe/${name}`),
    ...['nepinfo.txt', 'scatter.lbl', 'scatter.tab', 'ptz.lbl', 'ptz.tab'].map((name) => `${GALILEO}data/nep/${name}`),
    `${TABLES}jupitertemppres.txt`,
    `${PHOTOS}photojournal/pia/pia24/pia24298/PIA24298.jpg`,
  ],
  'saturn-descent': [`${TABLES}saturntemppres.txt`, `${PHOTOS}photojournal/pia/pia21/pia21617/PIA21617.jpg`],
  'uranus-descent': [`${TABLES}uranustemppres.txt`],
  'neptune-descent': [`${TABLES}neptunetempprestable.txt`, `${PHOTOS}solar/2023/09/p/i/a/0/PIA00058.jpg`],
};

for (const [folder, urls] of Object.entries(FILES)) {
  await mkdir(`${root}${folder}`, { recursive: true });
  for (const url of urls) {
    const file = `${root}${folder}/${url.split('/').pop()}`;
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
