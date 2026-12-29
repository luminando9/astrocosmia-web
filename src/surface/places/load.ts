import type { Place } from './place';

/** Un archivo por lugar. Cada uno se carga solo al entrar en su página. */
const FILES = {
  mercury: () => import('./mercury'),
  venus: () => import('./venus'),
  earth: () => import('./earth'),
  moon: () => import('./moon'),
  mars: () => import('./mars'),
  phobos: () => import('./phobos'),
  deimos: () => import('./deimos'),
  io: () => import('./io'),
  europa: () => import('./europa'),
  ganymede: () => import('./ganymede'),
  callisto: () => import('./callisto'),
  mimas: () => import('./mimas'),
  enceladus: () => import('./enceladus'),
  tethys: () => import('./tethys'),
  dione: () => import('./dione'),
  rhea: () => import('./rhea'),
  titan: () => import('./titan'),
  iapetus: () => import('./iapetus'),
  miranda: () => import('./miranda'),
  ariel: () => import('./ariel'),
  umbriel: () => import('./umbriel'),
  titania: () => import('./titania'),
  oberon: () => import('./oberon'),
  triton: () => import('./triton'),
  pluto: () => import('./pluto'),
  charon: () => import('./charon'),
} satisfies Record<string, () => Promise<{ place: Place }>>;

/** Astro que tiene página para explorar su superficie. */
export type PlaceId = keyof typeof FILES;

export const PLACE_IDS = Object.keys(FILES) as PlaceId[];
export const isPlace = (id: string): id is PlaceId => id in FILES;
export const loadPlace = async (id: PlaceId): Promise<Place> => (await FILES[id]()).place;
