import type { BodyId } from '../data';

export const PLANET_DOT_COLORS = {
  sun: '#c4a46d',
  mercury: '#a99b8d',
  venus: '#c4aa7d',
  earth: '#6f9db5',
  mars: '#b87469',
  jupiter: '#ad9079',
  saturn: '#b5a56f',
  uranus: '#6faaa2',
  neptune: '#718bb3',
} satisfies Partial<Record<BodyId, string>>;

type PlanetDotId = keyof typeof PLANET_DOT_COLORS;

export function isPlanetDot(id: BodyId): id is PlanetDotId {
  return Object.prototype.hasOwnProperty.call(PLANET_DOT_COLORS, id);
}
