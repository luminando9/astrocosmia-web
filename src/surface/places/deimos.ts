import deimos from '../../data/deimos.json';
import mars from '../../data/mars.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/deimos-ground/photo-closer.ktx2?url';
import coarse from '../../assets/deimos-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/deimos-ground/coarse-normal.ktx2?url';
import distance from '../../assets/deimos-ground/distance.bin?url';
import distanceInfo from '../../assets/deimos-ground/distance.json';
import farPhoto from '../../assets/deimos-ground/photo-far.ktx2?url';
import fine from '../../assets/deimos-ground/fine.ktx2?url';
import fineRelief from '../../assets/deimos-ground/fine-normal.ktx2?url';
import heights from '../../assets/deimos-ground/heights.bin?url';
import info from '../../assets/deimos-ground/terrain.json';
import marsTexture from '../../assets/deimos-ground/mars.webp?url';
import photo from '../../assets/deimos-ground/photo.ktx2?url';
import rock from '../../assets/deimos-ground/rock.ktx2?url';
import rockRelief from '../../assets/deimos-ground/rock-normal.ktx2?url';
import tone from '../../assets/deimos-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Llanura de polvo. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: deimos.properties.surfaceGravity.value,
  movement: 'fly',
  radius: deimos.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    // La distancia entre dos puntos del modelo de la forma.
    margin: { metres: 500, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
    siteRadius: 6886.1,
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.5, pitch: 0.12 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [118, 106, 93], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [110, 98, 86], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [126, 115, 102], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [37, 33, 29] },
      { at: 0.35, colour: [92, 82, 72] },
      { at: 0.65, colour: [133, 120, 105] },
      { at: 1, colour: [168, 151, 132] },
    ],
    distantTone: 0.45,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 2, cell: 16, most: 6, reach: 260 },
    ],
    map: tone,
    mapRange: [0.05, 0.85],
    share: { least: 0.02, most: 0.4, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [141, 129, 114], dark: [78, 71, 63] },
  },
  light: {
    // La vertical no es la de una esfera: es la del suelo de este sitio.
    ...skyPosition(info.up, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, mars.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5,
    fill: { sky: [150, 150, 152], ground: [142, 127, 112], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.up, { latitude: 0, longitude: 0 }),
      size: apparentSize(mars.properties.meanRadius.value, deimos.properties.orbitalDistance.value),
      texture: marsTexture,
      brightness: 4,
      latitude: info.up.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/',
    'https://planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mars/deimos_simp_cyl.map&SERVICE=WMS&REQUEST=GetCapabilities',
    'https://science.nasa.gov/photojournal/martian-moon-deimos-in-high-resolution/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Deimos: llanura de polvo',
      description: 'Vuelo lento en 3D sobre el polvo de Deimos, la luna menor de Marte, con su forma medida y Marte en el cielo.',
      sceneLabel: 'Terreno 3D de Deimos con Marte en el cielo',
      back: 'Volver a Deimos',
      notice: 'Forma general: medida cada 500 metros. Cráteres, suelo cercano y piedras: inventados.',
      about: [
        'Ladera suave del lado de Deimos que mira a Marte. Según la NASA, una capa de fragmentos de roca y polvo cubre esta luna, y por eso parece tan lisa. Se puede volar sobre un cuadrado de 480 por 480 metros y hasta 150 metros de altura, a escala real y sin exagerar el relieve.',
        'Solo está medida la forma general: el modelo de Peter Thomas tiene un punto cada 5 grados, unos 500 metros. En todo el recorrido cabe uno. Las ondulaciones y los cráteres son inventados. Los límites que ves son los de Deimos: es así de pequeño.',
        'Las manchas claras y oscuras salen del mapa de Philip Stooke con fotos de las sondas Viking, el mismo que usa la ficha de Deimos en este sitio.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 500 metros están inventadas, y los colores son ilustrativos: el mapa es en blanco y negro.',
        'El suelo se ha tomado como horizontal, según su inclinación media en más de un kilómetro. En una luna tan irregular la gravedad no apunta justo ahí, y su valor es una media: es una simplificación. El cielo es negro. La posición del Sol es elegida, con su tamaño real. Marte está siempre en el mismo sitio del cielo, con su tamaño y su fase; la cara que enseña es elegida.',
      ],
      sources: [
        'Forma: modelo DEIMOS_K005_THO_V02 de Peter Thomas. NASA/JPL/NAIF. Interpolado',
        'Brillo: mapa de Philip Stooke, con Chris Jongkind y Megan Arntz (2001). USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        'Descripción de la zona: «Martian Moon Deimos in High Resolution». NASA/JPL',
      ],
      licence: 'El mapa es de dominio público y su autor pide que se le cite. El modelo es de dominio público en Estados Unidos, según el catálogo de datos de la NASA. Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Deimos: dust plain',
      description: 'Slow 3D flight over the dust of Deimos, the smaller moon of Mars, with its measured shape and Mars in the sky.',
      sceneLabel: '3D terrain of Deimos with Mars in the sky',
      back: 'Back to Deimos',
      notice: 'General shape: measured every 500 metres. Craters, nearby ground and stones: invented.',
      about: [
        'A gentle slope on the side of Deimos that faces Mars. According to NASA, a blanket of rock fragments and dust covers this moon, which is why it looks so smooth. You can fly over a square of 480 by 480 metres, up to 150 metres high, at real scale and without exaggerating the relief.',
        'Only the general shape is measured: the model by Peter Thomas has a point every 5 degrees, about 500 metres. The whole area holds one. The undulations and craters are invented. The edges you see are those of Deimos itself: it really is that small.',
        'The light and dark patches come from the map by Philip Stooke from Viking photographs, the same one used on the Deimos page of this site.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 500 metres are invented, and the colours are illustrative: the map is in black and white.',
        'The ground is taken as level according to its average tilt over more than a kilometre. On such an irregular moon gravity does not point exactly that way, and its value is an average: this is a simplification. The sky is black. The position of the Sun is chosen, with its real size. Mars is always in the same place in the sky, with its size and phase; the side it shows has been chosen.',
      ],
      sources: [
        'Shape: model DEIMOS_K005_THO_V02 by Peter Thomas. NASA/JPL/NAIF. Interpolated',
        'Brightness: map by Philip Stooke, with Chris Jongkind and Megan Arntz (2001). USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        'Description of the area: “Martian Moon Deimos in High Resolution”. NASA/JPL',
      ],
      licence: 'The map is in the public domain and its author asks for credit. The model is in the US public domain, according to NASA’s data catalogue. NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Déimos : plaine de poussière',
      description: 'Vol lent en 3D au-dessus de la poussière de Déimos, la plus petite lune de Mars, avec sa forme mesurée et Mars dans le ciel.',
      sceneLabel: 'Terrain 3D de Déimos avec Mars dans le ciel',
      back: 'Retour à Déimos',
      notice: 'Forme générale : mesurée tous les 500 mètres. Cratères, sol proche et pierres : inventés.',
      about: [
        'Une pente douce du côté de Déimos tourné vers Mars. Selon la NASA, une couche de fragments de roche et de poussière couvre cette lune, d’où son aspect si lisse. On peut survoler un carré de 480 mètres sur 480, jusqu’à 150 mètres de hauteur, à l’échelle réelle et sans exagérer le relief.',
        'Seule la forme générale est mesurée : le modèle de Peter Thomas a un point tous les 5 degrés, environ 500 mètres. Tout le parcours en contient un. Les ondulations et les cratères sont inventés. Les limites que vous voyez sont celles de Déimos : il est vraiment aussi petit.',
        'Les taches claires et sombres viennent de la carte de Philip Stooke, faite avec des photos des Viking, la même que sur la fiche de Déimos de ce site.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 500 mètres environ sont inventées, et les couleurs sont illustratives : la carte est en noir et blanc.',
        'Le sol est considéré comme horizontal d’après son inclinaison moyenne sur plus d’un kilomètre. Sur une lune aussi irrégulière, la gravité ne pointe pas exactement par là, et sa valeur est une moyenne : c’est une simplification. Le ciel est noir. La position du Soleil est choisie, avec sa taille réelle. Mars est toujours au même endroit du ciel, avec sa taille et sa phase ; la face qu’on en voit a été choisie.',
      ],
      sources: [
        'Forme : modèle DEIMOS_K005_THO_V02 de Peter Thomas. NASA/JPL/NAIF. Interpolé',
        'Luminosité : carte de Philip Stooke, avec Chris Jongkind et Megan Arntz (2001). USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        'Description de la zone : « Martian Moon Deimos in High Resolution ». NASA/JPL',
      ],
      licence: 'La carte est dans le domaine public et son auteur demande à être cité. Le modèle est dans le domaine public aux États-Unis, selon le catalogue de données de la NASA. Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
