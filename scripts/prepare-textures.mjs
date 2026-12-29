// Genera las texturas ligeras de src/assets a partir de los mapas originales.
// Uso: node scripts/prepare-textures.mjs <sun|mercury|venus|earth|moon|mars|phobos|deimos|jupiter|io|europa|ganymede|callisto|saturn|mimas|enceladus|tethys|dione|rhea|titan|iapetus|uranus|miranda|ariel|umbriel|titania|oberon|neptune|triton|pluto|charon> <carpeta con los originales>
// Los archivos necesarios y sus enlaces están en el README. Usa sharp, que se instala con Astro.
import { createReadStream } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [planet, source] = process.argv.slice(2);
const WIDTH = 2048;
const HEIGHT = 1024;
const QUARTERS = { width: 8192, height: 4096, channels: 3 };

const generators = {
  sun: prepareSun,
  mercury: prepareMercury,
  venus: prepareVenus,
  earth: prepareEarth,
  moon: prepareMoon,
  mars: prepareMars,
  jupiter: () => writeSurfaces(`${source}/surface.tif`),
  io: () => writeSurfaces(`${source}/surface.tif`, 90, [8192, 2048]),
  // Tonos de las zonas oscuras y claras, cercanos a los de las fotos en color natural de la NASA, y
  // brillo de esas zonas en el mapa, que es en blanco y negro. Valores ilustrativos.
  europa: () => prepareMosaic({ dark: [136, 106, 80], bright: [246, 241, 232], range: [95, 190], startsAtZero: true }),
  ganymede: () => prepareMosaic({ dark: [70, 52, 38], bright: [218, 203, 187], range: [36, 132], startsAtZero: true }),
  callisto: () => prepareMosaic({ dark: [52, 43, 37], bright: [214, 199, 182], range: [32, 122], startsAtZero: true }),
  saturn: () => Promise.all([prepareSaturnClouds(), prepareSaturnRings()]),
  // Casi grises, como el hielo sucio. Valores ilustrativos. El original de Mimas mide 5760 píxeles.
  mimas: () => prepareMosaic({ dark: [98, 95, 91], bright: [224, 221, 215], range: [43, 194], width: 5760 }),
  enceladus: prepareEnceladus,
  tethys: () => prepareMosaic({ dark: [122, 119, 113], bright: [245, 242, 236], range: [56, 187] }),
  dione: () => prepareMosaic({ dark: [92, 90, 88], bright: [234, 232, 228], range: [53, 204] }),
  rhea: () => prepareMosaic({ dark: [100, 96, 90], bright: [230, 225, 216], range: [66, 169] }),
  // El mapa es de luz infrarroja, que atraviesa la niebla; el naranja es el de la niebla.
  titan: async () =>
    writeSurfaces(await tintMap({ dark: [84, 52, 24], bright: [222, 168, 98], range: [32, 214] })),
  // El original reduce el contraste entre el lado oscuro y el claro. Mide 5760 píxeles.
  iapetus: () => prepareMosaic({ dark: [58, 43, 31], bright: [232, 222, 205], range: [66, 185], width: 5760 }),
  phobos: preparePhobos,
  deimos: prepareDeimos,
  // Voyager 2 solo fotografió el sur.
  miranda: () => prepareJplMoon({ dark: [92, 92, 92], bright: [226, 226, 224], range: [40, 200] }),
  ariel: () => prepareJplMoon({ dark: [104, 101, 98], bright: [240, 236, 230], range: [60, 190] }),
  umbriel: () => prepareJplMoon({ dark: [48, 48, 50], bright: [150, 150, 152], range: [60, 200] }),
  titania: () => prepareJplMoon({ dark: [82, 77, 72], bright: [216, 206, 196], range: [50, 200] }),
  oberon: () => prepareJplMoon({ dark: [74, 66, 61], bright: [204, 190, 180], range: [30, 210] }),
  uranus: () => Promise.all([prepareUranusClouds(), prepareUranusRings()]),
  neptune: () => Promise.all([prepareNeptuneClouds(), prepareNeptuneRings()]),
  // El color original está realzado: se conserva una parte y se acerca al de la foto de la NASA (PIA00317).
  triton: () =>
    prepareMosaic({
      dark: [82, 74, 66],
      bright: [228, 209, 200],
      range: [60, 215],
      ownColour: 0.2,
      gapTone: 115,
      blackGap: 'north',
    }),
  pluto: preparePluto,
  charon: prepareCharon,
};
const generate = generators[planet];
if (!generate || !source) throw new Error('Uso: prepare-textures.mjs <sun|mercury|venus|earth|moon|mars|phobos|deimos|jupiter|io|europa|ganymede|callisto|saturn|mimas|enceladus|tethys|dione|rhea|titan|iapetus|uranus|miranda|ariel|umbriel|titania|oberon|neptune|triton|pluto|charon> <carpeta>');
const output = fileURLToPath(new URL(`../src/assets/${planet}/`, import.meta.url));
await generate();

