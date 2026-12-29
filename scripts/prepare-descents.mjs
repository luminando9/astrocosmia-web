// Prepara los perfiles de los descensos: presión, temperatura, densidad y altitud, en src/assets/<planeta>-descent.
// Uso: node scripts/prepare-descents.mjs, con los originales de scripts/download-descents.mjs.
//
// - Júpiter: medidas de Galileo hasta 22 bar.
// - Saturno, Urano y Neptuno: perfiles de radio de las Voyager. De ahí a 20 bar, cálculo propio: la temperatura sube
//   con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y la altitud sale del peso del gas.
// - Interior de Júpiter, de 22 bar al centro: tabla del modelo de referencia de Militzer y Hubbard (2024).
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url).pathname;
const CHECKED = '2026-12-29';
/** Constante de los gases, J/(mol·K), y masa molar en g/mol: NIST, https://physics.nist.gov/cuu/Constants y https://webbook.nist.gov. */
const GAS = 8.314462618;
const MOLAR = { H2: 2.01588, He: 4.002602, CH4: 16.0425 };
const TOP = 0.001;
const BOTTOM = 20;

const rows = async (file) =>
  // En el núcleo compacto del modelo de seis capas, la proporción de helio es «nan»: no hay ni hidrógeno ni helio.
  (await readFile(`${root}data-originals/${file}`, 'latin1')).replace(/\bnan\b/g, '0').split('\n')
    .map((line) => line.trim().split(/\s+/).map(Number))
    .filter((values) => values.length > 1 && values.every(Number.isFinite));
const gravityOf = async (planet) => JSON.parse(await readFile(`${root}src/data/${planet}.json`, 'utf8')).properties.surfaceGravity.value;
const mixture = (parts) => Object.entries(parts).reduce((sum, [gas, share]) => sum + share * MOLAR[gas], 0);
/** kg/m³, con la presión en bar. */
const densityOf = (pressure, temperature, molar) => (pressure * 1e5 * molar) / 1000 / (GAS * temperature);

/** Valor de una columna a esa presión, en una tabla ordenada de menos a más. */
function at(table, pressure, value) {
  const i = Math.max(1, table.findIndex((row) => row.pressure >= pressure));
  const [a, b] = [table[i - 1], table[i]];
  const t = Math.log(pressure / a.pressure) / Math.log(b.pressure / a.pressure);
  return a[value] + (b[value] - a[value]) * t;
}

async function jupiter() {
  const upper = (await rows('jupiter-descent/upperatm.tab')).map(([, altitude, pressure, temperature, density]) =>
    ({ altitude, pressure: pressure / 1000, temperature, density }));
  const descent = (await rows('jupiter-descent/descent.tab')).map(([, altitude, pressure, temperature, density, gravity, speed]) =>
    ({ altitude, pressure, temperature, density, gravity, speed: -speed }));
  // Una fila, a 0,514 bar, trae la densidad a cero: se toma el punto medio de sus vecinas.
  for (const [i, row] of descent.entries()) if (row.density === 0) row.density = Math.sqrt(descent[i - 1].density * descent[i + 1].density);
  const winds = (await rows('jupiter-descent/wind.tab')).map(([, , , pressure, wind]) => ({ pressure, wind }));
  // Masa entre superficie de frenado, kg/m²: con la velocidad de caída constante, el peso es igual a la resistencia.
  const drags = descent.filter(({ speed }) => speed > 0 && speed < 900).map(({ density, speed, gravity }) => (density * speed * speed) / 2 / gravity).sort((a, b) => a - b);
  const table = [...upper, ...descent].filter(({ pressure }) => pressure >= TOP).map(({ altitude, pressure, temperature, density }) => ({
    altitude, pressure, temperature, density, ...(pressure >= winds[0].pressure && pressure <= winds.at(-1).pressure && { wind: at(winds, pressure, 'wind') }),
  }));
  const entry = (await rows('jupiter-descent/upperatm.tab')).at(-1);
  console.log('masa/superficie', drags[0], drags[drags.length >> 1], drags.at(-1), 'última velocidad de la entrada', entry[8] * 1000);
  return {
    // La gravedad a 1 bar en el sitio de la sonda.
    profile: { gravity: descent.find(({ pressure }) => pressure >= 1).gravity, measuredTo: descent.at(-1).pressure }, table,
    dragLoad: drags[drags.length >> 1],
    // Cuánto sube la temperatura con la presión, según la temperatura: d ln T / d ln P, suavizado.
    rises: descent.slice(12, -12).map((row, i) => {
      const [before, after] = [descent[i], descent[i + 24]];
      return { temperature: row.temperature, rise: Math.log(after.temperature / before.temperature) / Math.log(after.pressure / before.pressure) };
    }),
  };
}

