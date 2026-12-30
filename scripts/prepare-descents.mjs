// Prepara los perfiles de los descensos: presión, temperatura, densidad y altitud, en src/assets/<planeta>-descent.
// Uso: node scripts/prepare-descents.mjs, con los originales de scripts/download-descents.mjs.
//
// - Júpiter: medidas de Galileo hasta 22 bar.
// - Saturno: perfil medio de la Cassini hasta 0,8 bar (Fletcher y otros, 2023). Urano y Neptuno: perfiles de radio de la Voyager 2.
//   De ahí a 20 bar, cálculo propio: la temperatura sube
//   con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y la altitud sale del peso del gas.
// - Interior de Júpiter, de 22 bar al centro: tabla del modelo de referencia de Militzer y Hubbard (2024).
// - Interior de Saturno, Urano, Neptuno y la Tierra: ver cada función.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PREM } from './prem.mjs';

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
/**
 * Atmósfera de referencia de Fletcher y otros (2023): altitud, presión en atmósferas, temperatura y proporción de cada gas; el
 * hidrógeno, el helio y el metano son el primero, el segundo y el quinto. Los autores solo la dan por medida hasta 0,8 bar.
 */
const SATURN_MEASURED = 0.8;
const saturnRows = (await rows('saturn-descent/SatAtm.ref')).filter((row) => row.length === 24)
  .map((row) => ({ altitude: row[0], pressure: row[1] * 1.01325, temperature: row[2], molar: mixture({ H2: row[3], He: row[4], CH4: row[7] }) }))
  .sort((a, b) => a.pressure - b.pressure);
const saturn = extend(saturnRows.filter(({ pressure }) => pressure <= SATURN_MEASURED), { gravity: await gravityOf('saturn'), rises });
await write('saturn', saturn, { checked: '2026-12-30' });
// 15 partes de helio por 85 de hidrógeno, como la tabla, que da también el metano en tanto por ciento.
const uranus = ([, , , , methane]) => mixture({ H2: (1 - methane / 100) * 0.85, He: (1 - methane / 100) * 0.15, CH4: methane / 100 });
const uranusAir = extend(await heights('uranus', uranus), { gravity: await gravityOf('uranus'), rises });
await write('uranus', uranusAir);
// 19 partes de helio por 81 de hidrógeno: https://arxiv.org/abs/2403.13399, que cita a Lindal (1992).
const neptune = (await rows('neptune-descent/neptunetempprestable.txt'))
  .map(([pressure, temperature]) => ({ pressure: pressure / 1000, temperature, molar: mixture({ H2: 0.81, He: 0.19 }) }));
const neptuneAir = extend(neptune, { gravity: await gravityOf('neptune'), rises });
await write('neptune', neptuneAir);

/**
 * Del final del perfil de la atmósfera al centro, con la tabla de un modelo del interior: filas con radio en km, presión
 * en bar y densidad, de fuera hacia dentro. La profundidad se cuenta en el radio medio desde 1 bar, y se ajusta unos
 * kilómetros para que siga donde acaba el perfil. Devuelve también con qué se corresponde cada profundidad.
 */
async function writeInterior(planet, air, table, { edges, ...extra } = {}) {
  const radius = table[0].radius;
  const last = air.table.at(-1);
  const from = radius - at(table, last.pressure, 'radius');
  const stretch = (radius + last.altitude) / (radius - from);
  const depthOf = (row) => -last.altitude + (radius - row.radius - from) * stretch;
  const warm = table[0].temperature !== undefined;
  const inside = table.filter(({ pressure }) => pressure > last.pressure * (warm ? 1.01 : 1.5));
  const kept = inside.filter((row, i) => i === 0 || i === inside.length - 1
    || Math.floor(Math.log(row.pressure) / 0.1) !== Math.floor(Math.log(inside[i - 1].pressure) / 0.1)
    || Math.floor(row.radius / 800) !== Math.floor(inside[i - 1].radius / 800)
    // Un límite nítido: sus dos lados.
    || Math.abs(Math.log(row.density / inside[i - 1].density)) > 0.1 || Math.abs(Math.log((inside[i + 1] ?? row).density / row.density)) > 0.1);
  const first = {
    depth: -last.altitude, pressure: last.pressure, density: warm ? at(table, last.pressure, 'density') : last.density,
    temperature: warm ? at(table, last.pressure, 'temperature') : last.temperature,
  };
  // La tabla acaba en su última esfera, que es uniforme: hasta el centro se repiten sus valores.
  const all = [first, ...kept.map((row) => ({ ...row, depth: depthOf(row) })), { ...kept.at(-1), depth: Math.round(radius) }];
  const data = {
    checked: CHECKED, radius: Math.round(radius), tableEnd: Math.round(depthOf(kept.at(-1))), ...extra,
    ...(edges && { limits: edges.map((edge) => Math.round(depthOf({ radius: edge }))) }),
    depth: all.map(({ depth }) => Number(depth.toFixed(1))),
    ...Object.fromEntries(['pressure', 'density'].map((key) => [key, all.map((row) => round(row[key], 4))])),
    // Sin temperatura en la tabla, solo se sabe la del comienzo.
    temperature: all.map(({ temperature }) => (temperature === undefined ? null : round(temperature, 4))),
  };
  await writeFile(`${root}src/assets/${planet}-descent/interior.json`, `${JSON.stringify(data)}\n`);
  console.log(planet, 'interior', all.length, 'puntos; perfil', last.temperature.toFixed(0), 'K y', last.density.toFixed(3), 'kg/m³; tabla ahí', at(table, last.pressure, 'density').toFixed(3), '; ajuste', (from + last.altitude).toFixed(1), 'km; acaba a', data.tableEnd, 'de', data.radius, 'con', all.at(-1).pressure / 1e4, 'GPa');
}

