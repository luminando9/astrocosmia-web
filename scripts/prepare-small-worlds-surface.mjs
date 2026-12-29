// Prepara el relieve y las fotos de Fobos, Deimos, Mimas, Tetis, Dione, Rea, Jápeto, Miranda, Ariel, Umbriel, Titania,
// Oberón, Tritón, Plutón y Caronte con lo que baja scripts/download-small-worlds.mjs. Uso: node scripts/prepare-small-worlds-surface.mjs [astro...]
//
// - Fobos y Deimos: la forma está medida; lo menor que un punto del modelo es inventado.
// - Mimas, Tetis, Dione, Rea, Jápeto, Miranda, Tritón, Plutón y Caronte: calculado aquí con las sombras de una foto
//   (ver scripts/photo-relief.mjs). En Mimas y Caronte, un relieve medido manda en lo grande.
// - Ariel, Umbriel, Titania y Oberón: relieve inventado; la foto solo da el tono general.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { clamp, frame, hills, onGround, prepareMoon, RADIAN, ridges, small, smooth, sunAt, wave, within } from './moon-surface.mjs';
import { createGrid, noise } from './place-files.mjs';
import { reliefFromPhoto } from './photo-relief.mjs';
import { readShape, sampled, standOn } from './shape-model.mjs';
import { placePhoto, readCassini, readLorri, readVoyager } from './spacecraft-photo.mjs';

/** Radianes por píxel de las cámaras de Cassini y Voyager 2, de las etiquetas de sus fotos. */
const CASSINI = 5.9907e-6;
const VOYAGER = 4.493e-4 * RADIAN;

/** Cráteres inventados: uno, o ninguno, por celda de `size` metros. */
const crater = (x, z, size, share, seed) => {
  let sum = 0;
  const [i, j] = [Math.floor(x / size), Math.floor(z / size)];
  for (let a = i - 1; a <= i + 1; a++) {
    for (let b = j - 1; b <= j + 1; b++) {
      if (noise(a, b, seed) > share) continue;
      const radius = size * (0.14 + 0.3 * noise(a, b, seed + 1) ** 2);
      const away = Math.hypot(x - (a + 0.2 + 0.6 * noise(a, b, seed + 2)) * size, z - (b + 0.2 + 0.6 * noise(a, b, seed + 3)) * size) / radius;
      if (away > 1.9) continue;
      // Más o menos gastado: hondo y con borde, o casi borrado.
      const fresh = radius * (0.08 + 0.22 * noise(a, b, seed + 4));
      sum += fresh * (away < 1 ? 1.25 * away * away - 1 : 0.25 * ((1.9 - away) / 0.9) ** 2);
    }
  }
  return sum;
};
const craters = (x, z, sizes, share, seed) => sizes.reduce((sum, size, k) => sum + crater(x, z, size, share, seed + 10 * k), 0);

/** Brillo de una foto entre 0 y 1, y `plain(x, z)` donde no llega. */
function photoTone(ground, half, plain, [low, high] = [0.005, 0.995]) {
  const seen = [];
  for (let z = -half; z < half; z += half / 60) for (let x = -half; x < half; x += half / 60) if (ground.shareAt(x, z) === 1) seen.push(ground.toneAt(x, z));
  seen.sort((a, b) => a - b);
  const [from, to] = [low, high].map((share) => seen[Math.floor(share * (seen.length - 1))]);
  const middle = clamp((seen[seen.length >> 1] - from) / (to - from));
  return (x, z) => {
    const share = ground.shareAt(x, z);
    return (share > 0 ? share * clamp((ground.toneAt(x, z) - from) / (to - from)) : 0) + (1 - share) * (middle + plain(x, z));
  };
}

/** Relieve de una foto en dos pasadas: una basta y amplia y otra fina y cercana. Fuera, `outside`. */
function shadedRelief({ shot, centre, soft = 10, broad, fine, outside, measuredAt }) {
  const ground = onGround(shot, frame(centre, shot.radius), soft);
  const sun = sunAt(centre, shot.subsolar);
  const toneAt = (x, z) => (ground.shareAt(x, z) > 0.2 ? ground.toneAt(x, z) : NaN);
  const half = ({ points, spacing }) => ((points - 1) / 2 - 2) * spacing;
  const shaded = reliefFromPhoto({ toneAt, sun, ...(measuredAt && { measuredAt }), ...broad });
  // Donde no llega la foto, lo medido o lo inventado.
  const beyond = measuredAt ?? outside;
  const covered = (x, z) => {
    const share = ground.shareAt(x, z);
    return (share > 0 ? share * shaded(x, z) : 0) + (share < 1 ? (1 - share) * beyond(x, z) : 0);
  };
  const wide = within(covered, half(broad), beyond, half(broad) / 4);
  const close = within(reliefFromPhoto({ toneAt, sun, measuredAt: wide, ...fine }), half(fine), wide, half(fine) / 5);
  return { ground, relief: close };
}

