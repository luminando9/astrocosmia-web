import type { Planet, RockyBody } from './planet';

/** Un archivo por planeta sin suelo. Cada uno se carga solo al entrar en su página. */
const FILES = {
  jupiter: () => import('./jupiter'),
  saturn: () => import('./saturn'),
  uranus: () => import('./uranus'),
  neptune: () => import('./neptune'),
} satisfies Record<string, () => Promise<{ planet: Planet }>>;

/** Astros rocosos con viaje al centro. */
const ROCKY_FILES = {
  earth: () => import('./earth'),
} satisfies Record<string, () => Promise<{ planet: RockyBody }>>;

/** Planeta que tiene página para bajar por su atmósfera. */
export type PlanetId = keyof typeof FILES;

export const PLANET_IDS = Object.keys(FILES) as PlanetId[];
export const isDescent = (id: string): id is PlanetId => id in FILES;
export const loadPlanet = async (id: PlanetId): Promise<Planet> => (await FILES[id]()).planet;

export type RockyId = keyof typeof ROCKY_FILES;
export const ROCKY_IDS = Object.keys(ROCKY_FILES) as RockyId[];
export const isRocky = (id: string): id is RockyId => id in ROCKY_FILES;

export const loadDestination = async (id: PlanetId | RockyId): Promise<Planet | RockyBody> =>
  isRocky(id) ? (await ROCKY_FILES[id]()).planet : loadPlanet(id);
