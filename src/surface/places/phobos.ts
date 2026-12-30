import mars from '../../data/mars.json';
import phobos from '../../data/phobos.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/phobos-ground/photo-closer.ktx2?url';
import coarse from '../../assets/phobos-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/phobos-ground/coarse-normal.ktx2?url';
import distance from '../../assets/phobos-ground/distance.bin?url';
import distanceInfo from '../../assets/phobos-ground/distance.json';
import farPhoto from '../../assets/phobos-ground/photo-far.ktx2?url';
import fine from '../../assets/phobos-ground/fine.ktx2?url';
import fineRelief from '../../assets/phobos-ground/fine-normal.ktx2?url';
import heights from '../../assets/phobos-ground/heights.bin?url';
import info from '../../assets/phobos-ground/terrain.json';
import marsTexture from '../../assets/phobos-ground/mars.webp?url';
import photo from '../../assets/phobos-ground/photo.ktx2?url';
import rock from '../../assets/phobos-ground/rock.ktx2?url';
import rockRelief from '../../assets/phobos-ground/rock-normal.ktx2?url';
import tone from '../../assets/phobos-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Borde de Stickney. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: phobos.properties.surfaceGravity.value,
  movement: 'fly',
  radius: phobos.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Stickney', id: 5707, near: true },
    // Lo que hubo que mover el mapa para que coincidiera con el modelo de la forma.
    margin: { metres: 400, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
    siteRadius: 12091.5,
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.5, pitch: 0.02 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [92, 84, 76], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [84, 76, 69], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [104, 95, 86], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [29, 26, 23] },
      { at: 0.35, colour: [71, 64, 58] },
      { at: 0.65, colour: [104, 95, 86] },
      { at: 1, colour: [131, 119, 108] },
    ],
    distantTone: 0.4,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 4, cell: 16, most: 6, reach: 260 },
    ],
    map: tone,
    mapRange: [0.05, 0.85],
    share: { least: 0.12, most: 0.85, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [116, 106, 96], dark: [64, 59, 53] },
  },
  light: {
    // La vertical no es la de una esfera: es la del suelo de este sitio.
    ...skyPosition(info.up, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, mars.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5,
    fill: { sky: [150, 150, 152], ground: [110, 101, 91], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.up, { latitude: 0, longitude: 0 }),
      size: apparentSize(mars.properties.meanRadius.value, phobos.properties.orbitalDistance.value),
      texture: marsTexture,
      brightness: 4,
      latitude: info.up.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://sbn.psi.edu/pds/resource/phobosshape.html',
    'https://astrogeology.usgs.gov/search/map/phobos_viking_global_mosaic_5m',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Fobos: borde de Stickney',
      description: 'Vuelo lento en 3D sobre el borde del cráter Stickney, en Fobos, con la forma medida de esta luna y Marte en el cielo.',
      sceneLabel: 'Terreno 3D del borde del cráter Stickney, en Fobos, con Marte en el cielo',
      back: 'Volver a Fobos',
      notice: 'Forma: medida cada 30 metros. Suelo cercano y piedras: inventados.',
      about: [
        'Borde oeste de Stickney, el mayor cráter de Fobos: 9 kilómetros de ancho en una luna de 22. Se puede volar sobre un cuadrado de 480 por 480 metros y hasta 150 metros de altura, a escala real y sin exagerar el relieve.',
        'La forma de toda la luna sale del modelo de Robert Gaskell, hecho con fotos de varias sondas, con un punto cada 30 metros aproximadamente. En todo el recorrido caben unos 250 puntos; lo que hay entre ellos se interpola. Los límites que ves son los de Fobos: es así de pequeño.',
        'Las manchas claras y oscuras salen de un mosaico de fotos de las sondas Viking, con 5 metros por píxel. No encajaba del todo con el modelo: lo hemos movido unos 600 metros para que coincidan los cráteres del borde.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 30 metros están inventados, y los colores son ilustrativos: el mapa es en blanco y negro.',
        'El suelo se ha tomado como horizontal, según su inclinación media en casi 2 kilómetros. En una luna tan irregular la gravedad no apunta justo ahí, y su valor es una media: es una simplificación. El cielo es negro. La posición del Sol es elegida, con su tamaño real. Marte está siempre en el mismo sitio del cielo, con su tamaño y su fase; la cara que enseña es elegida.',
      ],
      sources: [
        'Forma: modelo de Fobos de Robert Gaskell, V1.0 (doi 10.26033/xzv5-bw95). NASA, archivo PDS. Interpolado',
        'Brillo: mosaico de Fobos con fotos de las Viking. USGS/DLR/Phil Stooke',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'El modelo es de dominio público en Estados Unidos, según el catálogo de datos de la NASA. Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Phobos: rim of Stickney',
      description: 'Slow 3D flight over the rim of Stickney crater, on Phobos, with the measured shape of this moon and Mars in the sky.',
      sceneLabel: '3D terrain of the rim of Stickney crater, on Phobos, with Mars in the sky',
      back: 'Back to Phobos',
      notice: 'Shape: measured every 30 metres. Nearby ground and stones: invented.',
      about: [
        'Western rim of Stickney, the largest crater on Phobos: 9 kilometres wide on a moon of 22. You can fly over a square of 480 by 480 metres, up to 150 metres high, at real scale and without exaggerating the relief.',
        'The shape of the whole moon comes from the model by Robert Gaskell, made from photographs by several spacecraft, with a point about every 30 metres. The whole area holds about 250 points; what lies between them is interpolated. The edges you see are those of Phobos itself: it really is that small.',
        'The light and dark patches come from a mosaic of photographs by the Viking spacecraft, at 5 metres per pixel. It did not quite fit the model: we moved it about 600 metres so that the craters on the rim match.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 30 metres are invented, and the colours are illustrative: the map is in black and white.',
        'The ground is taken as level according to its average tilt over nearly 2 kilometres. On such an irregular moon gravity does not point exactly that way, and its value is an average: this is a simplification. The sky is black. The position of the Sun is chosen, with its real size. Mars is always in the same place in the sky, with its size and phase; the side it shows has been chosen.',
      ],
      sources: [
        'Shape: model of Phobos by Robert Gaskell, V1.0 (doi 10.26033/xzv5-bw95). NASA, PDS archive. Interpolated',
        'Brightness: mosaic of Phobos from Viking photographs. USGS/DLR/Phil Stooke',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'The model is in the US public domain, according to NASA’s data catalogue. NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Phobos : bord de Stickney',
      description: 'Vol lent en 3D au-dessus du bord du cratère Stickney, sur Phobos, avec la forme mesurée de cette lune et Mars dans le ciel.',
      sceneLabel: 'Terrain 3D du bord du cratère Stickney, sur Phobos, avec Mars dans le ciel',
      back: 'Retour à Phobos',
      notice: 'Forme : mesurée tous les 30 mètres. Sol proche et pierres : inventés.',
      about: [
        'Bord ouest de Stickney, le plus grand cratère de Phobos : 9 kilomètres de large sur une lune de 22. On peut survoler un carré de 480 mètres sur 480, jusqu’à 150 mètres de hauteur, à l’échelle réelle et sans exagérer le relief.',
        'La forme de toute la lune vient du modèle de Robert Gaskell, fait avec des photos de plusieurs sondes, avec un point tous les 30 mètres environ. Tout le parcours en contient environ 250 ; entre eux, on interpole. Les limites que vous voyez sont celles de Phobos : il est vraiment aussi petit.',
        'Les taches claires et sombres viennent d’une mosaïque de photos des sondes Viking, à 5 mètres par pixel. Elle ne coïncidait pas tout à fait avec le modèle : nous l’avons décalée d’environ 600 mètres pour faire correspondre les cratères du bord.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 30 mètres environ sont inventés, et les couleurs sont illustratives : la carte est en noir et blanc.',
        'Le sol est considéré comme horizontal d’après son inclinaison moyenne sur près de 2 kilomètres. Sur une lune aussi irrégulière, la gravité ne pointe pas exactement par là, et sa valeur est une moyenne : c’est une simplification. Le ciel est noir. La position du Soleil est choisie, avec sa taille réelle. Mars est toujours au même endroit du ciel, avec sa taille et sa phase ; la face qu’on en voit a été choisie.',
      ],
      sources: [
        'Forme : modèle de Phobos de Robert Gaskell, V1.0 (doi 10.26033/xzv5-bw95). NASA, archives PDS. Interpolé',
        'Luminosité : mosaïque de Phobos avec des photos des Viking. USGS/DLR/Phil Stooke',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Le modèle est dans le domaine public aux États-Unis, selon le catalogue de données de la NASA. Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