/**
 * Sigue una tabla medida hasta 20 bar. Si trae altitudes, de ellas sale la gravedad del sitio; si no, se calculan
 * con `gravity`, con 0 a 1 bar. Cada fila lleva su masa molar.
 */
function extend(table, { gravity, rises }) {
  const measuredTo = table.at(-1).pressure;
  const riseAt = (temperature) => (rises.find((row) => row.temperature >= temperature) ?? rises.at(-1)).rise;
  const all = [...table];
  while (all.at(-1).pressure < BOTTOM) {
    const { pressure, temperature, molar } = all.at(-1);
    const next = Math.min(BOTTOM, pressure * 1.03);
    all.push({ pressure: next, temperature: temperature * (next / pressure) ** riseAt(temperature), molar });
  }
  let local = gravity;
  // Kilómetros entre dos presiones: el peso del gas que hay en medio.
  const thickness = (a, b) => (GAS * ((a.temperature + b.temperature) / 2) * Math.log(b.pressure / a.pressure)) / ((a.molar + b.molar) / 2000) / local / 1000;
  if (all[0].altitude === undefined) {
    let altitude = 0;
    for (const [i, row] of all.entries()) row.altitude = altitude -= i === 0 ? 0 : thickness(all[i - 1], row);
    const zero = at(all, 1, 'altitude');
    for (const row of all) row.altitude -= zero;
  } else {
    const height = table.slice(1).reduce((sum, row, i) => sum + thickness(table[i], row), 0);
    local *= height / (table[0].altitude - table.at(-1).altitude);
    console.log('  gravedad del sitio', local.toFixed(2), 'media de la ficha', gravity);
    for (let i = table.length; i < all.length; i++) all[i].altitude = all[i - 1].altitude - thickness(all[i - 1], all[i]);
  }
  for (const row of all) row.density = densityOf(row.pressure, row.temperature, row.molar);
  return { profile: { gravity: local, measuredTo }, table: all.filter(({ pressure }) => pressure >= TOP) };
}

const round = (value, digits) => Number(value.toPrecision(digits));
async function write(planet, { profile, table }, extra = {}) {
  const folder = `${root}src/assets/${planet}-descent/`;
  await mkdir(folder, { recursive: true });
  // Con un punto cada 4 % de presión sobra.
  const kept = table.filter((row, i) => i === 0 || i === table.length - 1 || Math.floor(Math.log(row.pressure) / 0.04) !== Math.floor(Math.log(table[i - 1].pressure) / 0.04));
  const column = (key, digits) => kept.map((row) => (row[key] === undefined ? null : round(row[key], digits)));
  const data = {
    checked: CHECKED, gravity: round(profile.gravity, 4), measuredTo: round(profile.measuredTo, 4), ...extra,
    altitude: kept.map(({ altitude }) => Number(altitude.toFixed(2))), pressure: column('pressure', 5), temperature: column('temperature', 4), density: column('density', 4),
    ...(kept.some(({ wind }) => wind !== undefined) && { wind: column('wind', 3) }),
  };
  await writeFile(`${folder}profile.json`, `${JSON.stringify(data)}\n`);
  const [first, last] = [kept[0], kept.at(-1)];
  console.log(planet, kept.length, 'puntos', first.altitude.toFixed(0), 'a', last.altitude.toFixed(0), 'km;', first.pressure, 'a', last.pressure, 'bar;', last.temperature.toFixed(0), 'K; medido hasta', profile.measuredTo);
}

const { rises, dragLoad, ...galileo } = await jupiter();
await write('jupiter', galileo, { dragLoad: round(dragLoad, 3) });
console.log('subida de la temperatura', rises.filter((_, i) => i % 40 === 0).map(({ temperature, rise }) => `${temperature} K ${rise.toFixed(3)}`).join('; '));

