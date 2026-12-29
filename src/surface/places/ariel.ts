import ariel from '../../data/ariel.json';
import sun from '../../data/sun.json';
import uranus from '../../data/uranus.json';
import closerPhoto from '../../assets/ariel-ground/photo-closer.ktx2?url';
import coarse from '../../assets/ariel-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/ariel-ground/coarse-normal.ktx2?url';
import distance from '../../assets/ariel-ground/distance.bin?url';
import distanceInfo from '../../assets/ariel-ground/distance.json';
import farPhoto from '../../assets/ariel-ground/photo-far.ktx2?url';
import fine from '../../assets/ariel-ground/fine.ktx2?url';
import fineRelief from '../../assets/ariel-ground/fine-normal.ktx2?url';
import heights from '../../assets/ariel-ground/heights.bin?url';
import info from '../../assets/ariel-ground/terrain.json';
import uranusTexture from '../../assets/ariel-ground/uranus.webp?url';
import photo from '../../assets/ariel-ground/photo.ktx2?url';
import rock from '../../assets/ariel-ground/rock.ktx2?url';
import rockRelief from '../../assets/ariel-ground/rock-normal.ktx2?url';
import tone from '../../assets/ariel-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Fondo de Korrigan Chasma. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: ariel.properties.surfaceGravity.value,
  radius: ariel.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Korrigan Chasma', id: 3093 },
    // Un píxel de la foto.
    margin: { metres: 1200, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 0.3, pitch: 0.08 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [172, 168, 162], scale: 0.5, texture: fine, relief: fineRelief },
      coarse: { colour: [164, 160, 155], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [182, 179, 174], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [56, 54, 53] },
      { at: 0.35, colour: [138, 134, 130] },
      { at: 0.65, colour: [194, 190, 183] },
      { at: 1, colour: [244, 239, 230] },
    ],
    distantTone: 0.5,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 2.4, cell: 16, most: 6, reach: 260 },
    ],
    map: tone,
    mapRange: [0.05, 0.85],
    share: { least: 0.05, most: 0.75, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [204, 200, 195], dark: [113, 111, 108] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.8,
    fill: { sky: [150, 150, 152], ground: [206, 202, 194], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(uranus.properties.meanRadius.value, ariel.properties.orbitalDistance.value),
      texture: uranusTexture,
      brightness: 1.8,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684539',
    'https://science.nasa.gov/photojournal/ariel-highest-resolution-color-picture/',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Ariel: fondo de Korrigan Chasma',
      description: 'Paseo en 3D por el fondo recreado de un gran valle de Ariel, con Urano en el cielo.',
      sceneLabel: 'Terreno 3D recreado de un valle de Ariel, con Urano en el cielo',
      back: 'Volver a Ariel',
      notice: 'Relieve, suelo cercano y piedras: inventados. De la foto solo sale el tono general.',
      about: [
        'Korrigan Chasma, un sistema de valles de 365 kilómetros. Según la NASA, son bloques hundidos entre fallas, y materiales más jóvenes rellenan en parte los mayores. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'La única sonda que ha pasado por aquí es la Voyager 2, y en su foto cada píxel mide unos 1,2 kilómetros: todo el paseo cabe en uno. Por eso el relieve es inventado. Recuerda a esa descripción: un fondo casi liso entre dos paredes. La anchura, la dirección y la altura de las paredes son elegidas.',
        'El tono general sigue la foto. Las manchas pequeñas, las texturas, las piedras, los cráteres y los colores son inventados.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 24 de enero de 1986, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Urano está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C2684539 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de la zona: «Ariel - Highest Resolution Color Picture». NASA/JPL',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Ariel: floor of Korrigan Chasma',
      description: '3D walk along the recreated floor of a great valley on Ariel, with Uranus in the sky.',
      sceneLabel: 'Recreated 3D terrain of a valley on Ariel, with Uranus in the sky',
      back: 'Back to Ariel',
      notice: 'Relief, nearby ground and stones: invented. Only the general tone comes from the photograph.',
      about: [
        'Korrigan Chasma, a system of valleys 365 kilometres long. According to NASA, they are blocks that sank between faults, and younger deposits partly fill the largest ones. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'Voyager 2 is the only spacecraft that has passed by, and in its photograph each pixel measures about 1.2 kilometres: the whole walk fits in one. That is why the relief is invented. It recalls that description: an almost smooth floor between two walls. The width, the direction and the height of the walls are chosen.',
        'The general tone follows the photograph. The small patches, textures, stones, craters and colours are invented.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 24 January 1986, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Uranus is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image C2684539 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of the area: “Ariel - Highest Resolution Color Picture”. NASA/JPL',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Ariel : fond de Korrigan Chasma',
      description: 'Promenade en 3D au fond recréé d’une grande vallée d’Ariel, avec Uranus dans le ciel.',
      sceneLabel: 'Terrain 3D recréé d’une vallée d’Ariel, avec Uranus dans le ciel',
      back: 'Retour à Ariel',
      notice: 'Relief, sol proche et pierres : inventés. Seul le ton général vient de la photo.',
      about: [
        'Korrigan Chasma, un système de vallées de 365 kilomètres. Selon la NASA, ce sont des blocs effondrés entre des failles, et des dépôts plus jeunes remplissent en partie les plus grandes. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Voyager 2 est la seule sonde passée par ici, et sur sa photo chaque pixel mesure environ 1,2 kilomètres : toute la promenade tient dans un seul. C’est pourquoi le relief est inventé. Il évoque cette description : un fond presque lisse entre deux parois. La largeur, la direction et la hauteur des parois sont choisies.',
        'Le ton général suit la photo. Les petites taches, les textures, les pierres, les cratères et les couleurs sont inventés.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 24 janvier 1986, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Uranus est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image C2684539 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description de la zone : « Ariel - Highest Resolution Color Picture ». NASA/JPL',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