/** Une 28 fotos diarias del Sol en un mapa: de cada una usa la franja central, la que mira a la Tierra. */
async function prepareSun() {
  // Punto del Sol que mira a la Tierra a las 0:00 de cada día de mayo de 2024. Fuente: JPL Horizons.
  const longitudeOn = (day) => 72.555 - 13.2192 * (day - 1);
  const LATITUDES = [
    -4.15, -4.05, -3.94, -3.84, -3.74, -3.63, -3.52, -3.42, -3.31, -3.20,
    -3.09, -2.98, -2.87, -2.75, -2.64, -2.53, -2.41, -2.30, -2.18, -2.07,
    -1.95, -1.83, -1.71, -1.60, -1.48, -1.36, -1.24, -1.12,
  ];
  const DEGREE = Math.PI / 180;
  const [width, height] = [8192, 4096];
  const SIDE = 4096; // lado de cada foto

  const photos = await Promise.all(
    LATITUDES.map(async (latitude, index) => {
      const file = `${source}/202405${String(index + 1).padStart(2, '0')}.jpg`;
      const { data, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
      if (info.width !== SIDE || info.height !== SIDE) throw new Error(`${file} debe medir ${SIDE}x${SIDE}`);
      // El disco está centrado: su radio se mide en la fila del medio.
      const row = data.subarray((SIDE / 2) * SIDE, (SIDE / 2 + 1) * SIDE);
      const radius = (row.findLastIndex((v) => v > 60) - row.findIndex((v) => v > 60) + 1) / 2;
      const quiet = data.toSorted()[data.length / 2]; // brillo de la superficie sin manchas
      return { data, radius, quiet, latitude: latitude * DEGREE, longitude: longitudeOn(index + 1) };
    }),
  );

  /** Brillo de un punto respecto a la superficie sin manchas, que vale 1. */
  const brightnessAt = ({ data, radius, quiet, latitude: tilt }, latitude, fromCentre) => {
    const [sin, cos] = [Math.sin(latitude), Math.cos(latitude)];
    const facing = Math.sin(tilt) * sin + Math.cos(tilt) * cos * Math.cos(fromCentre);
    // Los polos no se ven bien: el detalle se apaga poco a poco hasta el tono sin manchas.
    const detail = Math.min(Math.max((facing - 0.1) / 0.15, 0), 1);
    if (detail === 0) return 1;
    const px = (SIDE - 1) / 2 + radius * cos * Math.sin(fromCentre);
    const py = (SIDE - 1) / 2 - radius * (Math.cos(tilt) * sin - Math.sin(tilt) * cos * Math.cos(fromCentre));
    const [x, y] = [Math.floor(px), Math.floor(py)];
    const at = (dx, dy) => data[(y + dy) * SIDE + x + dx];
    const top = at(0, 0) + (at(1, 0) - at(0, 0)) * (px - x);
    const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * (px - x);
    return 1 + ((top + (bottom - top) * (py - y)) / quiet - 1) * detail;
  };

  const map = Buffer.alloc(width * height * 3);
  for (let x = 0; x < width; x++) {
    const longitude = ((x + 0.5) / width) * 360 - 180;
    // Solo cuentan las fotos con este punto cerca del centro; la más centrada domina.
    const nearby = photos
      .map((photo) => {
        const degrees = ((((longitude - photo.longitude) % 360) + 540) % 360) - 180;
        return { photo, fromCentre: degrees * DEGREE, weight: Math.exp(-(degrees ** 2) / 6) };
      })
      .filter(({ fromCentre }) => Math.abs(fromCentre) < 14 * DEGREE);
    for (let y = 0; y < height; y++) {
      const latitude = (0.5 - (y + 0.5) / height) * Math.PI;
      let [sum, total] = [0, 0];
      for (const { photo, fromCentre, weight } of nearby) {
        sum += brightnessAt(photo, latitude, fromCentre) * weight;
        total += weight;
      }
      const tone = Math.min(sum / total, 1.12);
      // Las fotos llevan un naranja artificial. A simple vista, desde el espacio, el Sol es blanco.
      // Las manchas, más frías, se tiñen un poco. Valores ilustrativos.
      map.set([228 * tone, 222 * tone ** 1.15, 212 * tone ** 1.35].map(Math.round), (y * width + x) * 3);
    }
  }
  const image = await sharp(map, { raw: { width, height, channels: 3 } }).png().toBuffer();
  await writeSurfaces(image, 75, [8192, 2048]);
}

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
    writeSurfaces(undefined, 80, [8192, 2048]),
    writeNormals(elevation, 0.045),
    sharp(roughness, { raw: { width: WIDTH, height: HEIGHT, channels: 1 } })
      .blur(0.6)
      .webp({ quality: 75 })
      .toFile(`${output}roughness.webp`),
    resized('clouds.jpg').greyscale().webp({ quality: 75 }).toFile(`${output}clouds.webp`),
  ]);
}