const heights = async (planet, molarOf) => (await rows(`${planet}-descent/${planet}temppres.txt`)).filter((row) => row.length >= 4)
  .map((row) => ({ altitude: row[0], pressure: row[1] / 1000, temperature: row[2], molar: molarOf(row) }));
// 94 % de hidrógeno, como supone la tabla; el resto se toma como helio.
await write('saturn', extend(await heights('saturn', () => mixture({ H2: 0.94, He: 0.06 })), { gravity: await gravityOf('saturn'), rises }));
// 15 partes de helio por 85 de hidrógeno, como la tabla, que da también el metano en tanto por ciento.
const uranus = ([, , , , methane]) => mixture({ H2: (1 - methane / 100) * 0.85, He: (1 - methane / 100) * 0.15, CH4: methane / 100 });
await write('uranus', extend(await heights('uranus', uranus), { gravity: await gravityOf('uranus'), rises }));
// 19 partes de helio por 81 de hidrógeno: https://arxiv.org/abs/2403.13399, que cita a Lindal (1992).
const neptune = (await rows('neptune-descent/neptunetempprestable.txt'))
  .map(([pressure, temperature]) => ({ pressure: pressure / 1000, temperature, molar: mixture({ H2: 0.81, He: 0.19 }) }));
await write('neptune', extend(neptune, { gravity: await gravityOf('neptune'), rises }));

/**
 * Del final de las medidas al centro, con la tabla de un modelo del interior. La profundidad se cuenta en el radio medio
 * desde 1 bar, y se ajusta unos kilómetros para que siga donde acaban las medidas.
 */
async function jupiterInterior() {
  /** Radio ecuatorial al que se refieren los radios de la tabla, en km, según su cabecera. */
  const UNIT = 71492;
  const load = async (file) => (await rows(`jupiter-interior/${file}`)).filter((row) => row.length === 13 && row[1] <= 1)
    .map((row) => ({ radius: row[2] * UNIT, pressure: row[4] * 1e4, density: row[5] * 1000, temperature: row[7], heavy: row[12] }));
  const table = await load('out10969_layers_mrt_with_header.txt');
  const radius = table[0].radius;
  const last = galileo.table.at(-1);
  const from = radius - at(table, last.pressure, 'radius');
  const stretch = (radius + last.altitude) / (radius - from);
  const depthOf = (row) => -last.altitude + (radius - row.radius - from) * stretch;
  const inside = table.filter(({ pressure }) => pressure > last.pressure * 1.01);
  const kept = inside.filter((row, i) => i === 0 || i === inside.length - 1
    || Math.floor(Math.log(row.pressure) / 0.1) !== Math.floor(Math.log(inside[i - 1].pressure) / 0.1)
    || Math.floor(row.radius / 800) !== Math.floor(inside[i - 1].radius / 800));
  const first = { depth: -last.altitude, pressure: last.pressure, temperature: at(table, last.pressure, 'temperature'), density: at(table, last.pressure, 'density') };
  // La tabla acaba en su última esfera, que es uniforme: hasta el centro se repiten sus valores.
  const all = [first, ...kept.map((row) => ({ ...row, depth: depthOf(row) })), { ...kept.at(-1), depth: Math.round(radius) }];
  const compact = (await load('out10967_layers_mrt_with_header.txt')).filter(({ heavy }) => heavy === 1);
  const data = {
    checked: CHECKED, radius: Math.round(radius), tableEnd: Math.round(depthOf(kept.at(-1))),
    // Tamaño del núcleo compacto que añade el modelo de seis capas, y presión en su centro, en bar.
    compactCore: { radius: Math.round(compact[0].radius), pressure: round(compact.at(-1).pressure, 4) },
    depth: all.map(({ depth }) => Number(depth.toFixed(1))),
    ...Object.fromEntries(['pressure', 'temperature', 'density'].map((key) => [key, all.map((row) => round(row[key], 4))])),
  };
  await writeFile(`${root}src/assets/jupiter-descent/interior.json`, `${JSON.stringify(data)}\n`);
  console.log('interior', all.length, 'puntos; Galileo', last.temperature, 'K y', last.density, 'kg/m³; modelo', first.temperature.toFixed(1), first.density.toFixed(3), '; ajuste', (from + last.altitude).toFixed(1), 'km;', data.tableEnd, JSON.stringify(data.compactCore));
}
await jupiterInterior();