/** Un lugar visto en una sola foto. `added`: formas inventadas que se suman a las calculadas. */
const fromPhoto = ({ shoot, centre, shift = [0, 0], sizes, share = 0.5, rough = 0.8, broad, fine, outside, measured, plain, range, stones = [0.4, 0.98], soft, added = () => 0 }) =>
  async (source) => {
    const shot = await shoot(source);
    // En la foto, el sitio está movido `shift` metros respecto a los mapas.
    const onPhoto = { ...frame(centre, shot.radius)(-shift[0], -shift[1]) };
    const measuredAt = measured && (await measured(source, centre, shot.radius));
    const { ground, relief } = shadedRelief({ shot, centre: onPhoto, broad, fine, outside, soft, ...(measuredAt && { measuredAt }) });
    const far = (x, z) => relief(x, z) + added(x, z) + craters(x, z, sizes, share, 1000);
    return {
      shot, centre, far, height: (x, z) => far(x, z) + small(x, z, rough),
      tone: photoTone(ground, 4000, plain ?? ((x, z) => 0.16 * wave(x, z, 420, 1101)), range), stones,
    };
  };

const cassini = (body, opus, name, radius, target, north) => async (folder) =>
  placePhoto({ folder, body, opus, photo: await readCassini(folder, name), radius, target, north, middle: [511.5, 511.5], pixelAngle: CASSINI });
const voyager = (body, opus, name, radius, place) => async (folder) =>
  placePhoto({ folder, body, opus, photo: await readVoyager(folder, name), radius, pixelAngle: VOYAGER, ...place });

/** Terreno con cráteres para lo que ninguna foto enseña. */
const cratered = (height, size, seed) => (x, z) => hills(x, z, height, size * 2.2, seed) + craters(x, z, [size * 2, size, size / 2.3], 0.6, seed + 20);

/** Lunas de Urano fotografiadas de lejos: relieve inventado y el tono general de la foto. */
const invented = ({ shoot, centre, relief, tone, rough = 0.9, sizes = [190, 80, 34, 14], share = 0.5, stones = [0.4, 0.98] }) => async (source) => {
  const shot = await shoot(source);
  const ground = onGround(shot, frame(centre, shot.radius), 4);
  const general = photoTone(ground, 40000, () => 0);
  const far = (x, z) => relief(x, z) + craters(x, z, sizes, share, 2000);
  const drawn = (x, z) => 0.35 * general(x, z) + 0.65 * tone(x, z) + 0.12 * wave(x, z, 160, 2101) + 0.1 * wave(x, z, 45, 2102);
  return { shot, centre, far, height: (x, z) => far(x, z) + small(x, z, rough), tone: drawn, stones };
};
/** Distancia a una línea que pasa a `offset` metros del centro, algo ondulada. `turn`: grados desde el este. */
const fromLine = (x, z, turn, offset, bend) => x * Math.sin(turn * RADIAN) + z * Math.cos(turn * RADIAN) - offset + bend * wave(x, z, 2600, 2201) + 0.3 * bend * wave(x, z, 700, 2202);

/** Relieve de Caronte del USGS, alrededor del centro. */
async function charonRelief(source, centre) {
  const [{ width, first, rows, pixel, tie }, data] = await Promise.all([readFile(`${source}rows.json`, 'utf8').then(JSON.parse), readFile(`${source}rows.bin`)]);
  const map = createGrid(Int16Array.from({ length: width * rows }, (_, i) => data.readInt16LE(i * 2)), width);
  const geographic = frame(centre, 606000);
  return (x, z) => {
    const { latitude, longitude } = geographic(x, z);
    const east = (((longitude + 540) % 360) - 180) * 606000 * RADIAN;
    return map.cubic((east - tie[3]) / pixel - 0.5, (tie[4] - latitude * 606000 * RADIAN) / pixel - 0.5 - first);
  };
}

/** Relieve de Mimas del modelo de su forma: lo que se aparta de un plano inclinado. */
async function mimasRelief(source, centre, radius) {
  const radiusAt = await readShape(`${source}mimas_ver512q.tab.obj`, 0.25);
  const geographic = frame(centre, radius);
  const at = (x, z) => {
    const { latitude, longitude } = geographic(x, z);
    return radiusAt(latitude, longitude);
  };
  const [middle, east, south] = [at(0, 0), (at(20000, 0) - at(-20000, 0)) / 40000, (at(0, 20000) - at(0, -20000)) / 40000];
  return (x, z) => at(x, z) - middle - east * x - south * z;
}

