// Descarga los originales de las superficies de Ío, Europa, Ganímedes, Calisto, Encélado y Titán en data-originals
// (unos 180 MB; git la ignora). Uso: node scripts/download-outer-moons.mjs [io] [europa] [ganymede] [callisto] [enceladus] [titan]
//
// - Fotos de Galileo (SSI) y Cassini (ISS): archivo PDS de la NASA, por medio de OPUS (https://opus.pds-rings.seti.org).
// - Europa: relieve y mosaicos del USGS, CC0. Encélado: relieve global de Schenk y McKinnon (2024), en el USGS.
// - Titán: foto de Huygens. NASA/JPL/ESA/University of Arizona.
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';

const root = new URL('../data-originals/', import.meta.url).pathname;
const EUROPA = 'https://astrogeo-ard.s3-us-west-2.amazonaws.com/jupiter/europa/galileo_voyager/';
const PLACES = {
  io: { folder: 'io-plain', opus: ['go-ssi-c0539931865', 'go-ssi-c0539931878', 'go-ssi-c0539931900'], files: ['https://planetarymaps.usgs.gov/mosaic/Io/TvashtarPaterae_DEM/TvashtarPaterae_DEM_900m.tif'] },
  europa: {
    folder: 'yelland', opus: [],
    files: [
      `${EUROPA}usgs_controlled_dtms/Yelland_Ridges/Yelland_Ridges.tif`,
      `${EUROPA}usgs_controlled_mosaics/12ESWEDGE_01/12ESWEDGE_01_GalileoSSI_Equi.tif`,
      `${EUROPA}usgs_controlled_mosaics/12ESWEDGE_02/12ESWEDGE_02_GalileoSSI_Equi.tif`,
    ],
  },
  ganymede: { folder: 'harpagia', opus: ['go-ssi-c0552443500', 'go-ssi-c0552443513', 'go-ssi-c0552443600', 'go-ssi-c0552443626'], files: [] },
  callisto: { folder: 'asgard', opus: ['go-ssi-c0605145352', 'go-ssi-c0605145365'], files: [] },
  enceladus: {
    folder: 'south-valley', opus: ['co-iss-n1637462964', 'co-iss-n1637463028', 'co-iss-n1637463361'],
    files: ['https://asc-astropedia.s3.us-west-2.amazonaws.com/Enceladus/Cassini/Enceladus_Cassini_DEM_global_200m_schenk2024.tif'],
  },
  titan: { folder: 'huygens', opus: [], files: ['https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia07/pia07232/PIA07232.tif'] },
};

async function get(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

async function save(folder, url) {
  const file = `${folder}${url.split('/').pop()}`;
  if (existsSync(file)) return;
  const data = await get(url);
  await writeFile(`${file}.part`, data);
  await rename(`${file}.part`, file);
  console.log(`${file.replace(root, '')}: ${(data.length / 1e6).toFixed(1)} MB`);
}

const chosen = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PLACES);
await Promise.all(chosen.map(async (id) => {
  const { folder, opus, files } = PLACES[id];
  const target = `${root}${folder}/`;
  await mkdir(target, { recursive: true });
  // Cassini: la versión calibrada. Galileo solo está en bruto. Con los datos de geometría de cada foto.
  const photos = await Promise.all(opus.map(async (photo) => {
    const listed = JSON.parse(await get(`https://opus.pds-rings.seti.org/opus/api/files/${photo}.json`)).data[photo];
    const urls = listed.coiss_calib ?? listed.gossi_raw;
    await writeFile(`${target}${photo}.json`, await get(`https://opus.pds-rings.seti.org/opus/api/metadata/${photo}.json`));
    return urls.filter((url) => /\.(IMG|LBL)$/.test(url));
  }));
  await Promise.all([...files, ...photos.flat()].map((url) => save(target, url)));
}));