async function prepareMercury() {
  // El original es muy oscuro: se aclara. Las primeras filas y la última no tienen datos: se repite la vecina.
  const EMPTY_ROWS = 16;
  const BRIGHTNESS = 1.9;
  // El mosaico tiene mucho grano: con la calidad habitual pesaría el doble que los demás.
  const QUALITY = 50;
  const photo = sharp(await joinQuarters(), { raw: QUARTERS });
  const surface = await photo
    .extract({ left: 0, top: EMPTY_ROWS, width: QUARTERS.width, height: QUARTERS.height - EMPTY_ROWS - 1 })
    .extend({ top: EMPTY_ROWS, bottom: 1, extendWith: 'copy' })
    .linear(BRIGHTNESS, 0)
    .png({ compressionLevel: 1 })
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
  await Promise.all([writeSurfaces(surface, QUALITY, [8192, 2048]), writeNormals(elevation, 0.0006)]);
}

/** Une los cuatro cuartos (`nw.png`, `ne.png`, `sw.png` y `se.png`) de un mapa demasiado grande para bajarlo entero. */
async function joinQuarters() {
  const { width, height, channels } = QUARTERS;
  const parts = ['nw', 'ne', 'sw', 'se'].map((name, i) => ({
    input: `${source}/${name}.png`,
    left: ((i % 2) * width) / 2,
    top: (Math.floor(i / 2) * height) / 2,
  }));
  return sharp({ create: { width, height, channels, background: '#000' } }).composite(parts).removeAlpha().raw().toBuffer();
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

  await Promise.all([writeSurfaces(`${source}/surface.tif`, 70, [8192, 2048]), writeNormals(elevation, 0.0006)]);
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
  await writeNormals(elevation, 0.0006);
  await writeSurfaces(`${source}/surface.tif`, 82, [8192, 2048]);
}

async function preparePluto() {
  const elevation = await readNewHorizonsElevation(24888, 12444, 100199, 12444);
  await Promise.all([writeSurfaces(await naturalPluto(), 75, [8192, 2048]), writeNormals(elevation, 0.0006)]);
}

async function prepareCharon() {
  const elevation = await readNewHorizonsElevation(12693, 6347, 51427, 0);
  // Gris, con el casquete del norte oscuro y algo rojizo. Valores ilustrativos.
  const surface = await tintMap({
    dark: [66, 54, 47],
    bright: [214, 209, 203],
    range: [20, 215],
    blackGap: 'south',
    input: `${source}/surface.tif`,
    width: 8192,
  });
  await writeSurfaces(surface, 80, [8192, 2048]);
  await writeNormals(elevation, 0.0006);
}

/** Lee un TIFF sin comprimir: enteros de 16 bits con signo (metros), tras una cabecera. `firstColumn` es la columna de la longitud 180°. */
async function readNewHorizonsElevation(width, height, header, firstColumn) {
  const NO_DATA = -32768;
  const raw = await readFile(`${source}/elevation.tif`);
  if (raw.length < header + width * height * 2) throw new Error('elevation.tif está incompleto');
  return averageElevation(width, height, firstColumn, (i) => {
    const metres = raw.readInt16LE(header + i * 2);
    return metres === NO_DATA ? NaN : metres;
  });
}

