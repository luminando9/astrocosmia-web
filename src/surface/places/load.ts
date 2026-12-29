import type { Place } from './place';

/** Un archivo por lugar. Cada uno se carga solo al entrar en su página. */
const FILES = {
  mercury: () => import('./mercury'),
  venus: () => import('./venus'),
  earth: () => import('./earth'),
  moon: () => import('./moon'),
  mars: () => import('./mars'),
} satisfies Record<string, () => Promise<{ place: Place }>>;

/** Astro que tiene página para explorar su superficie. */
export type PlaceId = keyof typeof FILES;

export const PLACE_IDS = Object.keys(FILES) as PlaceId[];
export const isPlace = (id: string): id is PlaceId => id in FILES;
export const loadPlace = async (id: PlaceId): Promise<Place> => (await FILES[id]()).place;