/** Júpiter: modelo de referencia de Militzer y Hubbard (2024). */
async function jupiterInterior() {
  /** Radio ecuatorial al que se refieren los radios de la tabla, en km, según su cabecera. */
  const UNIT = 71492;
  const load = async (file) => (await rows(`jupiter-interior/${file}`)).filter((row) => row.length === 13 && row[1] <= 1)
    .map((row) => ({ radius: row[2] * UNIT, pressure: row[4] * 1e4, density: row[5] * 1000, temperature: row[7], heavy: row[12] }));
  const compact = (await load('out10967_layers_mrt_with_header.txt')).filter(({ heavy }) => heavy === 1);
  // Tamaño del núcleo compacto que añade el modelo de seis capas, y presión en su centro, en bar.
  await writeInterior('jupiter', galileo, await load('out10969_layers_mrt_with_header.txt'),
    { compactCore: { radius: Math.round(compact[0].radius), pressure: round(compact.at(-1).pressure, 4) } });
}

/** Urano y Neptuno: modelo de Militzer (2024). Radio ecuatorial en km, según la cabecera de cada tabla. */
async function icyInterior(planet, air, file, unit) {
  const table = (await rows(`${planet}-interior/${file}`)).filter((row) => row.length === 8 && row[1] <= 1)
    .map((row) => ({ radius: row[2] * unit, pressure: row[5] * 1e4, density: row[6] * 1000 }));
  // Los límites entre capas son sus tres saltos de densidad, en mitad del paso de la tabla.
  const jumps = table.map((row, i) => ({ row, before: table[i - 1], jump: i === 0 || row.pressure < 1e4 ? 0 : Math.log(row.density / table[i - 1].density) }))
    .sort((a, b) => b.jump - a.jump).slice(0, 3).sort((a, b) => b.row.radius - a.row.radius);
  console.log(planet, 'límites', jumps.map(({ row, jump }) => `${(row.pressure / 1e4).toFixed(1)} GPa ×${Math.exp(jump).toFixed(2)}`).join(', '));
  await writeInterior(planet, air, table, { edges: jumps.map(({ row, before }) => (row.radius + before.radius) / 2) });
}

/**
 * Saturno: muestra de 19 995 perfiles de densidad que encajan con la gravedad que midió Cassini (Movshovitz y otros, 2020).
 * La densidad de cada perfil se calcula como en su `ahelpers.py`; la presión, con el peso de lo que hay encima, menos lo que
 * alivia el giro. De 800 perfiles se toma el valor central a cada profundidad.
 */
