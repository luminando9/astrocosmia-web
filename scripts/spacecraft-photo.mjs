// Coloca en el mapa fotos sin proyectar de Galileo, Cassini, Voyager 2 y New Horizons: qué píxel corresponde a cada
// punto del suelo. Lo usan los guiones prepare-*-surface.mjs de las lunas y de Plutón.
import { readFile } from 'node:fs/promises';
import { createGrid } from './place-files.mjs';

const RADIAN = Math.PI / 180;
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, times = 1) => a.map((value, i) => value + times * b[i]);
const unit = (a) => a.map((value) => value / Math.hypot(...a));
/** Dirección desde el centro del astro; latitud y longitud este en grados. */
export const direction = (latitude, longitude) => [
  Math.cos(latitude * RADIAN) * Math.cos(longitude * RADIAN), Math.cos(latitude * RADIAN) * Math.sin(longitude * RADIAN), Math.sin(latitude * RADIAN)];

/**
 * `from`: posición de la sonda en metros desde el centro del astro. `target`: el punto del suelo que se ve en el
 * píxel `middle`. `north`: hacia dónde queda el norte en la foto, en grados desde la derecha y en el sentido del reloj.
 */
export function createCamera({ from, target, upwards = target, north, middle, pixelAngle }) {
  const forward = unit(add(target, from, -1));
  const up = unit(upwards);
  const northward = add([0, 0, 1], up, -up[2]);
  const flat = unit(add(northward, forward, -dot(northward, forward)));
  // Se gira el norte de la foto hasta la derecha, alrededor de la línea de visión.
  const [cos, sin] = [Math.cos(-north * RADIAN), Math.sin(-north * RADIAN)];
  const right = add(flat.map((value) => value * cos), cross(forward, flat), sin);
  const down = cross(forward, right);
  return (point) => {
    const seen = add(point, from, -1);
    const depth = dot(seen, forward) * pixelAngle;
    return [middle[0] + dot(seen, right) / depth, middle[1] + dot(seen, down) / depth];
  };
}