/** Acerca el mapa de color de Plutón a su tono natural y rellena el sur, que no se fotografió. */
async function naturalPluto() {
  const [width, height] = [8192, 4096];
  // El mapa en color (surface.jpg) pone los tonos y el mosaico en grises (mosaic.tif), más nítido,
  // el detalle fino. Los dos encajan sin mover nada.
  const COARSE = 12; // píxeles: lo más fino que esto sale del mosaico
  const read = (file, channels, blur) => {
    let image = sharp(`${source}/${file}`, { limitInputPixels: false }).resize(width, height, { fit: 'fill' });
    if (blur) image = image.blur(blur);
    if (channels === 1) image = image.toColourspace('b-w');
    return image.raw().toBuffer();
  };
  const data = await read('surface.jpg', 3);
  const soft = await read('surface.jpg', 3, COARSE);
  const mosaic = await read('mosaic.tif', 1);
  const softMosaic = await read('mosaic.tif', 1, COARSE);
  if (mosaic.length !== width * height || softMosaic.length !== mosaic.length) throw new Error('mosaic.tif no está en grises');

  // El mapa tiene el color realzado. Estos tonos se acercan a los de la foto en color natural de la
  // NASA ("True Colors of Pluto"), de las zonas oscuras a las claras. Valores ilustrativos.
  const DARK = [66, 49, 33];
  const BRIGHT = [232, 217, 198];
  const [BLACK, WHITE] = [30, 200]; // brillo de esas zonas en el mapa
  const OWN_COLOUR = 0.2; // parte de las diferencias de color del mapa que se conserva
  const MOSAIC_GAIN = 0.64; // iguala el contraste del mosaico al del mapa en color (medido)
  const map = Buffer.alloc(width * height * 3);
  const colourEmpty = (x, y) => {
    const i = (y * width + x) * 3;
    return Math.max(data[i], data[i + 1], data[i + 2]) < 14;
  };
  const mosaicEmpty = (x, y) => mosaic[y * width + x] < 4;

  // Fila de cada columna en la que acaban las fotos, suavizada para que el borde no tenga picos.
  const FIRST_ROW = height / 2 + 400; // las fotos llegan al menos hasta aquí
  const around = (list, x) => Array.from({ length: 241 }, (_, i) => list[(x + i - 120 + width) % width]);
  const findEdges = (isEmpty) => {
    const ends = Array.from({ length: width }, (_, x) => {
      let y = FIRST_ROW;
      while (y < height && !(isEmpty(x, y) && isEmpty(x, y + 6))) y++;
      return y;
    });
    const lowest = ends.map((_, x) => Math.min(...around(ends, x)));
    return lowest.map((_, x) => around(lowest, x).reduce((sum, y) => sum + y, 0) / 241);
  };
  const edges = findEdges(colourEmpty);
  const mosaicEdges = findEdges(mosaicEmpty);

  const FADE = 140; // filas en las que la foto se funde con el relleno
  const FILL = 0.62; // tono del relleno, entre el oscuro y el claro
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const known = Math.min(Math.max((edges[x] - y) / FADE, 0), 1);
      // Cerca del borde del mosaico (el desenfoque ya mezcla el negro) manda el mapa en color.
      const fine = Math.min(Math.max((mosaicEdges[x] - 3 * COARSE - y) / FADE, 0), 1);
      const own = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
      const light = 0.3 * soft[i] + 0.59 * soft[i + 1] + 0.11 * soft[i + 2];
      const detail = (mosaic[y * width + x] - softMosaic[y * width + x]) * MOSAIC_GAIN * fine + (own - light) * (1 - fine);
      const tone = Math.max((light + detail - BLACK) / (WHITE - BLACK), 0);
      // El original empieza en la longitud 0°; las texturas, en la 180°.
      const out = (y * width + ((x + width / 2) % width)) * 3;
      for (let c = 0; c < 3; c++) {
        const colour = (t) => DARK[c] + (BRIGHT[c] - DARK[c]) * t;
        const photo = colour(tone) + (soft[i + c] - light) * OWN_COLOUR;
        const value = photo * known + colour(FILL) * (1 - known);
        map[out + c] = Math.min(Math.max(Math.round(value), 0), 255);
      }
    }
  }
  return sharp(map, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

/**
 * Da color a un mapa en blanco y negro y rellena las zonas sin fotos, que están en negro junto a los
 * polos. `ownColour` es la parte del color del mapa que se conserva, y `gapTone`, el brillo del
 * relleno lejos de las fotos (si falta, el medio del mapa).
 */
async function tintMap({
  dark,
  bright,
  range: [black, white],
  ownColour = 0,
  gapTone,
  blackGap,
  input = `${source}/surface.jpg`,
  width = 4096,
}) {
  const height = width / 2;
  const grey = await sharp(input)
    .resize(width, height, { fit: 'fill' })
    .greyscale()
    .toColourspace('b-w')
    .raw()
    .toBuffer();

  const colours = await sharp(input).resize(width, height, { fit: 'fill' }).toColourspace('srgb').raw().toBuffer();

  // Las zonas sin fotos en negro están siempre a más de 45° de latitud. Con `blackGap`, son las que
  // empiezan en ese polo, lleguen hasta donde lleguen: así no se borran las sombras del terreno.
  const EMPTY = 14; // más oscuro que cualquier terreno
  const known = Buffer.alloc(width * height, 255);
  grey.forEach((value, i) => {
    const row = Math.floor(i / width);
    if (value < EMPTY && !blackGap && (row < height / 4 || row >= (3 * height) / 4)) known[i] = 0;
  });
  if (blackGap) {
    const pending = Array.from({ length: width }, (_, i) => (blackGap === 'north' ? i : width * (height - 1) + i));
    while (pending.length > 0) {
      const i = pending.pop();
      if (known[i] === 0 || grey[i] >= EMPTY) continue;
      known[i] = 0;
      const [row, column] = [Math.floor(i / width), i % width];
      pending.push(row * width + ((column + 1) % width), row * width + ((column + width - 1) % width));
      if (row > 0) pending.push(i - width);
      if (row < height - 1) pending.push(i + width);
    }
  }
  // El mapa continúa por los lados, así que se amplía antes de difuminarlo. Se difumina en pequeño,
  // que da lo mismo y es mucho más rápido.
  const reduced = { width: 1024, height: 512 };
  const MARGIN = 64;
  const blur = async (pixels, sigma) => {
    const small = await sharp(pixels, { raw: { width, height, channels: 1 } })
      .resize(reduced.width, reduced.height, { fit: 'fill', kernel: 'linear' })
      .toColourspace('b-w')
      .raw()
      .toBuffer();
    const extended = await sharp(small, { raw: { ...reduced, channels: 1 } })
      .extend({ left: MARGIN, right: MARGIN, extendWith: 'repeat' })
      .toColourspace('b-w')
      .raw()
      .toBuffer({ resolveWithObject: true });
    const soft = await sharp(extended.data, { raw: extended.info }).blur(sigma).toColourspace('b-w').raw().toBuffer();
    const scale = width / reduced.width;
    const enlarged = await sharp(soft, { raw: extended.info })
      .resize(extended.info.width * scale, height, { fit: 'fill', kernel: 'cubic' })
      .toColourspace('b-w')
      .raw()
      .toBuffer({ resolveWithObject: true });
    return sharp(enlarged.data, { raw: enlarged.info })
      .extract({ left: MARGIN * scale, top: 0, width, height })
      .toColourspace('b-w')
      .raw()
      .toBuffer();
  };
  const [edge, nearby, nearbyKnown] = await Promise.all([
    blur(known, 5),
    blur(grey.map((value, i) => (known[i] ? value : 0)), 17.5),
    blur(known, 17.5),
  ]);
  const average = gapTone ?? grey.reduce((sum, value, i) => sum + (known[i] ? value : 0), 0) / known.filter(Boolean).length;
  const map = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      // La foto se funde poco a poco con el relleno, que toma el tono del terreno vecino.
      const photo = known[i] ? Math.min(Math.max((edge[i] / 255 - 0.55) / 0.4, 0), 1) : 0;
      const share = nearbyKnown[i] / 255;
      const fill = (nearby[i] + average * 0.1) / (share + 0.1);
      const value = grey[i] * photo + fill * (1 - photo);
      const tone = Math.max((value - black) / (white - black), -0.3);
      for (let c = 0; c < 3; c++) {
        const own = (colours[i * 3 + c] - grey[i]) * ownColour * photo;
        const colour = dark[c] + (bright[c] - dark[c]) * tone + own;
        map[i * 3 + c] = Math.min(Math.max(Math.round(colour), 0), 255);
      }
    }
  }
  return sharp(map, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

async function prepareMars() {
  // MOLA: enteros de 16 bits (metros), primero el byte alto, desde la longitud 0° hacia el este.
  const width = 5760;
  const height = 2880;
  const raw = await readFile(`${source}/elevation.img`);
  if (raw.length !== width * height * 2) throw new Error('elevation.img está incompleto');

  const elevation = averageElevation(width, height, width / 2, (i) => raw.readInt16BE(i * 2));
  const surface = await sharp(await joinQuarters(), { raw: QUARTERS }).png({ compressionLevel: 1 }).toBuffer();
  await Promise.all([writeSurfaces(surface, 80, [8192, 2048]), writeNormals(elevation, 0.0011)]);
}

async function prepareSaturnClouds() {
  // Filas (de 900) con datos fiables: los anillos tapan el ecuador y los polos no se ven bien.
  const { clouds, raw } = await readHubbleMap({ top: 75, bottom: 855, gap: [420, 472], seamWidth: 60 });
  // El mapa tiene el contraste realzado: se acerca al tono amarillento natural. Valores ilustrativos.
  const SATURATION = 0.45;
  const TINT = [1.1, 0.98, 0.74];
  const muted = await sharp(clouds, { raw }).modulate({ saturation: SATURATION }).png().toBuffer();
  const image = await sharp(muted).linear(TINT, [0, 0, 0]).png().toBuffer();
  await writeSurfaces(image, 85, [2048]);
}

async function prepareUranusClouds() {
  // Filas (de 361) con datos fiables: el hemisferio sur no se ve y se rellena con el tono del ecuador.
  const { clouds, raw } = await readHubbleMap({ top: 0, bottom: 185, seamWidth: 30 });
  // El mapa tiene el contraste muy realzado. Se usan tonos cercanos a los que reconstruyen
  // Irwin et al. (2024), figuras 6 y 8, entre el ecuador y la bruma clara del polo.
  const EQUATOR = { red: 144, colour: [178, 226, 228] };
  const POLE = { red: 250, colour: [203, 224, 222] };
  for (let i = 0; i < clouds.length; i += 3) {
    const haze = (clouds[i] - EQUATOR.red) / (POLE.red - EQUATOR.red);
    for (let c = 0; c < 3; c++) {
      clouds[i + c] = Math.round(EQUATOR.colour[c] + (POLE.colour[c] - EQUATOR.colour[c]) * haze);
    }
  }
  await writeSurfaces(await sharp(clouds, { raw }).png().toBuffer(), 90, [2048]);
}

async function prepareNeptuneClouds() {
  // Filas (de 361) con datos fiables: el norte no se ve y se rellena con el tono de la última fila buena.
  const { clouds, raw } = await readHubbleMap({ top: 108, bottom: 360, seamWidth: 90, fade: 18 });
  // El mapa tiene el contraste muy realzado. Se usa un azul entre los que reconstruyen Irwin et al. (2024)
  // para las fotos de la Voyager 2 y del Hubble. Contraste y nubes blancas: valores ilustrativos.
  const BLUE = [150, 207, 243];
  const WHITE = 250;
  const GREEN = 200; // valor medio del canal verde
  const CONTRAST = 0.7;
  const CLOUD = { from: 18, to: 90 }; // nubes altas: cuánto supera el canal rojo la media de su fila
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  for (let y = 0; y < raw.height; y++) {
    const row = clouds.subarray(y * raw.width * 3, (y + 1) * raw.width * 3);
    // Cerca del borde norte, las uniones entre fotos dejan restos oscuros: se limitan.
    const darkest = y < 126 ? 0.95 : 0.82;
    let redMean = 0;
    for (let i = 0; i < row.length; i += 3) redMean += row[i] / raw.width;
    for (let i = 0; i < row.length; i += 3) {
      const shade = 1 + (clamp(row[i + 1] / GREEN, darkest, 1.08) - 1) * CONTRAST;
      const cloud = clamp((row[i] - redMean - CLOUD.from) / (CLOUD.to - CLOUD.from), 0, 1);
      BLUE.forEach((value, c) => {
        const tone = value * shade;
        row[i + c] = Math.min(Math.round(tone + (WHITE - tone) * cloud), 255);
      });
    }
  }
  await writeSurfaces(await sharp(clouds, { raw }).png().toBuffer(), 90, [2048]);
}

/**
 * Lee un mapa a color del programa OPAL del telescopio Hubble e iguala los tonos entre sus fotos.
 * Rellena con los tonos vecinos lo que queda fuera de las filas `top` y `bottom` o dentro de `gap`.
 * `seamWidth` es el ancho, en columnas, de las diferencias que se igualan. `fade` es el número de filas
 * en las que el detalle aparece poco a poco desde `top`.
 */
async function readHubbleMap({ top, bottom, gap = [bottom, bottom], seamWidth, fade = 0 }) {
  const { data, info } = await sharp(`${source}/surface.tif`).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const [gapTop, gapBottom] = gap;
  const clouds = Buffer.alloc(width * height * 3);
  for (let c = 0; c < 3; c++) {
    const rows = [];
    for (let y = 0; y < height; y++) {
      const row = Array.from({ length: width }, (_, x) => data[(y * width + x) * channels + c]);
      const mean = row.reduce((sum, value) => sum + value, 0) / width;
      const detail = (x) => {
        let sum = 0;
        for (let i = -seamWidth; i <= seamWidth; i++) sum += row[(x + i + width) % width];
        return row[x] - sum / (2 * seamWidth + 1);
      };
      rows.push({ mean, detail: row.map((_, x) => detail(x)) });
    }
    for (let y = 0; y < height; y++) {
      const inGap = y > gapTop && y < gapBottom;
      const known = y >= top && y <= bottom && !inGap;
      const mix = (y - gapTop) / (gapBottom - gapTop);
      const mean = inGap
        ? rows[gapTop].mean * (1 - mix) + rows[gapBottom].mean * mix
        : rows[Math.min(Math.max(y, top), bottom)].mean;
      const strength = known ? Math.min((y - top + 1) / (fade + 1), 1) : 0;
      for (let x = 0; x < width; x++) {
        const value = mean + rows[y].detail[x] * strength;
        clouds[(y * width + x) * 3 + c] = Math.min(Math.max(Math.round(value), 0), 255);
      }
    }
  }
  return { clouds, raw: { width, height, channels: 3 } };
}

/** Dibuja los anillos en su sitio a partir de sus medidas, sin foto. */
async function prepareUranusRings() {
  // Los mismos valores que en src/scene/looks.ts.
  const [INNER, OUTER] = [41000, 52000]; // km
  // Radio (km) y profundidad óptica. Fuente: NASA NSSDCA, Uranus Rings Fact Sheet.
  const RINGS = [
    [41837, 0.3], // 6
    [42234, 0.5], // 5
    [42571, 0.3], // 4
    [44718, 0.4], // alfa
    [45661, 0.3], // beta
    [47176, 0.4], // eta
    [47627, 0.3], // gamma
    [48300, 0.5], // delta
    [50024, 0.1], // lambda
    [51149, 1.4], // épsilon: de 0,5 a 2,3
  ];
  // Miden de 1 a 96 km de ancho y reflejan un 2 % de la luz: así no se verían. Valores ilustrativos.
  const widthOf = (radius) => (radius === 51149 ? 420 : 170);
  const GREY = [150, 152, 158];

  await drawRings(INNER, OUTER, GREY, (distance) => {
    const ring = RINGS.find(([radius]) => Math.abs(distance - radius) <= widthOf(radius) / 2);
    // Los anillos se miran casi de canto: la luz atraviesa unas cuatro veces más material.
    return ring ? 1 - Math.exp(-ring[1] * 4) : 0;
  });
}

/** Dibuja los anillos en su sitio a partir de sus medidas, sin foto. */
async function prepareNeptuneRings() {
  // Los mismos valores que en src/scene/looks.ts.
  const [INNER, OUTER] = [40000, 64000]; // km
  // Bordes (km) y opacidad. Radios y anchos: NASA NSSDCA, Neptunian Rings Fact Sheet.
  // LeVerrier, Arago y Adams miden 100 km o menos: se ensanchan. Son tan tenues que no se verían:
  // las opacidades son ilustrativas y solo respetan qué anillos son más densos.
  const RINGS = [
    [62763, 63103, 0.5], // Adams
    [57080, 57320, 0.2], // Arago
    [53060, 53340, 0.4], // LeVerrier
    [53340, 57080, 0.07], // Lassell
    [40900, 42900, 0.07], // Galle
  ];
  const GREY = [150, 146, 142];

  await drawRings(INNER, OUTER, GREY, (distance) => {
    const ring = RINGS.find(([inner, outer]) => distance >= inner && distance <= outer);
    return ring ? ring[2] : 0;
  });
}

/** Dibuja una tira de anillos de un solo color. `opacityAt` da la opacidad a cada distancia (km). */
async function drawRings(inner, outer, colour, opacityAt) {
  const height = 4;
  const strip = Buffer.alloc(WIDTH * height * 4);
  for (let x = 0; x < WIDTH; x++) {
    const opacity = opacityAt(inner + ((x + 0.5) / WIDTH) * (outer - inner));
    for (let y = 0; y < height; y++) {
      strip.set([...colour, Math.round(opacity * 255)], (y * WIDTH + x) * 4);
    }
  }
  await writeRings(strip, height);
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
  await writeRings(rings, height);
}

function writeRings(strip, height) {
  return sharp(strip, { raw: { width: WIDTH, height, channels: 4 } })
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

/**
 * El mapa y la forma de Deimos. El mapa original empieza en el meridiano 0: se intercambian sus
 * mitades para que quede en el centro, como en los demás.
 */
async function prepareDeimos() {
  const input = await swapHalves('surface.png');
  const tones = { dark: [70, 60, 52], bright: [190, 172, 154], range: [80, 220] };
  await writeSurfaces(await tintMap({ ...tones, input }), 85);

  // El modelo da un punto cada 5° de latitud y de longitud.
  await writeShape(5);
}

/** Fobos: mosaico y modelo de su forma, que tiene un millón y medio de puntos. */
async function preparePhobos() {
  await prepareMosaic({ dark: [58, 50, 44], bright: [168, 152, 138], range: [70, 220] });
  await writeShape(3);
}

/** Guarda la forma de un modelo (`shape.obj`): la distancia media al centro cada `step` grados. */
async function writeShape(step) {
  const [columns, rows] = [360 / step, 180 / step + 1];
  const sums = new Float64Array(columns * rows);
  const counts = new Uint32Array(columns * rows);
  for await (const line of createInterface({ input: createReadStream(`${source}/shape.obj`) })) {
    const [kind, ...numbers] = line.trim().split(/\s+/);
    if (kind !== 'v') continue;
    const [x, y, z] = numbers.map(Number);
    const radius = Math.hypot(x, y, z);
    const row = Math.round((90 - (Math.asin(z / radius) * 180) / Math.PI) / step);
    const column = Math.round((Math.atan2(y, x) * 180) / Math.PI / step + columns) % columns;
    // Un polo es un solo punto: vale para todas las longitudes.
    const i = row * columns + (row === 0 || row === rows - 1 ? 0 : column);
    sums[i] += radius;
    counts[i]++;
  }
  const radii = Array.from(sums, (_, i) => {
    const row = Math.floor(i / columns);
    const from = row === 0 || row === rows - 1 ? row * columns : i;
    return sums[from] / counts[from];
  });
  if (radii.some(Number.isNaN)) throw new Error('Al modelo le faltan puntos');
  // En radios de la esfera del mismo volumen, para que el tamaño medio sea el de los demás astros.
  let [cubes, weights] = [0, 0];
  radii.forEach((radius, i) => {
    const weight = Math.sin((Math.floor(i / columns) * step * Math.PI) / 180);
    cubes += radius ** 3 * weight;
    weights += weight;
  });
  const mean = Math.cbrt(cubes / weights);
  console.log(`Radio medio del modelo: ${mean.toFixed(2)} km`);
  const shape = { columns, rows, radii: radii.map((radius) => Number((radius / mean).toFixed(4))) };
  await writeFile(`${output}shape.json`, `${JSON.stringify(shape)}\n`);
}

/** Pone en el centro el meridiano 0 de un mapa que empieza en él. Con `width`, antes lo reduce. */
async function swapHalves(file, width) {
  const original = sharp(typeof file === 'string' ? `${source}/${file}` : file);
  const reduced = width ? original.resize(width, width / 2, { fit: 'fill' }) : original;
  const { data, info } = await reduced.toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const stride = info.width * info.channels;
  const half = Math.floor(info.width / 2) * info.channels;
  for (let row = 0; row < data.length; row += stride) {
    const first = Buffer.from(data.subarray(row, row + half));
    data.copyWithin(row, row + half, row + stride);
    first.copy(data, row + stride - half);
  }
  return sharp(data, { raw: info }).png({ compressionLevel: 1 }).toBuffer();
}

/** El mosaico de Encélado empieza en el meridiano 0 y guarda el brillo en decimales, sin una escala fija. */
async function prepareEnceladus() {
  const [LOWEST, HIGHEST] = [6400, 14250]; // el 99,8 % de los píxeles están entre estos valores
  const { data, info } = await sharp(`${source}/surface.tif`)
    .extractChannel(0)
    .raw({ depth: 'float' })
    .toBuffer({ resolveWithObject: true });
  const values = new Float32Array(data.buffer, data.byteOffset, data.length / 4);
  // Donde no hay dato, un número negativo enorme que se queda en 0.
  const grey = new Uint8ClampedArray(values.length);
  for (let i = 0; i < grey.length; i++) grey[i] = ((values[i] - LOWEST) / (HIGHEST - LOWEST)) * 255;
  const { width, height } = info;
  const image = await sharp(grey, { raw: { width, height, channels: 1 } }).png().toBuffer();
  await prepareMosaic({
    dark: [146, 154, 160],
    bright: [250, 252, 253],
    range: [80, 184],
    input: await swapHalves(image, 8192),
  });
}

/** Mosaicos en blanco y negro completos: una versión grande, para la calidad alta, y otra de 2048. */
async function prepareMosaic({ width = 8192, startsAtZero = false, ...tones }) {
  // Unos empiezan en el meridiano 180 y otros, en el 0.
  const input = startsAtZero ? await swapHalves('surface.tif', width) : `${source}/surface.tif`;
  await writeSurfaces(await tintMap({ input, width, ...tones }), 82, [width, 2048]);
}

/** Mapas de JPL, de 1440 píxeles, con el norte sin fotos en negro. */
async function prepareJplMoon(tones) {
  const input = `${source}/surface.tif`;
  await writeSurfaces(await tintMap({ ...tones, blackGap: 'north', input }), 85, [1440, 1024]);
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
