// Genera las texturas ligeras de src/assets a partir de los mapas originales.
// Uso: node scripts/prepare-textures.mjs <mercury|venus|earth|moon|mars|jupiter|saturn> <carpeta con los originales>
// Los archivos necesarios y sus enlaces están en el README. Usa sharp, que se instala con Astro.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [planet, source] = process.argv.slice(2);
const WIDTH = 2048;
const HEIGHT = 1024;

const generators = {
  mercury: prepareMercury,
  venus: prepareVenus,
  earth: prepareEarth,
  moon: prepareMoon,
  mars: prepareMars,
  jupiter: () => writeSurfaces(`${source}/surface.tif`),
  saturn: () => Promise.all([prepareSaturnClouds(), prepareSaturnRings()]),
};
const generate = generators[planet];
if (!generate || !source) throw new Error('Uso: prepare-textures.mjs <mercury|venus|earth|moon|mars|jupiter|saturn> <carpeta>');
const output = fileURLToPath(new URL(`../src/assets/${planet}/`, import.meta.url));
await generate();

async function prepareEarth() {
  const OCEAN_ROUGHNESS = 108;
  const LAND_ROUGHNESS = 245;
  const resized = (file) =>
    sharp(`${source}/${file}`).resize(WIDTH, HEIGHT, { kernel: 'lanczos3' });
  const [elevation, colour] = await Promise.all([
    resized('elevation.jpg').greyscale().raw().toBuffer(),
    resized('surface.jpg').removeAlpha().raw().toBuffer(),
  ]);

  const roughness = Buffer.alloc(WIDTH * HEIGHT);
  for (let i = 0; i < roughness.length; i++) {
    // Mar: altitud cero y color azulado. Así el hielo flotante no brilla como el agua.
    const isOcean = elevation[i] < 2 && colour[i * 3 + 2] > colour[i * 3] * 1.3;
    roughness[i] = isOcean ? OCEAN_ROUGHNESS : LAND_ROUGHNESS;
  }

  await Promise.all([
    writeSurfaces(),
    writeNormals(elevation, 0.045),
    sharp(roughness, { raw: { width: WIDTH, height: HEIGHT, channels: 1 } })
      .blur(0.6)
      .webp({ quality: 75 })
      .toFile(`${output}roughness.webp`),
    resized('clouds.jpg').greyscale().webp({ quality: 75 }).toFile(`${output}clouds.webp`),
  ]);
}

async function prepareMercury() {
  // El original es muy oscuro: se aclara. Las primeras filas no tienen datos: se repite la siguiente.
  const EMPTY_ROWS = 8;
  const BRIGHTNESS = 1.9;
  // El mosaico tiene mucho grano: con la calidad habitual pesaría el doble que los demás.
  const QUALITY = 50;
  const photo = await sharp(`${source}/surface.jpg`).metadata();
  const surface = await sharp(`${source}/surface.jpg`)
    .extract({
      left: 0,
      top: EMPTY_ROWS,
      width: photo.width,
      height: photo.height - EMPTY_ROWS,
    })
    .extend({ top: EMPTY_ROWS, extendWith: 'copy' })
    .linear(BRIGHTNESS, 0)
    .png()
    .toBuffer();

  // TIFF sin comprimir: enteros de 16 bits con signo, en medios metros, tras una cabecera.
  // Se lee a mano porque sharp convierte en cero las altitudes negativas.
  const width = 23040;
  const height = 11520;
  const HEADER = 92981;
  const raw = await readFile(`${source}/elevation.tif`);
  if (raw.length !== HEADER + width * height * 2) throw new Error('elevation.tif está incompleto');
  const elevation = averageElevation(width, height, width / 2, (i) =>
    raw.readInt16LE(HEADER + i * 2) / 2,
  );
  await Promise.all([writeSurfaces(surface, QUALITY), writeNormals(elevation, 0.0006)]);
}

async function prepareVenus() {
  // TIFF sin comprimir: enteros de 16 bits con signo (metros), desde la longitud 180°, tras una cabecera.
  const width = 8192;
  const height = 4096;
  const HEADER = 33415;
  const NO_DATA = -32768;
  const raw = await readFile(`${source}/elevation.tif`);
  if (raw.length !== HEADER + width * height * 2) throw new Error('elevation.tif está incompleto');
  const elevation = averageElevation(width, height, 0, (i) => {
    const metres = raw.readInt16LE(HEADER + i * 2);
    return metres === NO_DATA ? NaN : metres;
  });

  // El original tiene un borde oscuro de un píxel, que se vería como una raya de polo a polo.
  const photo = await sharp(`${source}/surface.jpg`).metadata();
  const surface = await sharp(`${source}/surface.jpg`)
    .extract({ left: 1, top: 1, width: photo.width - 2, height: photo.height - 2 })
    .extend({ top: 1, bottom: 1, left: 1, right: 1, extendWith: 'copy' })
    .png()
    .toBuffer();
  await Promise.all([writeSurfaces(surface, 70), writeNormals(elevation, 0.0006)]);
}

