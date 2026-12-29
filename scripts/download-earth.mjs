// Descarga en data-originals/meteor-crater, que git ignora, lo que usa el paseo por Meteor Crater (Tierra).
// Uso: node scripts/download-earth.mjs [relief|distance|photo|ground]...   (sin nada, todo)
//
// - Relieve de 1 m: USGS 3DEP, proyecto AZ_NorthEast_D23, medido con láser desde un avión en 2023. Sin
//   restricciones de uso; el USGS pide que se le cite y que se digan los cambios.
// - Relieve lejano de 1 segundo de arco (unos 30 m): USGS 3DEP.
// - Foto aérea: USDA NAIP, por el servicio USGSNAIPPlus. Dominio público.
// - Texturas de suelo: Poly Haven, CC0 (https://polyhaven.com/license). Son de otros lugares.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { downloadedBytes, inTurns, readFloatWindow } from './geotiff.mjs';

const ELEVATION = 'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation';
const PHOTO = 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage';
const TEXTURES = ['dry_ground_rocks', 'rocky_trail', 'rock_boulder_dry'];
const output = fileURLToPath(new URL('../data-originals/meteor-crater/', import.meta.url));

/** Centro de la zona en UTM 12N (NAD83), en metros: el borde sur del cráter. */
const CENTRE = { east: 497950, north: 3875500 };

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(120_000) });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    if (attempt === 6) throw new Error(`${url}: el servidor ha respondido ${response.status}`);
    await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
  }
}
const save = async (name, data) => {
  await writeFile(`${output}${name}`, data);
  console.log(`${name}: ${(data.length / 1e6).toFixed(1)} MB`);
};
const saveWindow = async (name, values, info) => {
  await save(`${name}.f32`, Buffer.from(values.buffer));
  await writeFile(`${output}${name}.json`, `${JSON.stringify(info, null, 2)}\n`);
};

const tasks = {
  relief: async () => {
    const [west, north, size] = [CENTRE.east - 2048, CENTRE.north + 2500, 4096];
    const { values } = await readFloatWindow(
      `${ELEVATION}/1m/Projects/AZ_NorthEast_D23/TIFF/USGS_1M_12_x49y388_AZ_NorthEast_D23.tif`,
      { left: west - 490000, top: 3880000 - north, width: size, height: size });
    await saveWindow('relief', values, { west, north, width: size, height: size });
  },
  distance: async () => {
    const [west, north, width, height] = [-112, 35.8, 6660, 5400];
    const all = new Float32Array(width * height).fill(NaN);
    for (const name of ['n36w112', 'n36w111', 'n35w112', 'n35w111']) {
      const url = `${ELEVATION}/1/TIFF/current/${name}/USGS_1_${name}.tif`;
      const [originX, originY] = [-Number(name.slice(4)), Number(name.slice(1, 3))].map((degrees, i) => degrees + (i ? 6 : -6) / 3600);
      const { values } = await readFloatWindow(url, {
        left: Math.round((west - originX) * 3600), top: Math.round((originY - north) * 3600), width, height });
      values.forEach((value, i) => { if (!Number.isNaN(value)) all[i] = value; });
    }
    await saveWindow('distance', all, { west, north, width, height, perDegree: 3600 });
  },
  photo: async () => {
    // Cada imagen: lado en metros, píxeles y en cuántas partes por lado se pide, porque el servicio falla con
    // zonas grandes. Admite 4000 píxeles por lado.
    for (const [name, side, pixels, parts] of [['photo', 1200, 4000, 1], ['photo-far', 8000, 3200, 4]]) {
      const [metres, size] = [side / parts, pixels / parts];
      const pieces = [];
      await inTurns(Array.from({ length: parts * parts }, (_, i) => async () => {
        const [column, row] = [i % parts, Math.floor(i / parts)];
        const [west, north] = [CENTRE.east - side / 2 + column * metres, CENTRE.north + side / 2 - row * metres];
        const query = new URLSearchParams({
          bbox: [west, north - metres, west + metres, north].join(','), bboxSR: '26912', imageSR: '26912', size: `${size},${size}`,
          format: parts === 1 ? 'png24' : 'jpg', f: 'image',
        });
        // El servicio falla a menudo: cada parte se guarda para no pedirla de nuevo.
        const part = `${output}parts/${name}-${row}-${column}`;
        const input = await readFile(part).catch(() => get(`${PHOTO}?${query}`));
        await writeFile(part, input);
        pieces.push({ input, left: column * size, top: row * size });
      }));
      await save(`${name}.png`, await sharp({ create: { width: pixels, height: pixels, channels: 3, background: '#000' } })
        .composite(pieces).png().toBuffer());
      await writeFile(`${output}${name}.json`, JSON.stringify({ side, pixels }));
    }
  },
  ground: async () => {
    await Promise.all(TEXTURES.map(async (name) => {
      const files = JSON.parse(await get(`https://api.polyhaven.com/files/${name}`));
      await save(`${name}.jpg`, await get(files.Diffuse['2k'].jpg.url));
    }));
  },
};

await mkdir(`${output}parts`, { recursive: true });
const wanted = process.argv.slice(2);
await Promise.all(Object.entries(tasks).filter(([name]) => wanted.length === 0 || wanted.includes(name)).map(([, run]) => run()));
console.log(`Recortes de relieve: ${(downloadedBytes() / 1e6).toFixed(1)} MB descargados`);
