import type { BodyId } from './index';

const EARTH_OBSERVATORY = 'https://science.nasa.gov/earth/earth-observatory';
const ASTROPEDIA = 'https://astrogeology.usgs.gov/search/map';
const JPL_MAPS = 'https://space.jpl.nasa.gov/tmaps';
const NASA_IMAGE_POLICY = 'https://www.nasa.gov/nasa-brand-center/images-and-media/';
const JPL_IMAGE_POLICY = 'https://www.jpl.nasa.gov/jpl-image-use-policy/';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';

/** Origen de las imágenes de cada astro. `licence` son sus condiciones de uso, si hay que enlazarlas. */
export const IMAGE_SOURCES = {
  sun: { surface: 'https://sdo.gsfc.nasa.gov/data/', licence: 'https://sdo.gsfc.nasa.gov/data/rules.php' },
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
    licence: NASA_IMAGE_POLICY,
  },
  moon: {
    surface: 'https://svs.gsfc.nasa.gov/4720/',
    relief: 'https://svs.gsfc.nasa.gov/4720/',
    licence: NASA_IMAGE_POLICY,
  },
  mars: {
    surface: `${ASTROPEDIA}/mars_viking_colorized_global_mosaic_232m`,
    relief: 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html',
  },
  phobos: {
    surface: `${ASTROPEDIA}/phobos_viking_global_mosaic_5m`,
    shape: 'https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/',
    licence: NASA_IMAGE_POLICY,
  },
  deimos: {
    surface:
      'https://planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mars/deimos_simp_cyl.map&service=WMS&request=GetCapabilities',
    shape: 'https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/',
    licence: NASA_IMAGE_POLICY,
  },
  jupiter: {
    surface: 'https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/',
    licence: JPL_IMAGE_POLICY,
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
    licence: CC_BY,
  },
  mimas: {
    surface: 'https://science.nasa.gov/photojournal/mimas-global-map-june-2017/',
    licence: JPL_IMAGE_POLICY,
  },
  enceladus: { surface: `${ASTROPEDIA}/enceladus-cassini-global-mosaic-100m-schenk` },
  tethys: { surface: `${ASTROPEDIA}/tethys_cassini_global_mosaic_293m` },
  dione: { surface: `${ASTROPEDIA}/dione_cassini_voyager_global_mosaic_154m` },
  rhea: { surface: `${ASTROPEDIA}/rhea_cassini_voyager_global_mosaic_417m` },
  titan: {
    surface: 'https://science.nasa.gov/photojournal/titan-global-map-june-2015/',
    licence: JPL_IMAGE_POLICY,
  },
  iapetus: { surface: `${ASTROPEDIA}/iapetus_cassini_voyager_global_mosaic_803m` },
  uranus: {
    surface: 'https://archive.stsci.edu/hlsp/opal/opal-uranus-cycle-29',
    colour: 'https://doi.org/10.1093/mnras/stad3761',
    rings: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranringfact.html',
    licence: CC_BY,
  },
  miranda: { surface: `${JPL_MAPS}/uranus.html`, licence: JPL_IMAGE_POLICY },
  ariel: { surface: `${JPL_MAPS}/uranus.html`, licence: JPL_IMAGE_POLICY },
  umbriel: { surface: `${JPL_MAPS}/uranus.html`, licence: JPL_IMAGE_POLICY },
  titania: { surface: `${JPL_MAPS}/uranus.html`, licence: JPL_IMAGE_POLICY },
  oberon: { surface: `${JPL_MAPS}/uranus.html`, licence: JPL_IMAGE_POLICY },
  neptune: {
    surface: 'https://archive.stsci.edu/hlsp/opal/opal-neptune-cycle-26',
    colour: 'https://doi.org/10.1093/mnras/stad3761',
    rings: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/nepringfact.html',
    licence: CC_BY,
  },
  triton: {
    surface: `${ASTROPEDIA}/triton_voyager_2_global_color_mosaic_600m`,
    colour: 'https://science.nasa.gov/photojournal/global-color-mosaic-of-triton/',
  },
  pluto: {
    surface: 'https://science.nasa.gov/photojournal/pluto-color-map/',
    detail: `${ASTROPEDIA}/pluto_new_horizons_lorri_mvic_global_mosaic_300m`,
    colour: 'https://science.nasa.gov/resource/true-colors-of-pluto/',
    relief: `${ASTROPEDIA}/pluto_new_horizons_lorri_mvic_global_dem_300m`,
    licence: NASA_IMAGE_POLICY,
  },
  charon: {
    surface: `${ASTROPEDIA}/charon_new_horizons_lorri_mvic_global_mosaic_300m`,
    relief: `${ASTROPEDIA}/charon_new_horizons_lorri_mvic_global_dem_300m`,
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
  phobos: {
    label: 'Murchie et al. (2013), LPSC',
    url: 'https://ntrs.nasa.gov/citations/20130010070',
  },
  deimos: {
    label: 'Murchie et al. (2013), LPSC',
    url: 'https://ntrs.nasa.gov/citations/20130010070',
  },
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
  mimas: {
    label: 'Neveu & Rhoden (2019), Nature Astronomy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6662725/',
  },
  enceladus: {
    label: 'Beuthe et al. (2016), GRL',
    url: 'https://arxiv.org/abs/1610.00548',
  },
  tethys: {
    label: 'Neveu & Rhoden (2019), Nature Astronomy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6662725/',
  },
  dione: {
    label: 'Beuthe et al. (2016), GRL',
    url: 'https://arxiv.org/abs/1610.00548',
  },
  rhea: {
    label: 'Neveu & Rhoden (2019), Nature Astronomy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6662725/',
  },
  titan: {
    label: 'Petricca et al. (2025), Nature',
    url: 'https://doi.org/10.1038/s41586-025-09818-x',
  },
  iapetus: {
    label: 'Castillo-Rogez et al. (2007), Icarus',
    url: 'https://doi.org/10.1016/j.icarus.2007.02.018',
  },
  uranus: { label: 'Militzer (2024), PNAS', url: 'https://doi.org/10.1073/pnas.2403981121' },
  miranda: {
    label: 'Castillo-Rogez et al. (2023), JGR Planets',
    url: 'https://doi.org/10.1029/2022JE007432',
  },
  ariel: {
    label: 'Castillo-Rogez et al. (2023), JGR Planets',
    url: 'https://doi.org/10.1029/2022JE007432',
  },
  umbriel: {
    label: 'Castillo-Rogez et al. (2023), JGR Planets',
    url: 'https://doi.org/10.1029/2022JE007432',
  },
  titania: {
    label: 'Castillo-Rogez et al. (2023), JGR Planets',
    url: 'https://doi.org/10.1029/2022JE007432',
  },
  oberon: {
    label: 'Castillo-Rogez et al. (2023), JGR Planets',
    url: 'https://doi.org/10.1029/2022JE007432',
  },
  pluto: {
    label: 'McKinnon et al. (2021)',
    url: 'https://arxiv.org/abs/2011.14030',
  },
  neptune: { label: 'Militzer (2024), PNAS', url: 'https://doi.org/10.1073/pnas.2403981121' },
  triton: { label: 'He et al. (2026)', url: 'https://arxiv.org/abs/2608.29784' },
  charon: { label: 'Bagheri et al. (2022), Icarus', url: 'https://arxiv.org/abs/2109.13206' },
};

/** Origen de los datos de la página para caminar por Marte. */
export const SURFACE_SOURCES = {
  elevation: `${ASTROPEDIA}/mars_msl_gale_merged_dem_1m`,
  photo: `${ASTROPEDIA}/mars_msl_gale_merged_orthophoto_mosaic_25cm`,
  route: 'https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json',
  selfPortrait: 'https://science.nasa.gov/photojournal/curiosity-self-portrait-at-murray-buttes/',
  panorama: 'https://science.nasa.gov/photojournal/rovers-panorama-taken-amid-murray-buttes-on-mars/',
  jplPolicy: 'https://www.jpl.nasa.gov/jpl-image-use-policy/',
  msssPolicy: 'https://www.msss.com/policies/index.html',
};