async function prepareMoon() {
  // LOLA: enteros de 16 bits, en medios metros.
  const { data } = await sharp(`${source}/elevation.tif`)
    .resize(WIDTH, HEIGHT)
    .toColourspace('grey16')
    .raw({ depth: 'ushort' })
    .toBuffer({ resolveWithObject: true });
  const halfMetres = new Uint16Array(data.buffer, data.byteOffset, data.length / 2);
  if (halfMetres.length !== WIDTH * HEIGHT) throw new Error('elevation.tif no es de un solo canal');
  const elevation = Float32Array.from(halfMetres, (value) => value / 2);
  await Promise.all([writeSurfaces(`${source}/surface.tif`), writeNormals(elevation, 0.0006)]);
}

async function prepareMars() {
  // MOLA: enteros de 16 bits (metros), primero el byte alto, desde la longitud 0° hacia el este.
  const width = 5760;
  const height = 2880;
  const raw = await readFile(`${source}/elevation.img`);
  if (raw.length !== width * height * 2) throw new Error('elevation.img está incompleto');

  const elevation = averageElevation(width, height, width / 2, (i) => raw.readInt16BE(i * 2));
  await Promise.all([writeSurfaces(), writeNormals(elevation, 0.0011)]);
}

async function prepareSaturnClouds() {
  // Filas (de 900) con datos fiables: los anillos tapan el ecuador y los polos no se ven bien.
  const [TOP, GAP_TOP, GAP_BOTTOM, BOTTOM] = [75, 420, 472, 855];
  // El mapa tiene el contraste realzado: se acerca al tono amarillento natural. Valores ilustrativos.
  const SATURATION = 0.45;
  const TINT = [1.1, 0.98, 0.74];
  // Ancho (en columnas) de las diferencias de tono entre fotos que se igualan.
  const SEAM_WIDTH = 60;

  const { data, info } = await sharp(`${source}/surface.tif`).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const clouds = Buffer.alloc(width * height * 3);
  for (let c = 0; c < 3; c++) {
    const rows = [];
    for (let y = 0; y < height; y++) {
      const row = Array.from({ length: width }, (_, x) => data[(y * width + x) * channels + c]);
      const mean = row.reduce((sum, value) => sum + value, 0) / width;
      const detail = (x) => {
        let sum = 0;
        for (let i = -SEAM_WIDTH; i <= SEAM_WIDTH; i++) sum += row[(x + i + width) % width];
        return row[x] - sum / (2 * SEAM_WIDTH + 1);
      };
      rows.push({ mean, detail: row.map((_, x) => detail(x)) });
    }
    for (let y = 0; y < height; y++) {
      const inGap = y > GAP_TOP && y < GAP_BOTTOM;
      const known = y >= TOP && y <= BOTTOM && !inGap;
      const mix = (y - GAP_TOP) / (GAP_BOTTOM - GAP_TOP);
      const mean = inGap
        ? rows[GAP_TOP].mean * (1 - mix) + rows[GAP_BOTTOM].mean * mix
        : rows[Math.min(Math.max(y, TOP), BOTTOM)].mean;
      for (let x = 0; x < width; x++) {
        const value = mean + (known ? rows[y].detail[x] : 0);
        clouds[(y * width + x) * 3 + c] = Math.min(Math.max(Math.round(value), 0), 255);
      }
    }
  }
  const muted = await sharp(clouds, { raw: { width, height, channels: 3 } })
    .modulate({ saturation: SATURATION })
    .png()
    .toBuffer();
  const image = await sharp(muted).linear(TINT, [0, 0, 0]).png().toBuffer();
  await writeSurfaces(image, 85, [2048]);
}

