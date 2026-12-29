import { parseBody } from '../schema/body';
import orbitsData from '../scene/moon-orbits.json';
import type { MoonOrbit } from '../scene/orbits';
import arielData from './ariel.json';
import callistoData from './callisto.json';
import charonData from './charon.json';
import deimosData from './deimos.json';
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
import mirandaData from './miranda.json';
import moonData from './moon.json';
import neptuneData from './neptune.json';
import oberonData from './oberon.json';
import phobosData from './phobos.json';
import plutoData from './pluto.json';
import rheaData from './rhea.json';
import saturnData from './saturn.json';
import sunData from './sun.json';
import tethysData from './tethys.json';
import titanData from './titan.json';
import titaniaData from './titania.json';
import tritonData from './triton.json';
import umbrielData from './umbriel.json';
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
  phobos: parseBody(phobosData, 'phobos'),
  deimos: parseBody(deimosData, 'deimos'),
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
  miranda: parseBody(mirandaData, 'miranda'),
  ariel: parseBody(arielData, 'ariel'),
  umbriel: parseBody(umbrielData, 'umbriel'),
  titania: parseBody(titaniaData, 'titania'),
  oberon: parseBody(oberonData, 'oberon'),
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

/** Satélites que se dibujan junto a cada planeta, del más cercano al más lejano. */
const MOONS = {
  earth: ['moon'],
  mars: ['phobos', 'deimos'],
  jupiter: ['io', 'europa', 'ganymede', 'callisto'],
  saturn: ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus'],
  uranus: ['miranda', 'ariel', 'umbriel', 'titania', 'oberon'],
  neptune: ['triton'],
  pluto: ['charon'],
} as const satisfies Partial<Record<BodyId, readonly BodyId[]>>;

export type MoonId = (typeof MOONS)[keyof typeof MOONS][number];

/** Planetas sin satélites naturales conocidos. */
export const MOONLESS: readonly BodyId[] = ['mercury', 'venus'];

export const moonsOf = (id: BodyId): readonly MoonId[] =>
  id in MOONS ? MOONS[id as keyof typeof MOONS] : [];

/** Generado por scripts/fit-orbits.mjs. */
export const MOON_ORBITS = orbitsData as Record<MoonId, MoonOrbit>;

/** Astros en el orden en que se muestran, cada uno con sus satélites. */
export const BODY_GROUPS: readonly { id: BodyId; moons: readonly BodyId[] }[] = SUN_AND_PLANETS.map(
  (id) => ({ id, moons: moonsOf(id) }),
);

export const BODY_IDS: readonly BodyId[] = BODY_GROUPS.flatMap(({ id, moons }) => [id, ...moons]);