/** Fobos o Deimos: forma medida, detalle inventado y el tono de un mapa. */
async function onShape({ shape, degrees, site, around, half, coarse, map, turn = { latitude: 0, longitude: 0 }, sizes, share, rough, range, subsolar, radius, stones, bumps = () => 0 }) {
  const ground = standOn(await readShape(shape, degrees), site, around);
  const wide = sampled((x, z) => ground.heightAt(x, z), half, coarse);
  const near = sampled((x, z) => ground.heightAt(x, z, wide(x, z)), 1100, 12);
  const { data, info } = await sharp(map, { limitInputPixels: false }).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const photo = createGrid(data, info.width);
  const tone = (x, z) => {
    const y = Math.max(Math.abs(x), Math.abs(z)) < 1050 ? near(x, z) : wide(x, z);
    if (Number.isNaN(y)) return 0.4;
    const { latitude, longitude } = ground.toBody(x, y, z);
    const column = ((((longitude + turn.longitude + 540) % 360)) / 360) * info.width - 0.5;
    const row = ((90 - latitude - turn.latitude) / 180) * info.height - 0.5;
    return clamp((photo.linear(clamp(column, 0, info.width - 1.001), clamp(row, 0, info.height - 1.001)) - range[0]) / (range[1] - range[0]));
  };
  const made = (x, z) => craters(x, z, sizes, share, 3000) + bumps(x, z);
  // La curvatura ya está en la forma: se suma aquí lo que la página resta a lo lejano.
  const far = (x, z) => (Math.max(Math.abs(x), Math.abs(z)) < 1050 ? near(x, z) : wide(x, z)) + made(x, z) + (x * x + z * z) / (2 * radius);
  return {
    subsolar, up: ground.up, centre: site, far, tone, stones,
    height: (x, z) => near(x, z) + made(x, z) + small(x, z, rough),
  };
}