/** Convierte una foto de los anillos en una tira cuyo eje horizontal es la distancia al centro. */
async function prepareSaturnRings() {
  // Los mismos valores que en src/scene/looks.ts.
  const [INNER, OUTER] = [74000, 140300]; // km
  // Columna de la foto y radio (km) de bordes conocidos. Radios: NASA NSSDCA, Saturnian Rings Fact Sheet.
  const EDGES = [
    [119, 74658], // borde interior del anillo C
    [172.5, 77871], // hueco del anillo de Titán
    [345.5, 87491], // hueco de Maxwell
    [855, 117507], // borde exterior del anillo B
    [1114.3, 133410], // hueco de Encke
    [1168, 136780], // borde exterior del anillo A
    [1227.5, 139826], // anillo F
  ];
  // Filas centrales, donde los arcos son casi verticales.
  const [FIRST_ROW, ROWS] = [72, 7];

  const { data, info } = await sharp(`${source}/rings.jpg`).raw().toBuffer({ resolveWithObject: true });
  if (info.width !== 1280) throw new Error('rings.jpg debe medir 1280 píxeles de ancho');
  const columnAt = (radius) => {
    const next = EDGES.findIndex(([, edge]) => edge > radius);
    const end = next === -1 ? EDGES.length - 1 : Math.max(next, 1);
    const [[x0, r0], [x1, r1]] = [EDGES[end - 1], EDGES[end]];
    return x0 + ((radius - r0) / (r1 - r0)) * (x1 - x0);
  };
  const colourAt = (column, c) => {
    const left = Math.floor(column);
    let sum = 0;
    for (let y = FIRST_ROW; y < FIRST_ROW + ROWS; y++) {
      const at = (x) => data[(y * info.width + x) * info.channels + c];
      sum += at(left) + (at(left + 1) - at(left)) * (column - left);
    }
    return sum / ROWS;
  };

  const height = 4;
  const rings = Buffer.alloc(WIDTH * height * 4);
  for (let x = 0; x < WIDTH; x++) {
    const column = columnAt(INNER + ((x + 0.5) / WIDTH) * (OUTER - INNER));
    const colour = [0, 1, 2].map((c) => colourAt(column, c));
    // Cuanto más brilla un anillo, más material tiene: se usa como opacidad aproximada. El exponente
    // la aumenta porque los anillos se miran casi de canto, a través de más material.
    const opacity = 1 - (1 - Math.max(...colour) / 255) ** 2.2;
    for (let y = 0; y < height; y++) {
      const i = (y * WIDTH + x) * 4;
      colour.forEach((value, c) => (rings[i + c] = opacity > 0.01 ? Math.min(value / opacity, 255) : 0));
      rings[i + 3] = Math.round(opacity * 255);
    }
  }
  await sharp(rings, { raw: { width: WIDTH, height, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(`${output}rings.webp`);
}

/**
 * Reduce un mapa de altitudes. `firstColumn` es la columna de la longitud 180°, donde empiezan las fotos.
 * Los puntos sin datos valen NaN y no cuentan en la media.
 */
function averageElevation(width, height, firstColumn, valueAt) {
  const elevation = new Float32Array(WIDTH * HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    const [top, bottom] = [y, y + 1].map((row) => Math.floor((row * height) / HEIGHT));
    for (let x = 0; x < WIDTH; x++) {
      const [left, right] = [x, x + 1].map((column) => Math.floor((column * width) / WIDTH));
      let sum = 0;
      let count = 0;
      for (let row = top; row < bottom; row++) {
        for (let column = left; column < right; column++) {
          const value = valueAt(row * width + ((column + firstColumn) % width));
          if (Number.isNaN(value)) continue;
          sum += value;
          count++;
        }
      }
      elevation[y * WIDTH + x] = sum / count;
    }
  }
  return elevation;
}

function writeSurfaces(image = `${source}/surface.jpg`, quality = 80, widths = [4096, 2048]) {
  return Promise.all(
    widths.map((width) =>
      sharp(image)
        .resize(width, width / 2)
        .webp({ quality })
        .toFile(`${output}surface-${width}.webp`),
    ),
  );
}

/** Convierte altitudes en un mapa de normales. `relief` exagera las pendientes para que se vean. */
function writeNormals(elevation, relief) {
  const heightAt = (x, y) =>
    elevation[Math.min(Math.max(y, 0), HEIGHT - 1) * WIDTH + ((x + WIDTH) % WIDTH)];
  const normals = Buffer.alloc(WIDTH * HEIGHT * 3);
  for (let y = 0; y < HEIGHT; y++) {
    // Cerca de los polos, cada píxel abarca menos distancia de oeste a este.
    const latitudeScale = Math.max(Math.sin(((y + 0.5) / HEIGHT) * Math.PI), 0.15);
    for (let x = 0; x < WIDTH; x++) {
      const i = (y * WIDTH + x) * 3;
      // Donde faltan datos (NaN), el terreno se deja llano.
      const east = (-(heightAt(x + 1, y) - heightAt(x - 1, y)) * relief) / latitudeScale || 0;
      const north = -(heightAt(x, y - 1) - heightAt(x, y + 1)) * relief || 0;
      const length = Math.hypot(east, north, 1);
      normals[i] = Math.round((east / length / 2 + 0.5) * 255);
      normals[i + 1] = Math.round((north / length / 2 + 0.5) * 255);
      normals[i + 2] = Math.round((1 / length / 2 + 0.5) * 255);
    }
  }
  return sharp(normals, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } })
    .webp({ quality: 85, smartSubsample: true })
    .toFile(`${output}normal.webp`);
}
