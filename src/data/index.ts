import { parseBody, parseSatellite, type Satellite } from '../schema/body';
import orbitsData from '../scene/moon-orbits.json';
import type { MoonOrbit } from '../scene/orbits';
import callistoData from './callisto.json';
import charonData from './charon.json';
import dioneData from './dione.json';
import earthData from './earth.json';
import enceladusData from './enceladus.json';
import europaData from './europa.json';
import ganymedeData from './ganymede.json';
import iapetusData from './iapetus.json';
import ioData from './io.json';
import jupiterData from './jupiter.json';
import marsData from './mars.json';
import mercuryData from './mercury.json';
import mimasData from './mimas.json';
import moonData from './moon.json';
import neptuneData from './neptune.json';
import plutoData from './pluto.json';
import rheaData from './rhea.json';
import saturnData from './saturn.json';
import arielData from './satellites/ariel.json';
import deimosData from './satellites/deimos.json';
import mirandaData from './satellites/miranda.json';
import oberonData from './satellites/oberon.json';
import phobosData from './satellites/phobos.json';
import titaniaData from './satellites/titania.json';
import umbrielData from './satellites/umbriel.json';
import sunData from './sun.json';
import tethysData from './tethys.json';
import titanData from './titan.json';
import tritonData from './triton.json';
import uranusData from './uranus.json';
import venusData from './venus.json';

// Se valida al compilar: un dato incorrecto detiene la compilación.
export const bodies = {
  sun: parseBody(sunData, 'sun'),
  mercury: parseBody(mercuryData, 'mercury'),
  venus: parseBody(venusData, 'venus'),
  earth: parseBody(earthData, 'earth'),
  moon: parseBody(moonData, 'moon'),
  mars: parseBody(marsData, 'mars'),
  jupiter: parseBody(jupiterData, 'jupiter'),
  io: parseBody(ioData, 'io'),
  europa: parseBody(europaData, 'europa'),
  ganymede: parseBody(ganymedeData, 'ganymede'),
  callisto: parseBody(callistoData, 'callisto'),
  saturn: parseBody(saturnData, 'saturn'),
  mimas: parseBody(mimasData, 'mimas'),
  enceladus: parseBody(enceladusData, 'enceladus'),
  tethys: parseBody(tethysData, 'tethys'),
  dione: parseBody(dioneData, 'dione'),
  rhea: parseBody(rheaData, 'rhea'),
  titan: parseBody(titanData, 'titan'),
  iapetus: parseBody(iapetusData, 'iapetus'),
  uranus: parseBody(uranusData, 'uranus'),
  neptune: parseBody(neptuneData, 'neptune'),
  triton: parseBody(tritonData, 'triton'),
  pluto: parseBody(plutoData, 'pluto'),
  charon: parseBody(charonData, 'charon'),
};

export type BodyId = keyof typeof bodies;

/** El Sol y los planetas, por distancia al Sol. */
const SUN_AND_PLANETS = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const satisfies readonly BodyId[];

/** Satélites sin ficha propia: solo se dibujan junto a su planeta. */
const satellites = {
  phobos: parseSatellite(phobosData, 'phobos'),
  deimos: parseSatellite(deimosData, 'deimos'),
  miranda: parseSatellite(mirandaData, 'miranda'),
  ariel: parseSatellite(arielData, 'ariel'),
  umbriel: parseSatellite(umbrielData, 'umbriel'),
  titania: parseSatellite(titaniaData, 'titania'),
  oberon: parseSatellite(oberonData, 'oberon'),
};

export type SatelliteId = keyof typeof satellites;

/** Satélites que se dibujan junto a cada planeta, del más cercano al más lejano. */
const MOONS = {
  earth: ['moon'],
  mars: ['phobos', 'deimos'],
  jupiter: ['io', 'europa', 'ganymede', 'callisto'],
  saturn: ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus'],
  uranus: ['miranda', 'ariel', 'umbriel', 'titania', 'oberon'],
  neptune: ['triton'],
  pluto: ['charon'],
} as const satisfies Partial<Record<BodyId, readonly (BodyId | SatelliteId)[]>>;

export type MoonId = (typeof MOONS)[keyof typeof MOONS][number];

/** Planetas sin satélites naturales conocidos. */
export const MOONLESS: readonly BodyId[] = ['mercury', 'venus'];

export const moonsOf = (id: BodyId): readonly MoonId[] =>
  id in MOONS ? MOONS[id as keyof typeof MOONS] : [];

export const hasPage = (id: MoonId): id is Exclude<MoonId, SatelliteId> => !(id in satellites);

/** Datos de un satélite, tenga ficha o no. */
export function satelliteData(id: MoonId): Satellite {
  if (!hasPage(id)) return satellites[id];
  const { properties, orbit } = bodies[id];
  if (!orbit) throw new Error(`Faltan los datos de la órbita de "${id}"`);
  const { meanRadius, orbitalPeriod, orbitalDistance } = properties;
  return { id, properties: { meanRadius, orbitalPeriod, orbitalDistance }, orbit };
}

/** Generado por scripts/fit-orbits.mjs. */
export const MOON_ORBITS = orbitsData as Record<MoonId, MoonOrbit>;

/** Astros con ficha, en el orden en que se muestran, cada uno con sus satélites. */
export const BODY_GROUPS: readonly { id: BodyId; moons: readonly BodyId[] }[] = SUN_AND_PLANETS.map(
  (id) => ({ id, moons: moonsOf(id).filter(hasPage) }),
);

export const BODY_IDS: readonly BodyId[] = BODY_GROUPS.flatMap(({ id, moons }) => [id, ...moons]);