/** Foto de Galileo en bruto, con la geometría de su etiqueta. `subsolar`, con longitud este. */
export async function readGalileo(folder, name) {
  const [label, data] = await Promise.all([readFile(`${folder}${name}.LBL`, 'latin1'), readFile(`${folder}${name}.IMG`)]);
  const value = (key) => Number(label.match(new RegExp(`^\\s*${key}\\s*=\\s*([-+.\\deE]+)`, 'm'))[1]);
  const image = label.match(/\^IMAGE = \("[^"]+",(\d+)\)/)[1];
  const [bytes, prefix] = [value('RECORD_BYTES'), value('RECORD_BYTES') - 800];
  const start = (Number(image) - 1) * bytes;
  const pixels = Float32Array.from({ length: 640000 }, (_, i) => data[start + Math.floor(i / 800) * bytes + prefix + (i % 800)] || NaN);
  const radius = value('A_AXIS_RADIUS') * 1000;
  const target = { latitude: value('INTERCEPT_POINT_LATITUDE'), longitude: 360 - value('INTERCEPT_POINT_LONGITUDE') };
  return {
    photo: createGrid(pixels, 800), radius, target,
    subsolar: { latitude: value('SUB_SOLAR_LATITUDE'), longitude: 360 - value('SUB_SOLAR_LONGITUDE') },
    sunDistance: value('SOLAR_DISTANCE'),
    pixelAt: createCamera({
      from: direction(value('SUB_SPACECRAFT_LATITUDE'), 360 - value('SUB_SPACECRAFT_LONGITUDE')).map((part) => part * value('TARGET_CENTER_DISTANCE') * 1000),
      target: direction(target.latitude, target.longitude).map((part) => part * radius),
      north: value('NORTH_AZIMUTH'), middle: [value('INTERCEPT_POINT_LINE_SAMPLE') - 1, value('INTERCEPT_POINT_LINE') - 1],
      pixelAngle: 1.016e-5,
    }),
  };
}

/** Foto calibrada de Cassini. */
export async function readCassini(folder, name) {
  const data = await readFile(`${folder}${name}.IMG`);
  return createGrid(Float32Array.from({ length: 1024 * 1024 }, (_, i) => data.readFloatLE(4096 + i * 4) || NaN), 1024);
}

/** Foto de Voyager calibrada y sin la deformación de la cámara. */
export async function readVoyager(folder, name) {
  const data = await readFile(`${folder}${name}_GEOMED.IMG`);
  return createGrid(Float32Array.from({ length: 1000 * 1000 }, (_, i) => data.readInt16LE(2000 + i * 2) || NaN), 1000);
}

/** Lo que dice OPUS de una foto: de dónde venían la luz y la sonda. `name`, el de la foto en OPUS. */
async function readGeometry(folder, body, name) {
  const values = {};
  const flatten = (part) => Object.entries(part).forEach(([key, value]) => (value && typeof value === 'object' ? flatten(value) : (values[key.replace(`SURFACEGEO${body}_`, '')] = Number(value))));
  flatten(JSON.parse(await readFile(`${folder}${name}.json`, 'utf8')));
  return {
    subsolar: { latitude: values.subsolarplanetocentriclatitude1, longitude: values.subsolarIAUeastlongitude1 },
    below: { latitude: values.subobserverplanetocentriclatitude1, longitude: values.subobserverIAUeastlongitude1 },
    distance: values.centerdistance1 * 1000,
  };
}

/**
 * Foto con su lugar en el mapa. OPUS no dice hacia dónde queda el norte en ella ni, con precisión, el punto que se
 * ve en su centro: se dan aquí, y en cada guion se explica cómo se hallaron. Sin `target`, `middle` es el centro del disco.
 */
export async function placePhoto({ folder, body, opus, photo, radius, target, north, middle, pixelAngle }) {
  const { subsolar, below, distance } = await readGeometry(folder, body, opus);
  const at = target ?? below;
  return {
    photo, radius, subsolar, target: at,
    pixelAt: createCamera({
      from: direction(below.latitude, below.longitude).map((part) => part * distance),
      target: direction(at.latitude, at.longitude).map((part) => part * (target ? radius : 0)),
      upwards: direction(at.latitude, at.longitude), north, middle, pixelAngle,
    }),
  };
}

/** Foto de New Horizons. Su cabecera dice dónde estaban la sonda y el Sol y hacia dónde apuntaba la cámara. */
export async function readLorri(folder, name, radius) {
  const data = await readFile(`${folder}${name}.fit`);
  let start = 0;
  let header = '';
  while (!/(^|.{80})END {77}/.test(header.slice(-2880).replace(/[^\x20-\x7e]/g, ' '))) header += data.toString('latin1', start, (start += 2880));
  const value = (key) => Number(header.match(new RegExp(`${key.padEnd(8)}= *([-+.\\dE]+)`))[1]);
  const vector = (key) => ['X', 'Y', 'Z'].map((axis) => value(`${key}${axis}`));
  const [probe, sun] = [vector('SPCTSC').map((part) => part * 1000), unit(vector('SPCTSO'))];
  const [below, subsolar] = [['SPCTSCLA', 'SPCTSCLO'], ['SPCTSOLA', 'SPCTSOLO']].map(([a, b]) => ({ latitude: value(a), longitude: value(b) }));
  // La sonda y el Sol, vistos desde el centro del astro, se conocen en los ejes de las estrellas y en los del astro.
  const axes = (a, b) => [unit(a), unit(cross(a, b)), unit(cross(a, cross(a, b)))];
  const stars = axes(probe, sun);
  const ground = axes(direction(below.latitude, below.longitude), direction(subsolar.latitude, subsolar.longitude));
  const toStars = (point) => ground.reduce((sum, axis, i) => add(sum, stars[i], dot(point, axis)), [0, 0, 0]);
  const forward = direction(value('CRVAL2'), value('CRVAL1'));
  const east = unit(cross([0, 0, 1], forward));
  const north = cross(forward, east);
  const middle = [value('CRPIX1') - 1, value('CRPIX2') - 1];
  const [a, b, c, d] = ['CD1_1', 'CD1_2', 'CD2_1', 'CD2_2'].map((key) => value(key) * RADIAN);
  return {
    photo: createGrid(Float32Array.from({ length: 1024 * 1024 }, (_, i) => data.readFloatBE(start + i * 4) || NaN), 1024), radius, subsolar,
    pixelAt: (point) => {
      const seen = add(toStars(point), probe, -1);
      const depth = dot(seen, forward);
      const [x, y] = [dot(seen, east) / depth, dot(seen, north) / depth];
      return [middle[0] + (d * x - b * y) / (a * d - b * c), middle[1] + (a * y - c * x) / (a * d - b * c)];
    },
  };
}
