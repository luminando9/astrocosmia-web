import type { BodyId } from './index';

const EARTH_OBSERVATORY = 'https://science.nasa.gov/earth/earth-observatory';

/** Origen de las imágenes de cada astro. */
export const IMAGE_SOURCES = {
  earth: {
    surface: `${EARTH_OBSERVATORY}/blue-marble-next-generation/base-topography-bathymetry/`,
    clouds: `${EARTH_OBSERVATORY}/the-blue-marble-true-color-global-imagery-at-1km-resolution/`,
    relief: `${EARTH_OBSERVATORY}/blue-marble-next-generation/topography-bathymetry-maps/`,
  },
  moon: {
    surface: 'https://svs.gsfc.nasa.gov/4720/',
    relief: 'https://svs.gsfc.nasa.gov/4720/',
  },
  mars: {
    surface: 'https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m',
    relief: 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html',
  },
} satisfies Record<BodyId, Record<string, string>>;

/** Estudio que matiza lo que se dibuja en el corte interior. */
export const LAYERS_NOTE_SOURCES: Partial<Record<BodyId, { label: string; url: string }>> = {
  moon: {
    label: 'Weber et al. (2011), Science',
    url: 'https://doi.org/10.1126/science.1199375',
  },
  mars: { label: 'Bi et al. (2025), Nature', url: 'https://doi.org/10.1038/s41586-025-09361-9' },
};
