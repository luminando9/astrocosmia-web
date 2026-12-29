import charon from '../../data/charon.json';
import pluto from '../../data/pluto.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/charon-ground/photo-closer.ktx2?url';
import coarse from '../../assets/charon-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/charon-ground/coarse-normal.ktx2?url';
import distance from '../../assets/charon-ground/distance.bin?url';
import distanceInfo from '../../assets/charon-ground/distance.json';
import farPhoto from '../../assets/charon-ground/photo-far.ktx2?url';
import fine from '../../assets/charon-ground/fine.ktx2?url';
import fineRelief from '../../assets/charon-ground/fine-normal.ktx2?url';
import heights from '../../assets/charon-ground/heights.bin?url';
import info from '../../assets/charon-ground/terrain.json';
import plutoTexture from '../../assets/charon-ground/pluto.webp?url';
import photo from '../../assets/charon-ground/photo.ktx2?url';
import rock from '../../assets/charon-ground/rock.ktx2?url';
import rockRelief from '../../assets/charon-ground/rock-normal.ktx2?url';
import tone from '../../assets/charon-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Cañón de Vulcan Planitia. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: charon.properties.surfaceGravity.value,
  radius: charon.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    informal: 'Vulcan Planitia',
    // Un punto del relieve medido con el que se encajó la foto.
    margin: { metres: 300, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 3.1, pitch: -0.04 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [136, 136, 134], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [128, 128, 127], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [150, 150, 149], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [44, 44, 43] },
      { at: 0.35, colour: [108, 108, 107] },
      { at: 0.65, colour: [154, 154, 151] },
      { at: 1, colour: [193, 193, 190] },
    ],
    distantTone: 0.45,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 2.4, cell: 16, most: 6, reach: 260 },
    ],
    map: tone,
    mapRange: [0.05, 0.85],
    share: { least: 0.08, most: 0.75, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [168, 168, 167], dark: [93, 93, 92] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, pluto.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.8,
    fill: { sky: [150, 150, 152], ground: [163, 163, 161], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // Caronte le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(pluto.properties.meanRadius.value, charon.properties.orbitalDistance.value),
      texture: plutoTexture,
      brightness: 2.4,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=nh-lorri-lor_0299180418',
    'https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_dem_300m',
    'https://science.nasa.gov/photojournal/mountains-craters-and-plains/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Caronte: cañón de Vulcan Planitia',
      description: 'Paseo en 3D junto a un cañón de las llanuras heladas de Caronte, con Plutón en lo alto y relieve recreado a partir de una foto de New Horizons.',
      sceneLabel: 'Terreno 3D recreado de Caronte junto a un cañón',
      back: 'Volver a Caronte',
      notice: 'Formas lejanas: calculadas a partir de una foto. Todo lo que tienes cerca: inventado.',
      about: [
        'Llanura de Vulcan Planitia, de hielo de agua, cerca de uno de los cañones sinuosos que la cruzan, que queda al sur. La sonda New Horizons la fotografió el 14 de julio de 2015. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'En lo grande, el relieve es el del USGS, medido con un punto cada 300 metros. Lo menor lo hemos calculado para este sitio con el brillo y las sombras de la foto: es una estimación que nadie ha publicado. La posición que da la foto y la del relieve no coincidían: la hemos movido unos 27 kilómetros, hasta que cráteres y cañones caen juntos.',
        'La foto tiene unos 157 metros por píxel. El relieve calculado tiene más detalle hasta unos 7 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 190 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 14 de julio de 2015, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Plutón está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen lor_0299180418 de la sonda New Horizons. NASA/Johns Hopkins APL/Southwest Research Institute, archivo PDS',
        'Relieve: mapa global de 300 m, de Schenk y otros autores (2018). USGS/NASA/New Horizons. Interpolado y completado',
        'Descripción de la zona: «Mountains, Craters and Plains». NASA/JPL',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Charon: canyon in Vulcan Planitia',
      description: '3D walk beside a canyon in the icy plains of Charon, with Pluto high in the sky and relief recreated from a New Horizons photograph.',
      sceneLabel: 'Recreated 3D terrain of Charon beside a canyon',
      back: 'Back to Charon',
      notice: 'Distant shapes: calculated from a photograph. Everything near you: invented.',
      about: [
        'A plain of water ice in Vulcan Planitia, near one of the winding canyons that cross it, to the south. The New Horizons spacecraft photographed it on 14 July 2015. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'At large scale, the relief is that of the USGS, measured with a point every 300 metres. We calculated smaller shapes for this site from the brightness and shadows of the photograph: it is an estimate that nobody has published. The position given by the photograph and that of the relief did not match: we moved it about 27 kilometres, until craters and canyons fall together.',
        'The photograph has about 157 metres per pixel. The calculated relief is more detailed out to about 7 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 190 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 14 July 2015, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Pluto is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image lor_0299180418 from the New Horizons spacecraft. NASA/Johns Hopkins APL/Southwest Research Institute, PDS archive',
        'Relief: global 300 m map, by Schenk and other authors (2018). USGS/NASA/New Horizons. Interpolated and completed',
        'Description of the area: “Mountains, Craters and Plains”. NASA/JPL',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Charon : canyon de Vulcan Planitia',
      description: 'Promenade en 3D près d’un canyon des plaines glacées de Charon, avec Pluton haut dans le ciel et un relief recréé à partir d’une photo de New Horizons.',
      sceneLabel: 'Terrain 3D recréé de Charon près d’un canyon',
      back: 'Retour à Charon',
      notice: 'Formes lointaines : calculées à partir d’une photo. Tout ce qui est près de vous : inventé.',
      about: [
        'Une plaine de glace d’eau de Vulcan Planitia, près de l’un des canyons sinueux qui la traversent, au sud. La sonde New Horizons l’a photographiée le 14 juillet 2015. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'À grande échelle, le relief est celui de l’USGS, mesuré avec un point tous les 300 mètres. Nous avons calculé les formes plus petites pour ce site à partir de la luminosité et des ombres de la photo : c’est une estimation que personne n’a publiée. La position donnée par la photo et celle du relief ne coïncidaient pas : nous l’avons décalée d’environ 27 kilomètres, jusqu’à faire correspondre cratères et canyons.',
        'La photo a environ 157 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 7 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 190 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 14 juillet 2015, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Pluton est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image lor_0299180418 de la sonde New Horizons. NASA/Johns Hopkins APL/Southwest Research Institute, archives PDS',
        'Relief : carte globale de 300 m, de Schenk et d’autres auteurs (2018). USGS/NASA/New Horizons. Interpolé et complété',
        'Description de la zone : « Mountains, Craters and Plains ». NASA/JPL',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