const WORLDS = {
  phobos: {
    folder: 'phobos-ground', planet: 'mars', reach: 92,
    prepare: (source) => onShape({
      shape: `${source}phobos_ver512q.tab.obj`, degrees: 0.2, site: { latitude: 3, longitude: 287.5 }, around: 900, half: 11900, coarse: 46,
      // El mapa y el modelo no coinciden del todo: se ha movido el mapa para que caigan juntos los cráteres del borde.
      map: `${source}Phobos_Viking_Mosaic_40ppd_DLRcontrol.tif`, turn: { latitude: -2, longitude: -2.3 }, range: [70, 200],
      sizes: [46, 20, 9], share: 0.5, rough: 0.55, subsolar: { latitude: 0, longitude: 240 }, radius: 11080, stones: [0.35, 0.97],
    }),
  },
  deimos: {
    folder: 'deimos-ground', planet: 'mars', reach: 60,
    prepare: (source) => onShape({
      shape: `${source}DEIMOS_K005_THO_V02.OBJ`, degrees: 5, site: { latitude: 8, longitude: 318 }, around: 700, half: 7700, coarse: 40,
      map: new URL('../src/assets/deimos/surface-4096.webp', import.meta.url).pathname, range: [60, 215],
      sizes: [340, 110, 34, 12], share: 0.26, rough: 0.35, subsolar: { latitude: 0, longitude: 262 }, radius: 6200, stones: [0.55, 0.995],
      bumps: (x, z) => hills(x, z, 26, 520, 3101),
    }),
  },
  mimas: {
    folder: 'mimas-ground', planet: 'saturn',
    prepare: fromPhoto({
      // Orientación hallada con los límites de latitud, longitud y luz de OPUS; `shift`, comparando la foto con el modelo.
      shoot: cassini('mimas', 'co-iss-n1644777693', 'N1644777693_1_CALIB', 187660, { latitude: -21.354, longitude: 276.962 }, 75.098),
      centre: { latitude: -21.471, longitude: 278.845 }, shift: [-5400, 2200], measured: mimasRelief,
      broad: { points: 401, spacing: 100, reach: 1500 }, fine: { points: 401, spacing: 30, reach: 1500 },
      sizes: [170, 75, 32, 13], outside: cratered(700, 4200, 1201),
    }),
  },
  tethys: {
    folder: 'tethys-ground', planet: 'saturn',
    prepare: fromPhoto({
      shoot: cassini('tethys', 'co-iss-n1825947970', 'N1825947970_1_CALIB', 528330, { latitude: 48.235, longitude: 324.946 }, 69.189),
      centre: { latitude: 49.473, longitude: 327.062 },
      broad: { points: 401, spacing: 90, reach: 5000 }, fine: { points: 401, spacing: 20, reach: 1500 },
      sizes: [120, 55, 24, 10], outside: cratered(600, 3600, 1301),
    }),
  },
  dione: {
    folder: 'dione-ground',
    prepare: fromPhoto({
      shoot: cassini('dione', 'co-iss-n1507745522', 'N1507745522_2_CALIB', 562717, { latitude: -10.622, longitude: 121.067 }, 166.671),
      centre: { latitude: -10.447, longitude: 120.361 },
      broad: { points: 401, spacing: 70, reach: 2600, steepest: 30 }, fine: { points: 401, spacing: 18, reach: 900, steepest: 30 },
      sizes: [90, 42, 19, 8], outside: cratered(500, 3000, 1401), range: [0.005, 0.985],
    }),
  },
  rhea: {
    folder: 'rhea-ground', planet: 'saturn',
    prepare: fromPhoto({
      shoot: cassini('rhea', 'co-iss-n1567129584', 'N1567129584_1_CALIB', 762786, { latitude: 4.324, longitude: 304.047 }, 266.24),
      centre: { latitude: 3.574, longitude: 303.238 },
      broad: { points: 401, spacing: 90, reach: 3500 }, fine: { points: 401, spacing: 20, reach: 1200 },
      sizes: [110, 50, 22, 9], outside: cratered(600, 3600, 1501),
    }),
  },
  iapetus: {
    folder: 'iapetus-ground',
    prepare: fromPhoto({
      shoot: cassini('iapetus', 'co-iss-n1568127025', 'N1568127025_2_CALIB', 735018, { latitude: 0.333, longitude: 192.165 }, 194.118),
      centre: { latitude: 0.312, longitude: 192.222 },
      broad: { points: 361, spacing: 36, reach: 3500 }, fine: { points: 501, spacing: 8, reach: 500 },
      sizes: [44, 20, 9], share: 0.4, rough: 0.6, outside: cratered(900, 5200, 1601),
    }),
  },
  miranda: {
    folder: 'miranda-ground', planet: 'uranus',
    prepare: fromPhoto({
      // El giro y el centro se hallaron comparándola con la foto C2684620, en la que se ve el borde del astro.
      shoot: voyager('miranda', 'vg-iss-2-u-c2684629', 'C2684629', 235800, { north: 7, middle: [216.5, 502.9] }),
      centre: { latitude: -42.4, longitude: 322.8 },
      broad: { points: 401, spacing: 140, reach: 6000 }, fine: { points: 301, spacing: 60, reach: 4000 },
      sizes: [420, 190, 80, 34, 14], rough: 1, outside: cratered(1100, 5200, 1701),
    }),
  },
  ariel: {
    folder: 'ariel-ground', planet: 'uranus',
    prepare: invented({
      shoot: voyager('ariel', 'vg-iss-2-u-c2684539', 'C2684539', 578900, { north: 348.1, middle: [272.7, 194.4] }),
      centre: { latitude: -27.6, longitude: 347.5 },
      // Un valle ancho de fondo liso, entre dos paredes.
      relief: (x, z) => {
        const away = Math.abs(fromLine(x, z, 28, 700, 900));
        const wall = smooth((away - 2300) / 2700);
        return 1500 * wall + (0.3 + 0.7 * wall) * hills(x, z, 60, 900, 2301) + 5 * wave(x, z, 300, 2304) + wall * crater(x, z, 3400, 0.6, 2310);
      },
      tone: (x, z) => 0.42 + 0.35 * smooth((Math.abs(fromLine(x, z, 28, 700, 900)) - 2300) / 1500), share: 0.3,
    }),
  },
  umbriel: {
    folder: 'umbriel-ground', planet: 'uranus',
    prepare: invented({
      shoot: voyager('umbriel', 'vg-iss-2-u-c2684004', 'C2684004', 584700, { north: 358.6, middle: [453.6, 621.4] }),
      centre: { latitude: -7.9, longitude: 273.6 },
      relief: (x, z) => cratered(260, 2100, 2401)(x, z) + 700 * smooth((-fromLine(x, z, -8, -9000, 2400)) / 9000)
        + 60 * smooth(-fromLine(x, z, -8, -110, 160) / 380),
      // Suelo oscuro y, hacia el norte, el borde irregular del material claro.
      tone: (x, z) => 0.14 + 1.1 * smooth((-fromLine(x, z, -8, -130, 160) + 130 * wave(x, z, 120, 2410) + 60 * wave(x, z, 34, 2411)) / 130), rough: 1,
    }),
  },
  titania: {
    folder: 'titania-ground', planet: 'uranus',
    prepare: invented({
      shoot: voyager('titania', 'vg-iss-2-u-c2684315', 'C2684315', 788900, { north: 4.5, middle: [498.8, 517.6] }),
      centre: { latitude: -33.3, longitude: 335 },
      // Una falla: el terreno del norte queda más alto, y su pared mira al Sol. Al pie, un escalón menor.
      relief: (x, z) => {
        const away = fromLine(x, z, 205, 1500, 700);
        return 1300 * smooth(away / 2200) + 130 * smooth((away + 1100) / 380) + cratered(150, 1500, 2501)(x, z) * (0.35 + 0.65 * smooth(Math.abs(away) / 2500));
      },
      tone: (x, z) => 0.4 + 0.3 * smooth(1 - Math.abs(fromLine(x, z, 205, 1500, 700) - 1000) / 1100),
    }),
  },
  oberon: {
    folder: 'oberon-ground', planet: 'uranus',
    prepare: invented({
      shoot: voyager('oberon', 'vg-iss-2-u-c2683629', 'C2683629', 761400, { north: 20, middle: [313.4, 414.7] }),
      centre: { latitude: -46.1, longitude: 44.4 },
      // El fondo oscuro de Hamlet, con montes que asoman.
      relief: (x, z) => {
        const peak = (px, pz, wide, height) => {
          const away = Math.hypot(x - px, z - pz) / wide + 0.55 * wave(x, z, wide / 1.6, 2601) + 0.25 * wave(x, z, wide / 5, 2602);
          return height * smooth(1 - away) * (1 + 0.5 * wave(x, z, wide / 3, 2603));
        };
        return hills(x, z, 34, 1400, 2604) + peak(-3200, -3600, 2900, 1500) + peak(900, -5600, 2200, 950) + peak(5200, -1800, 1900, 700) + peak(-6400, 900, 2300, 800);
      },
      tone: (x, z) => 0.24 + 0.5 * smooth((0.55 - Math.hypot(x + 3200, z + 3600) / 2900) * 2) + 0.3 * smooth(wave(x, z, 700, 2610) * 3 - 0.6),
    }),
  },
  triton: {
    folder: 'triton-ground', planet: 'neptune',
    prepare: fromPhoto({
      // Orientación aproximada: con los límites de OPUS quedan de margen uno o dos grados.
      shoot: voyager('triton', 'vg-iss-2-n-c1139623', 'C1139623', 1352600, { target: { latitude: 13.67, longitude: 1 }, north: 342.68, middle: [499.5, 499.5] }),
      centre: { latitude: 12.85, longitude: 0.98 },
      broad: { points: 361, spacing: 200, reach: 6000 }, fine: { points: 301, spacing: 80, reach: 4000 },
      sizes: [60], share: 0.06, rough: 1.1,
      // Inventado: a esta escala la foto no enseña nada y el suelo quedaría liso.
      added: (x, z) => hills(x, z, 170, 2600, 1811) + hills(x, z, 34, 420, 1815),
      outside: (x, z) => ridges(x, z, 260, 9000, 1801) + hills(x, z, 260, 6000, 1803), range: [0.002, 0.998], stones: [0.5, 0.985],
    }),
  },
  pluto: {
    folder: 'pluto-ground',
    prepare: fromPhoto({
      shoot: (folder) => readLorri(folder, 'lor_0299179724_0x636_sci', 1188300),
      centre: { latitude: 9.24, longitude: 182.685 },
      broad: { points: 361, spacing: 70, reach: 1400 }, fine: { points: 401, spacing: 26, reach: 900 },
      // Sin cráteres en el hielo: solo ondulaciones y hoyos menores.
      sizes: [90, 38], share: 0.12, rough: 0.9, outside: (x, z) => hills(x, z, 60, 1300, 1901), range: [0.002, 0.998],
    }),
  },
  charon: {
    folder: 'charon-ground', planet: 'pluto',
    prepare: fromPhoto({
      shoot: (folder) => readLorri(folder, 'lor_0299180418_0x630_sci', 606000),
      centre: { latitude: 3.553, longitude: 1.541 }, shift: [1700, 26500], measured: charonRelief,
      broad: { points: 401, spacing: 110, reach: 3000 }, fine: { points: 401, spacing: 40, reach: 2500 },
      sizes: [210, 90, 38, 16], share: 0.4, outside: cratered(400, 4200, 1951),
    }),
  },
};

for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WORLDS)) await prepareMoon(id, WORLDS[id]);
