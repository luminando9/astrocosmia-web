// Calcula src/scene/moon-orbits.json: ajusta una elipse a las posiciones que JPL Horizons da a cada luna.
// Uso: node scripts/fit-orbits.mjs [satélites...]   Sin nombres, los calcula todos.
import { readFile, writeFile } from 'node:fs/promises';
import { moonPosition, ORBITS_EPOCH } from '../src/scene/orbits.ts';

const RADIANS = Math.PI / 180;
const EPOCH_JD = ORBITS_EPOCH / 86_400_000 + 2440587.5;
const START_JD = EPOCH_JD - 365;
const YEARS = 20;

// Polo norte (ascensión recta y declinación, J2000) en 2026: NAIF, pck00011.tpc.
const CENTURIES = (EPOCH_JD - 2451545) / 36525;
const NEPTUNE_NODE = (357.85 + 52.316 * CENTURIES) * RADIANS;
const PLANETS = {
  earth: { code: 399, pole: [-0.641 * CENTURIES, 90 - 0.557 * CENTURIES] },
  mars: {
    code: 499,
    pole: [
      317.269202 - 0.10927547 * CENTURIES + 0.419057 * Math.sin((79.398797 + 0.5042615 * CENTURIES) * RADIANS),
      54.432516 - 0.05827105 * CENTURIES + 1.591274 * Math.cos((166.325722 + 0.5042615 * CENTURIES) * RADIANS),
    ],
  },
  jupiter: { code: 599, pole: [268.056595 - 0.006499 * CENTURIES, 64.495303 + 0.002413 * CENTURIES] },
  saturn: { code: 699, pole: [40.589 - 0.036 * CENTURIES, 83.537 - 0.004 * CENTURIES] },
  uranus: { code: 799, pole: [257.311, -15.175] },
  neptune: { code: 899, pole: [299.36 + 0.7 * Math.sin(NEPTUNE_NODE), 43.46 - 0.51 * Math.cos(NEPTUNE_NODE)] },
  pluto: { code: 999, pole: [132.993, -6.163] },
};

// Punto de partida del ajuste: años que tardan en dar una vuelta el periapsis y el nodo, redondeados,
// de https://ssd.jpl.nasa.gov/sats/elem/ (0 = sin dato útil). El nodo retrocede.
const MOONS = {
  moon: { planet: 'earth', code: 301, plane: 'planetOrbit', apsis: 8.85, node: 18.6 },
  phobos: { planet: 'mars', code: 401, apsis: 1.1, node: 2.3 },
  deimos: { planet: 'mars', code: 402, apsis: 0, node: 56.2 },
  io: { planet: 'jupiter', code: 501, apsis: 1.333, node: 0 },
  europa: { planet: 'jupiter', code: 502, apsis: 1.394, node: 30.2 },
  ganymede: { planet: 'jupiter', code: 503, apsis: 68.3, node: 137.8 },
  callisto: { planet: 'jupiter', code: 504, apsis: 277.9, node: 577 },
  mimas: { planet: 'saturn', code: 601, apsis: 0.986, node: 0.986 },
  enceladus: { planet: 'saturn', code: 602, apsis: 2.916, node: 0 },
  tethys: { planet: 'saturn', code: 603, apsis: 0, node: 4.982 },
  dione: { planet: 'saturn', code: 604, apsis: 11.7, node: 0 },
  rhea: { planet: 'saturn', code: 605, apsis: 33.9, node: 35.8 },
  titan: { planet: 'saturn', code: 606, apsis: 0, node: 0 },
  iapetus: { planet: 'saturn', code: 608, apsis: 0, node: 0 },
  miranda: { planet: 'uranus', code: 705, apsis: 8.9, node: 17.8 },
  ariel: { planet: 'uranus', code: 701, apsis: 28.9, node: 0 },
  umbriel: { planet: 'uranus', code: 702, apsis: 64.1, node: 129.9 },
  titania: { planet: 'uranus', code: 703, apsis: 0, node: 0 },
  oberon: { planet: 'uranus', code: 704, apsis: 158.6, node: 192.8 },
  triton: { planet: 'neptune', code: 801, apsis: 0, node: 0 },
  charon: { planet: 'pluto', code: 901, apsis: 0, node: 0 },
};

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((value) => value / Math.sqrt(dot(a, a)));

