import type { BodyId } from './index';

const EARTH_OBSERVATORY = 'https://science.nasa.gov/earth/earth-observatory';
const ASTROPEDIA = 'https://astrogeology.usgs.gov/search/map';

/** Origen de las imágenes de cada astro. */
export const IMAGE_SOURCES = {
  sun: { surface: 'https://sdo.gsfc.nasa.gov/data/' },
  mercury: {
    surface: `${ASTROPEDIA}/mercury_messenger_mdis_global_basemap_bdr_166m`,
    relief: `${ASTROPEDIA}/mercury_messenger_global_dem_665m`,
  },
  venus: {
    surface: `${ASTROPEDIA}/venus_magellan_global_c3_mdir_synthetic_color_mosaic_4641m`,
    relief: `${ASTROPEDIA}/venus_magellan_global_topography_4641m`,
  },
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
    surface: `${ASTROPEDIA}/mars_viking_colorized_global_mosaic_232m`,
    relief: 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html',
  },
  jupiter: {
    surface: 'https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/',
  },
  io: { surface: `${ASTROPEDIA}/io_galileo_ssi_voyager_color_merged_global_mosaic_1km` },
  europa: {
    surface: `${ASTROPEDIA}/europa_voyager_galileo_ssi_global_mosaic_500m`,
    colour: 'https://science.nasa.gov/photojournal/pj-europa-global-views-in-natural-and-enhanced-colors/',
  },
  ganymede: {
    surface: `${ASTROPEDIA}/ganymede_voyager_galileo_ssi_global_mosaic_1km`,
    colour: 'https://photojournal.jpl.nasa.gov/catalog/PIA00716',
  },
  callisto: {
    surface: `${ASTROPEDIA}/callisto_galileo_voyager_global_mosaic_1km`,
    colour: 'https://photojournal.jpl.nasa.gov/catalog/PIA01299',
  },
  saturn: {
    surface: 'https://archive.stsci.edu/hlsp/opal/opal-saturn-cycle-32',
    rings: 'https://science.nasa.gov/photojournal/a-full-sweep-of-saturns-rings/',
  },
  uranus: {
    surface: 'https://archive.stsci.edu/hlsp/opal/opal-uranus-cycle-29',
    colour: 'https://doi.org/10.1093/mnras/stad3761',
    rings: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranringfact.html',
  },
  neptune: {
    surface: 'https://archive.stsci.edu/hlsp/opal/opal-neptune-cycle-26',
    colour: 'https://doi.org/10.1093/mnras/stad3761',
    rings: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/nepringfact.html',
  },
  pluto: {
    surface: 'https://science.nasa.gov/photojournal/pluto-color-map/',
    colour: 'https://science.nasa.gov/resource/true-colors-of-pluto/',
    relief: `${ASTROPEDIA}/pluto_new_horizons_lorri_mvic_global_dem_300m`,
  },
} satisfies Record<BodyId, Record<string, string>>;

/** Estudio que matiza lo que se dibuja en el corte interior. */
export const LAYERS_NOTE_SOURCES: Partial<Record<BodyId, { label: string; url: string }>> = {
  sun: {
    label: 'Christensen-Dalsgaard et al. (1996), Science',
    url: 'https://doi.org/10.1126/science.272.5266.1286',
  },
  mercury: {
    label: 'Genova et al. (2019), GRL',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6662718/',
  },
  venus: { label: 'Shah et al. (2022), ApJ', url: 'https://doi.org/10.3847/1538-4357/ac410d' },
  moon: {
    label: 'Weber et al. (2011), Science',
    url: 'https://doi.org/10.1126/science.1199375',
  },
  mars: { label: 'Bi et al. (2025), Nature', url: 'https://doi.org/10.1038/s41586-025-09361-9' },
  jupiter: {
    label: 'Militzer & Hubbard (2024), Icarus',
    url: 'https://doi.org/10.1016/j.icarus.2024.115955',
  },
  io: {
    label: 'Anderson et al. (2001), JGR Planets',
    url: 'https://doi.org/10.1029/2000JE001367',
  },
  europa: { label: 'Vance et al. (2018), JGR Planets', url: 'https://doi.org/10.1002/2017JE005341' },
  ganymede: { label: 'Vance et al. (2018), JGR Planets', url: 'https://doi.org/10.1002/2017JE005341' },
  callisto: {
    label: 'Kuskov & Kronrod (2005), Icarus',
    url: 'https://doi.org/10.1016/j.icarus.2005.04.014',
  },
  saturn: {
    label: 'Mankovich & Fuller (2021), Nature Astronomy',
    url: 'https://doi.org/10.1038/s41550-021-01448-3',
  },
  uranus: { label: 'Militzer (2024), PNAS', url: 'https://doi.org/10.1073/pnas.2403981121' },
  pluto: {
    label: 'McKinnon et al. (2021)',
    url: 'https://arxiv.org/abs/2011.14030',
  },
  neptune: { label: 'Militzer (2024), PNAS', url: 'https://doi.org/10.1073/pnas.2403981121' },
};
