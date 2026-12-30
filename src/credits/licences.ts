import type { BodyId } from '../data';
import type { IMAGE_SOURCES } from '../data/sources';
import type { CentreId, PlanetId } from '../descent/planets/load';
import type { PlaceId } from '../surface/places/load';

/**
 * Condiciones de cada fuente, comprobadas en su página el 30 de diciembre de 2026.
 * `reference`: no se usa la obra, solo su información. `unconfirmed`: la fuente no indica ninguna licencia.
 */
export const LICENCE_URLS = {
  publicDomain: null,
  open: null,
  nasa: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
  jpl: 'https://www.jpl.nasa.gov/jpl-image-use-policy/',
  sdo: 'https://sdo.gsfc.nasa.gov/data/rules.php',
  msss: 'https://www.msss.com/policies/index.html',
  lroc: 'https://lroc.im-ldi.com/about/terms',
  ccBy: 'https://creativecommons.org/licenses/by/4.0/',
  cc0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  polyHaven: 'https://polyhaven.com/license',
  naip: 'https://registry.opendata.aws/naip/',
  prem: 'https://resolver.caltech.edu/CaltechBOOK:1989.001',
  reference: null,
  unconfirmed: null,
} as const;

export type LicenceId = keyof typeof LICENCE_URLS;

type ImageLicences = {
  [Body in BodyId]: Record<Exclude<keyof (typeof IMAGE_SOURCES)[Body], 'licence'>, LicenceId>;
};

/** De las imágenes de cada globo. Los enlaces están en `IMAGE_SOURCES`, y los autores, en sus textos. */
export const IMAGE_LICENCES: ImageLicences = {
  sun: { surface: 'sdo' },
  mercury: { surface: 'open', relief: 'open' },
  venus: { surface: 'publicDomain', relief: 'publicDomain' },
  earth: { surface: 'nasa', clouds: 'nasa', relief: 'nasa' },
  moon: { surface: 'nasa', relief: 'nasa' },
  mars: { surface: 'publicDomain', relief: 'nasa' },
  phobos: { surface: 'publicDomain', shape: 'unconfirmed' },
  deimos: { surface: 'unconfirmed', shape: 'unconfirmed' },
  jupiter: { surface: 'jpl' },
  io: { surface: 'publicDomain' },
  europa: { surface: 'open', colour: 'reference' },
  ganymede: { surface: 'publicDomain', colour: 'reference' },
  callisto: { surface: 'publicDomain', colour: 'reference' },
  saturn: { surface: 'ccBy', rings: 'jpl' },
  mimas: { surface: 'jpl' },
  enceladus: { surface: 'open' },
  tethys: { surface: 'publicDomain' },
  dione: { surface: 'publicDomain' },
  rhea: { surface: 'publicDomain' },
  titan: { surface: 'jpl' },
  iapetus: { surface: 'publicDomain' },
  uranus: { surface: 'ccBy', colour: 'reference', rings: 'reference' },
  miranda: { surface: 'jpl' },
  ariel: { surface: 'jpl' },
  umbriel: { surface: 'jpl' },
  titania: { surface: 'jpl' },
  oberon: { surface: 'jpl' },
  neptune: { surface: 'ccBy', colour: 'reference', rings: 'reference' },
  triton: { surface: 'publicDomain', colour: 'reference' },
  pluto: { surface: 'nasa', detail: 'open', colour: 'reference', relief: 'open' },
  charon: { surface: 'open', relief: 'open' },
};

/** De las fuentes de cada superficie, en el orden de `sources`. */
export const PLACE_LICENCES: Record<PlaceId, readonly LicenceId[]> = {
  mercury: ['ccBy', 'nasa', 'open'],
  venus: ['publicDomain', 'reference', 'reference', 'reference', 'reference'],
  earth: ['publicDomain', 'naip', 'polyHaven', 'polyHaven', 'polyHaven', 'reference'],
  moon: ['lroc', 'lroc', 'publicDomain', 'nasa', 'nasa', 'nasa', 'reference'],
  mars: ['open', 'open', 'msss', 'msss', 'reference'],
  phobos: ['unconfirmed', 'publicDomain', 'reference'],
  deimos: ['unconfirmed', 'unconfirmed', 'reference'],
  io: ['nasa', 'reference'],
  europa: ['cc0', 'cc0', 'reference'],
  ganymede: ['nasa', 'reference'],
  callisto: ['nasa', 'reference'],
  mimas: ['nasa', 'unconfirmed'],
  enceladus: ['open', 'nasa'],
  tethys: ['nasa'],
  dione: ['nasa'],
  rhea: ['nasa'],
  titan: ['reference', 'reference', 'reference', 'reference'],
  iapetus: ['nasa', 'reference'],
  miranda: ['nasa', 'reference', 'reference'],
  ariel: ['nasa', 'reference', 'reference'],
  umbriel: ['nasa', 'reference', 'reference'],
  titania: ['nasa', 'reference', 'reference'],
  oberon: ['nasa', 'reference', 'reference'],
  triton: ['nasa', 'reference', 'reference'],
  pluto: ['nasa', 'reference', 'reference', 'reference'],
  charon: ['nasa', 'open', 'reference'],
};

/** Tablas de datos de los descensos que se incluyen en la web, por su puesto en `sources`. Lo demás es `reference`. */
export const TABLE_LICENCES: Partial<Record<PlanetId | CentreId, Readonly<Record<number, LicenceId>>>> = {
  sun: { 0: 'unconfirmed' },
  earth: { 0: 'prem' },
  jupiter: { 0: 'unconfirmed', 5: 'ccBy' },
  saturn: { 0: 'unconfirmed', 4: 'ccBy' },
  uranus: { 0: 'unconfirmed', 4: 'ccBy' },
  neptune: { 0: 'unconfirmed', 5: 'ccBy' },
};