/** Vectores [días desde la época, x, y, z, vx, vy, vz] en ICRF, en km y km/s. */
async function horizons(target, center, start, stop, stepMinutes) {
  const query = new URLSearchParams({
    format: 'text', OBJ_DATA: 'NO', EPHEM_TYPE: 'VECTORS', REF_PLANE: 'FRAME', VEC_TABLE: '2',
    CSV_FORMAT: 'YES', OUT_UNITS: 'KM-S', COMMAND: `'${target}'`, CENTER: `'500@${center}'`,
    START_TIME: `'JD${start}'`, STOP_TIME: `'JD${stop}'`, STEP_SIZE: `'${stepMinutes}m'`,
  });
  const text = await (await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${query}`)).text();
  const table = text.split('$$SOE')[1]?.split('$$EOE')[0];
  if (!table) throw new Error(`Horizons no ha dado posiciones de ${target}:\n${text}`);
  return table.trim().split('\n').map((line) => {
    const [jd, , ...rest] = line.split(',');
    return [Number(jd) - EPOCH_JD, ...rest.slice(0, 6).map(Number)];
  });
}

const KEYS = [
  'semiMajorAxis', 'eccentricity', 'inclination', 'longitude', 'longitudeRate',
  'periapsis', 'periapsisRate', 'node', 'nodeRate',
];

function solve(matrix, vector) {
  const rows = matrix.map((row, i) => [...row, vector[i]]);
  const size = rows.length;
  for (let i = 0; i < size; i++) {
    let pivot = i;
    for (let j = i + 1; j < size; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j;
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    for (let j = 0; j < size; j++) {
      if (j === i) continue;
      const factor = rows[j][i] / rows[i][i];
      for (let k = i; k <= size; k++) rows[j][k] -= factor * rows[i][k];
    }
  }
  return rows.map((row, i) => row[size] / row[i]);
}

/** Mínimos cuadrados (Levenberg-Marquardt) con derivadas numéricas. */
function fit(orbit, samples) {
  const span = Math.max(...samples.map(([days]) => Math.abs(days)));
  const steps = KEYS.map((key) =>
    key === 'semiMajorAxis' ? 1 : key === 'eccentricity' ? 1e-6 : key.endsWith('Rate') ? 1e-3 / span : 1e-3,
  );
  const residuals = (candidate) =>
    samples.flatMap(([days, ...position]) =>
      moonPosition(candidate, days).map((value, i) => (value - position[i]) / candidate.semiMajorAxis),
    );
  const cost = (values) => values.reduce((total, value) => total + value * value, 0);
  let current = residuals(orbit);
  let damping = 1e-3;
  for (let round = 0; round < 80 && damping < 1e9; round++) {
    const columns = KEYS.map((key, i) =>
      residuals({ ...orbit, [key]: orbit[key] + steps[i] }).map((value, row) => value - current[row]),
    );
    const normal = columns.map((a) => columns.map((b) => a.reduce((total, value, row) => total + value * b[row], 0)));
    const gradient = columns.map((a) => -a.reduce((total, value, row) => total + value * current[row], 0));
    const damped = normal.map((row, i) => row.map((value, j) => (i === j ? value * (1 + damping) + 1e-14 : value)));
    const change = solve(damped, gradient);
    const next = { ...orbit };
    KEYS.forEach((key, i) => (next[key] += change[i] * steps[i]));
    const valid = next.eccentricity >= 0 && next.eccentricity < 0.3;
    const values = valid ? residuals(next) : null;
    if (values && cost(values) < cost(current)) {
      // Ya no mejora: no hace falta seguir.
      const settled = cost(current) - cost(values) < 1e-7 * cost(current);
      orbit = next;
      current = values;
      damping /= 10;
      if (settled) break;
    } else damping *= 10;
  }
  return orbit;
}

const angleError = (orbit, [days, ...position]) =>
  Math.acos(Math.min(1, dot(unit(moonPosition(orbit, days)), unit(position)))) / RADIANS;

/** Órbita de partida a partir de una posición y una velocidad. */
function firstGuess(samples, { apsis, node }, plane) {
  const [days, ...state] = samples[0];
  const position = state.slice(0, 3);
  const normal = unit(cross(position, state.slice(3)));
  const nodeAngle = Math.atan2(normal[0], -normal[1]);
  const towardsNode = [Math.cos(nodeAngle), Math.sin(nodeAngle), 0];
  const fromNode = Math.atan2(dot(position, cross(normal, towardsNode)), dot(position, towardsNode));
  const distance = Math.sqrt(dot(position, position));
  const speed = Math.sqrt(dot(state.slice(3), state.slice(3)));
  const longitudeRate = ((speed / distance) * 86400) / RADIANS;
  return {
    plane, semiMajorAxis: distance, eccentricity: 0.005, inclination: Math.acos(normal[2]) / RADIANS,
    longitude: (nodeAngle + fromNode) / RADIANS - longitudeRate * days, longitudeRate,
    periapsis: 0, periapsisRate: apsis && 360 / (apsis * 365.25),
    node: nodeAngle / RADIANS, nodeRate: node && -360 / (node * 365.25),
  };
}

const requested = process.argv.slice(2);
const unknown = requested.filter((id) => !(id in MOONS));
if (unknown.length > 0) throw new Error(`Satélites desconocidos: ${unknown.join(', ')}`);
const output = new URL('../src/scene/moon-orbits.json', import.meta.url);
const saved = JSON.parse(await readFile(output, 'utf8').catch(() => '{}'));

const orbits = {};
for (const [id, { planet, code, plane = 'equator', ...hints }] of Object.entries(MOONS)) {
  if (requested.length > 0 && !requested.includes(id)) {
    if (saved[id]) orbits[id] = saved[id];
    continue;
  }
  const { code: center, pole } = PLANETS[planet];
  const [ra, dec] = pole.map((value) => value * RADIANS);
  const north = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
  const [[, ...sun]] = await horizons(Math.floor(center / 100), 10, EPOCH_JD, EPOCH_JD + 1, 1440);
  const orbitNorth = unit(cross(sun.slice(0, 3), sun.slice(3)));
  const x = unit(cross(orbitNorth, north));
  const z = plane === 'equator' ? north : orbitNorth;
  const y = cross(z, x);
  const toPlane = ([days, ...state]) => [
    days,
    ...[state.slice(0, 3), state.slice(3)].flatMap((vector) => [dot(vector, x), dot(vector, y), dot(vector, z)]),
  ];
  const dense = (await horizons(code, center, EPOCH_JD, EPOCH_JD + 200, 131)).map(toPlane);
  const sparse = (await horizons(code, center, START_JD, START_JD + YEARS * 365.25, 9973)).map(toPlane);
  const cut = (samples) => samples.map((sample) => sample.slice(0, 4));

  // Se alarga poco a poco el intervalo para no confundirse en el número de vueltas.
  let best = null;
  for (const periapsis of [0, 90, 180, 270]) {
    let orbit = { ...firstGuess(dense, hints, plane), periapsis };
    for (const days of [1, 4, 15, 60, 200]) {
      orbit = fit(orbit, cut(dense.filter((sample) => sample[0] <= days)).filter((_, i) => i % Math.ceil(days / 20) === 0));
    }
    for (const days of [500, 1500, 4000, Infinity]) {
      orbit = fit(orbit, cut(sparse.filter((sample) => Math.abs(sample[0]) <= days)));
    }
    const errors = cut(sparse).map((sample) => angleError(orbit, sample));
    const worst = Math.max(...errors);
    if (!best || worst < best.worst) best = { orbit, worst };
  }
  const rounded = { ...best.orbit };
  for (const key of ['longitude', 'periapsis', 'node']) rounded[key] = ((rounded[key] % 360) + 360) % 360;
  for (const key of KEYS) {
    const digits = key === 'semiMajorAxis' ? 0 : key === 'eccentricity' ? 5 : key.endsWith('Rate') ? 7 : 3;
    rounded[key] = Number(rounded[key].toFixed(digits));
  }
  orbits[id] = rounded;
  console.log(id.padEnd(10), 'error máximo', Math.max(...cut(sparse).map((s) => angleError(rounded, s))).toFixed(2) + '°', JSON.stringify(rounded));
}

await writeFile(output, `${JSON.stringify(orbits, null, 2)}\n`);