async function saturnInterior() {
  const G = 6.67408e-11;
  const RADIUS = 58232e3;
  const TOP_SHAPE = [30080.0859955084, -112840.747945798, 158672.644582175, -99142.6945670244, 23230.7164574213];
  const profileOf = ([spin, a1, y10, y11, a2, y21, y22, a3, y32, y33, z1, z2], count) => {
    const z0 = 0.94;
    const d11 = y10 + Math.exp(y11);
    const d21 = d11 + Math.exp(y21);
    const d22 = d21 + Math.exp(y22);
    const d32 = d22 + Math.exp(y32);
    const d33 = d32 + Math.exp(y33);
    const b1 = (d11 - y10) / (z1 - z0) - a1 * (z1 + z0);
    const b2 = (d22 - d21) / (z2 - z1) - a2 * (z2 + z1);
    const b3 = (d32 - d33) / z2 - a3 * z2;
    const density = Array.from({ length: count }, (_, k) => {
      const z = 1 - k / count;
      if (z > z0) return y10 * TOP_SHAPE.reduce((sum, factor) => sum * z + factor, 0);
      if (z > z1) return a1 * z * z + b1 * z + y10 - a1 * z0 * z0 - b1 * z0;
      if (z > z2) return a2 * z * z + b2 * z + d21 - a2 * z1 * z1 - b2 * z1;
      return a3 * z * z + b3 * z + d33;
    });
    for (let k = 1; k < count; k++) density[k] = Math.max(density[k], density[k - 1]);
    const radius = density.map((_, k) => (1 - k / count) * RADIUS);
    const mass = Array(count);
    mass[count - 1] = (4 / 3) * Math.PI * density[count - 1] * radius[count - 1] ** 3;
    for (let k = count - 1; k > 0; k--) mass[k - 1] = mass[k] + (4 / 3) * Math.PI * density[k - 1] * (radius[k - 1] ** 3 - radius[k] ** 3);
    const turn = (spin * G * mass[0]) / radius[0] ** 3;
    const pull = (k) => (G * mass[k]) / radius[k] ** 2 - (2 / 3) * turn * radius[k];
    const pressure = [1e5];
    for (let k = 1; k < count; k++) pressure[k] = pressure[k - 1] + (density[k - 1] * (pull(k) + pull(k - 1)) * (radius[k - 1] - radius[k])) / 2;
    return { radius, density, pressure, mass: mass[0] };
  };
  const sample = (await readFile(`${root}data-originals/saturn-interior/pqs_posterior.txt`, 'latin1')).trim().split('\n').slice(1).map((line) => line.split(',').map(Number));
  // El primer perfil está resuelto en el README de los autores: 14142,5 kg/m³ y 3,1497e12 Pa en el centro.
  const check = profileOf(sample[0], 2048);
  if (Math.abs(check.density.at(-1) / 14142.5 - 1) > 1e-3 || Math.abs(check.pressure.at(-1) / 3.1497e12 - 1) > 2e-3) throw new Error('El cálculo de Saturno no coincide con el de sus autores');
  const COUNT = 1024;
  const profiles = sample.filter((_, i) => i % 25 === 0).map((parameters) => profileOf(parameters, COUNT));
  const share = (key, k, part) => profiles.map((one) => one[key][k]).sort((a, b) => a - b)[Math.round(part * (profiles.length - 1))];
  const table = Array.from({ length: COUNT }, (_, k) => ({ radius: profiles[0].radius[k] / 1000, pressure: share('pressure', k, 0.5) / 1e5, density: share('density', k, 0.5) }));
  // Entre qué valores está el centro en dos de cada tres perfiles.
  const spread = (key, scale) => [0.16, 0.84].map((part) => round(share(key, COUNT - 1, part) * scale, 2));
  await writeInterior('saturn', saturn, table, { checked: '2026-12-30', centre: { pressure: spread('pressure', 1e-5), density: spread('density', 1) } });
}

/** Tierra: PREM, que se dedujo de las ondas de los terremotos. Las capas empiezan donde cambia la tabla. */
async function earthInterior() {
  const table = PREM.map(([depth, density, pressure]) => ({ depth, density: density * 1000, pressure: pressure * 1000 })).reverse();
  let mass = 0;
  let weight = table.at(-1).pressure;
  for (let i = table.length - 1; i > 0; i--) {
    const [below, above] = [table[i], table[i - 1]].map((row) => ({ ...row, r: (6371 - row.depth) * 1000 }));
    const mean = (below.density + above.density) / 2;
    const before = below.r > 0 ? (6.6743e-11 * mass) / below.r ** 2 : 0;
    mass += (4 / 3) * Math.PI * mean * (above.r ** 3 - below.r ** 3);
    weight -= (mean * ((before + (6.6743e-11 * mass) / above.r ** 2) / 2) * (above.r - below.r)) / 1e5;
    if (Math.abs(weight - above.pressure) > 6000) throw new Error(`PREM, a ${above.depth} km: ${above.pressure} bar, y por el peso, ${weight}`);
  }
  // La corteza de la ficha es la de los continentes, 41,1 km, más gruesa que la media del PREM: ahí solo se usa la presión.
  const CRUST = 41.1;
  const inCrust = table.filter(({ depth }) => depth < CRUST);
  const [above, below] = [inCrust.at(-1), table.find(({ depth }) => depth > CRUST)];
  const edge = above.pressure + ((below.pressure - above.pressure) * (CRUST - above.depth)) / (below.depth - above.depth);
  const all = [
    { depth: 0, pressure: 1.014 }, ...inCrust.filter(({ depth }, i) => depth !== inCrust[i - 1]?.depth), { depth: CRUST, pressure: edge },
    { depth: CRUST, pressure: edge, density: above.density }, ...table.filter(({ depth }) => depth > CRUST),
  ].map((row, i, list) => (row.depth < CRUST || (row.depth === CRUST && list[i - 1]?.depth !== CRUST) ? { ...row, density: null } : row));
  const data = {
    checked: CHECKED, radius: 6371, limits: [CRUST, 2891, 5149.5],
    depth: all.map(({ depth }) => depth), pressure: all.map(({ pressure }) => round(pressure, 5)),
    density: all.map(({ density }) => (density === null ? null : round(density, 4))), temperature: all.map(() => null),
  };
  await mkdir(`${root}src/assets/earth-centre`, { recursive: true });
  await writeFile(`${root}src/assets/earth-centre/interior.json`, `${JSON.stringify(data)}\n`);
  console.log('earth interior', all.length, 'puntos; masa', mass.toExponential(3), 'kg');
}

await jupiterInterior();
await saturnInterior();
await icyInterior('uranus', uranusAir, 'logU2_layers_mrt_with_header.txt', 25559);
await icyInterior('neptune', neptuneAir, 'logN2_layers_mrt_with_header.txt', 24766);
await earthInterior();
