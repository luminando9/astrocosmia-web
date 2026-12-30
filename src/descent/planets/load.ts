import type { Planet, CentreBody } from './planet';

/** Un archivo por planeta sin suelo. Cada uno se carga solo al entrar en su página. */
const FILES = {
  jupiter: () => import('./jupiter'),
  saturn: () => import('./saturn'),
  uranus: () => import('./uranus'),
  neptune: () => import('./neptune'),
} satisfies Record<string, () => Promise<{ planet: Planet }>>;

/** Astros rocosos con viaje al centro. */
const rocky = async (data: Promise<{ default: unknown }>) => {
  const { fromLayers } = await import('./rocky');
  return { planet: fromLayers((await data).default) };
};

const CENTRE_FILES = {
  sun: () => import('./sun.ts'),
  ariel: () => rocky(import('../../data/ariel.json')),
  callisto: () => rocky(import('../../data/callisto.json')),
  charon: () => rocky(import('../../data/charon.json')),
  deimos: () => rocky(import('../../data/deimos.json')),
  dione: () => rocky(import('../../data/dione.json')),
  enceladus: () => rocky(import('../../data/enceladus.json')),
  europa: () => rocky(import('../../data/europa.json')),
  ganymede: () => rocky(import('../../data/ganymede.json')),
  iapetus: () => rocky(import('../../data/iapetus.json')),
  io: () => rocky(import('../../data/io.json')),
  mars: () => rocky(import('../../data/mars.json')),
  mercury: () => rocky(import('../../data/mercury.json')),
  mimas: () => rocky(import('../../data/mimas.json')),
  miranda: () => rocky(import('../../data/miranda.json')),
  moon: () => rocky(import('../../data/moon.json')),
  oberon: () => rocky(import('../../data/oberon.json')),
  phobos: () => rocky(import('../../data/phobos.json')),
  pluto: () => rocky(import('../../data/pluto.json')),
  rhea: () => rocky(import('../../data/rhea.json')),
  tethys: () => rocky(import('../../data/tethys.json')),
  titan: () => rocky(import('../../data/titan.json')),
  titania: () => rocky(import('../../data/titania.json')),
  triton: () => rocky(import('../../data/triton.json')),
  umbriel: () => rocky(import('../../data/umbriel.json')),
  venus: () => rocky(import('../../data/venus.json')),
  earth: () => import('./earth'),
} satisfies Record<string, () => Promise<{ planet: CentreBody }>>;

/** Planeta que tiene página para bajar por su atmósfera. */
export type PlanetId = keyof typeof FILES;

export const PLANET_IDS = Object.keys(FILES) as PlanetId[];
export const isDescent = (id: string): id is PlanetId => id in FILES;
export const loadPlanet = async (id: PlanetId): Promise<Planet> => (await FILES[id]()).planet;

export type CentreId = keyof typeof CENTRE_FILES;
export const CENTRE_IDS = Object.keys(CENTRE_FILES) as CentreId[];
export const hasCentreJourney = (id: string): id is CentreId => id in CENTRE_FILES;

export const loadDestination = async (id: PlanetId | CentreId): Promise<Planet | CentreBody> =>
  hasCentreJourney(id) ? (await CENTRE_FILES[id]()).planet : loadPlanet(id);
