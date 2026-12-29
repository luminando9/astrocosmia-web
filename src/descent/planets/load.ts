import type { Planet } from './planet';

/** Un archivo por planeta sin suelo. Cada uno se carga solo al entrar en su página. */
const FILES = {
  jupiter: () => import('./jupiter'),
  saturn: () => import('./saturn'),
  uranus: () => import('./uranus'),
  neptune: () => import('./neptune'),
} satisfies Record<string, () => Promise<{ planet: Planet }>>;

/** Planeta que tiene página para bajar por su atmósfera. */
export type PlanetId = keyof typeof FILES;

export const PLANET_IDS = Object.keys(FILES) as PlanetId[];
export const isDescent = (id: string): id is PlanetId => id in FILES;
export const loadPlanet = async (id: PlanetId): Promise<Planet> => (await FILES[id]()).planet;
