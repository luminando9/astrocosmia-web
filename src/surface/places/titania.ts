import sun from '../../data/sun.json';
import titania from '../../data/titania.json';
import uranus from '../../data/uranus.json';
import closerPhoto from '../../assets/titania-ground/photo-closer.ktx2?url';
import coarse from '../../assets/titania-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/titania-ground/coarse-normal.ktx2?url';
import distance from '../../assets/titania-ground/distance.bin?url';
import distanceInfo from '../../assets/titania-ground/distance.json';
import farPhoto from '../../assets/titania-ground/photo-far.ktx2?url';
import fine from '../../assets/titania-ground/fine.ktx2?url';
import fineRelief from '../../assets/titania-ground/fine-normal.ktx2?url';
import heights from '../../assets/titania-ground/heights.bin?url';
import info from '../../assets/titania-ground/terrain.json';
import uranusTexture from '../../assets/titania-ground/uranus.webp?url';
import photo from '../../assets/titania-ground/photo.ktx2?url';
import rock from '../../assets/titania-ground/rock.ktx2?url';
import rockRelief from '../../assets/titania-ground/rock-normal.ktx2?url';
import tone from '../../assets/titania-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Falla de Messina Chasmata. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: titania.properties.surfaceGravity.value,
  radius: titania.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Messina Chasmata', id: 3870 },
    // Un píxel de la foto.
    margin: { metres: 3400, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 0.35, pitch: 0.12 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [140, 132, 126], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [132, 124, 118], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [154, 146, 140], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [45, 42, 40] },
      { at: 0.35, colour: [111, 104, 99] },
      { at: 0.65, colour: [158, 149, 142] },
      { at: 1, colour: [199, 187, 179] },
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
    colours: { light: [172, 164, 157], dark: [95, 91, 87] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.8,
    fill: { sky: [150, 150, 152], ground: [168, 158, 151], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(uranus.properties.meanRadius.value, titania.properties.orbitalDistance.value),
      texture: uranusTexture,
      brightness: 1.8,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684315',
    'https://science.nasa.gov/photojournal/titania-highest-resolution-voyager-picture/',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Titania: falla de Messina Chasmata',
      description: 'Paseo en 3D al pie de una falla recreada de Messina Chasmata, en Titania, con Urano en el cielo.',
      sceneLabel: 'Terreno 3D recreado de una falla de Titania, con Urano en el cielo',
      back: 'Volver a Titania',
      notice: 'Relieve, suelo cercano y piedras: inventados. De la foto solo sale el tono general.',
      about: [
        'Messina Chasmata, un sistema de valles de casi 1500 kilómetros que cruza Titania. Según la NASA, las paredes que miran al Sol son muy claras, quizá por escarcha reciente. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'La única sonda que ha pasado por aquí es la Voyager 2, y en su foto cada píxel mide unos 3,4 kilómetros: todo el paseo cabe en uno. Por eso el relieve es inventado. Hay una pared clara al noroeste y un escalón menor delante; su altura y su forma son elegidas.',
        'El tono general sigue la foto. Las manchas pequeñas, las texturas, las piedras, los cráteres y los colores son inventados.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 24 de enero de 1986, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Urano está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C2684315 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de la zona: «Titania - Highest Resolution Voyager Picture». NASA/JPL',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Titania: fault of Messina Chasmata',
      description: '3D walk at the foot of a recreated fault of Messina Chasmata, on Titania, with Uranus in the sky.',
      sceneLabel: 'Recreated 3D terrain of a fault on Titania, with Uranus in the sky',
      back: 'Back to Titania',
      notice: 'Relief, nearby ground and stones: invented. Only the general tone comes from the photograph.',
      about: [
        'Messina Chasmata, a system of valleys almost 1500 kilometres long that crosses Titania. According to NASA, the walls that face the Sun are very bright, perhaps because of young frost. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'Voyager 2 is the only spacecraft that has passed by, and in its photograph each pixel measures about 3.4 kilometres: the whole walk fits in one. That is why the relief is invented. There is a bright wall to the north-west and a smaller step in front; their height and shape are chosen.',
        'The general tone follows the photograph. The small patches, textures, stones, craters and colours are invented.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 24 January 1986, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Uranus is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image C2684315 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of the area: “Titania - Highest Resolution Voyager Picture”. NASA/JPL',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Titania : faille de Messina Chasmata',
      description: 'Promenade en 3D au pied d’une faille recréée de Messina Chasmata, sur Titania, avec Uranus dans le ciel.',
      sceneLabel: 'Terrain 3D recréé d’une faille de Titania, avec Uranus dans le ciel',
      back: 'Retour à Titania',
      notice: 'Relief, sol proche et pierres : inventés. Seul le ton général vient de la photo.',
      about: [
        'Messina Chasmata, un système de vallées de près de 1500 kilomètres qui traverse Titania. Selon la NASA, les parois tournées vers le Soleil sont très claires, peut-être à cause d’un givre récent. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Voyager 2 est la seule sonde passée par ici, et sur sa photo chaque pixel mesure environ 3,4 kilomètres : toute la promenade tient dans un seul. C’est pourquoi le relief est inventé. Il y a une paroi claire au nord-ouest et une marche plus petite devant ; leur hauteur et leur forme sont choisies.',
        'Le ton général suit la photo. Les petites taches, les textures, les pierres, les cratères et les couleurs sont inventés.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 24 janvier 1986, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Uranus est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image C2684315 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description de la zone : « Titania - Highest Resolution Voyager Picture ». NASA/JPL',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
