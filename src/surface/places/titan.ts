import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import titan from '../../data/titan.json';
import closerPhoto from '../../assets/huygens/photo-closer.ktx2?url';
import coarse from '../../assets/huygens/coarse.ktx2?url';
import coarseRelief from '../../assets/huygens/coarse-normal.ktx2?url';
import distance from '../../assets/huygens/distance.bin?url';
import distanceInfo from '../../assets/huygens/distance.json';
import farPhoto from '../../assets/huygens/photo-far.ktx2?url';
import fine from '../../assets/huygens/fine.ktx2?url';
import fineRelief from '../../assets/huygens/fine-normal.ktx2?url';
import heights from '../../assets/huygens/heights.bin?url';
import info from '../../assets/huygens/terrain.json';
import photo from '../../assets/huygens/photo.ktx2?url';
import rock from '../../assets/huygens/rock.ktx2?url';
import rockRelief from '../../assets/huygens/rock-normal.ktx2?url';
import tone from '../../assets/huygens/tone.bin?url';
import type { Place } from './place';
import { apparentSize } from './sky-position';

/** Llanura como la de Huygens. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: titan.properties.surfaceGravity.value,
  radius: titan.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    // 0,3 grados, lo que cambió la latitud al corregir el polo de Titán: https://meetingorganizer.copernicus.org/EGU2015/EGU2015-162-2.pdf
    margin: { metres: 13500, basis: 'published' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 0, pitch: -0.14 },
  ground: {
    pattern: 'desert',
    kinds: {
      fine: { colour: [112, 74, 36], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [134, 92, 48], scale: 0.8, texture: coarse, relief: coarseRelief },
      rock: { colour: [158, 112, 62], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [84, 60, 36] },
      { at: 0.35, colour: [132, 98, 60] },
      { at: 0.65, colour: [166, 126, 80] },
      { at: 1, colour: [196, 148, 90] },
    ],
    distantTone: 0.4,
  },
  stones: {
    classes: [
      { smallest: 0.03, largest: 0.09, cell: 1, most: 14, reach: 14 },
      { smallest: 0.08, largest: 0.18, cell: 2.2, most: 9, reach: 40 },
      { smallest: 0.18, largest: 0.4, cell: 14, most: 3, reach: 90 },
    ],
    map: tone,
    mapRange: [0.1, 0.9],
    share: { least: 0.4, most: 0.95, foot: 0.3 },
    dark: { all: 0.35, foot: 0.4 },
    colours: { light: [176, 128, 76], dark: [122, 84, 46] },
  },
  light: {
    // La niebla reparte la luz: viene de todo el cielo, un poco más de arriba, y apenas hay sombras.
    azimuth: 60,
    height: 60,
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 232, 200],
    strength: 0.6,
    fill: { sky: [255, 234, 204], ground: [180, 140, 96], strength: 2.4 },
    shadow: { blur: 6, darkness: 0.14 },
  },
  sky: {
    // Naranja, como la foto de Huygens. Los tonos y la distancia de la bruma se han elegido.
    horizon: [196, 138, 66],
    middle: [206, 148, 74],
    high: [190, 132, 62],
    nearSun: [216, 160, 86],
    hazeLength: 6000,
    overcast: true,
  },
  bodies: [],
  stops: [],
  sources: [
    'https://pubs.usgs.gov/publication/70031552',
    'https://science.nasa.gov/photojournal/first-color-view-of-titans-surface/',
    'https://sci.esa.int/web/cassini-huygens/-/55222-science-highlights-from-huygens-1-profiling-the-atmosphere-of-titan',
    'https://meetingorganizer.copernicus.org/EGU2015/EGU2015-162-2.pdf',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Titán: llanura de Huygens',
      description: 'Paseo en 3D por una llanura de Titán recreada a partir de lo que vio la sonda Huygens al aterrizar.',
      sceneLabel: 'Terreno 3D recreado de una llanura de Titán',
      back: 'Volver a Titán',
      notice: 'Recreación: ninguna forma está medida. Sigue lo que se publicó de Huygens.',
      about: [
        'Una llanura como la que encontró la sonda europea Huygens el 14 de enero de 2005. Se puede recorrer un cuadrado de 480 por 480 metros.',
        'Todo el relieve está inventado. Sigue la descripción de los científicos: una llanura oscura que pudo inundarse, y al norte tierras altas más claras, con valles ramificados de fondo oscuro. La posición y la forma de cada cauce y cada colina son inventadas.',
        'Hay medidas del relieve real en el archivo de la ESA. No se han usado aquí.',
        'En la foto que tomó Huygens en el suelo se ven cantos de hasta unos 15 centímetros, gastados por abajo, quizá por un líquido. Los de aquí tienen tamaños parecidos, pero son inventados. Esa foto no se muestra, porque no está claro que se pueda reutilizar. Puedes verla en la página de la NASA enlazada abajo.',
        'El aire presiona 1,47 veces más que en la Tierra y el suelo está a unos −180 °C. La niebla tapa el Sol y Saturno. El naranja sigue el de la foto de Huygens; los tonos exactos y la distancia a la que se pierde el paisaje son elegidos. La escena es mucho más luminosa que la realidad.',
      ],
      sources: [
        'Descripción de la zona: Soderblom y otros (2007), «Topography and geomorphology of the Huygens landing site on Titan». USGS',
        'Tamaño de los cantos y color: ficha PIA07232. NASA/JPL/ESA/University of Arizona',
        'Presión y temperatura: resultados de Huygens. ESA',
        'Posición de la sonda: trayectoria revisada de Huygens, resumen EGU2015-162-2. EGU',
      ],
      licence: 'No se usa ninguna imagen ni medida de otros: el relieve y las texturas son propios de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Titan: Huygens plain',
      description: '3D walk across a plain on Titan, recreated from what the Huygens probe saw when it landed.',
      sceneLabel: 'Recreated 3D terrain of a plain on Titan',
      back: 'Back to Titan',
      notice: 'Recreation: no shape is measured. It follows what was published about Huygens.',
      about: [
        'A plain like the one the European probe Huygens found on 14 January 2005. You can explore a square of 480 by 480 metres.',
        'All the relief is invented. It follows the description given by scientists: a dark plain that may have been flooded and, to the north, brighter highlands with branching, dark-floored valleys. The position and shape of every channel and hill are invented.',
        'There are measurements of the real relief in the ESA archive. They have not been used here.',
        'The photograph Huygens took on the ground shows cobbles up to about 15 centimetres across, worn at the base, perhaps by a liquid. Those here are similar in size, but invented. That photograph is not shown, because it is not clear that it may be reused. You can see it on the NASA page linked below.',
        'The air presses 1.47 times harder than on Earth and the ground is at about −180 °C. The haze hides the Sun and Saturn. The orange follows that of the Huygens photograph; the exact shades and the distance at which the landscape fades have been chosen. The scene is much brighter than reality.',
      ],
      sources: [
        'Description of the area: Soderblom et al. (2007), “Topography and geomorphology of the Huygens landing site on Titan”. USGS',
        'Size of the cobbles and colour: PIA07232 caption. NASA/JPL/ESA/University of Arizona',
        'Pressure and temperature: Huygens results. ESA',
        'Position of the probe: revised Huygens trajectory, abstract EGU2015-162-2. EGU',
      ],
      licence: 'No images or measurements by others are used: the relief and textures were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Titan : plaine de Huygens',
      description: 'Promenade en 3D dans une plaine de Titan, recréée à partir de ce que la sonde Huygens a vu en se posant.',
      sceneLabel: 'Terrain 3D recréé d’une plaine de Titan',
      back: 'Retour à Titan',
      notice: 'Recréation : aucune forme n’est mesurée. Elle suit ce qui a été publié sur Huygens.',
      about: [
        'Une plaine comme celle que la sonde européenne Huygens a trouvée le 14 janvier 2005. On peut parcourir un carré de 480 mètres sur 480.',
        'Tout le relief est inventé. Il suit la description des scientifiques : une plaine sombre qui a pu être inondée et, au nord, des hautes terres plus claires, avec des vallées ramifiées au fond sombre. La position et la forme de chaque chenal et de chaque colline sont inventées.',
        'Il existe des mesures du relief réel dans les archives de l’ESA. Elles n’ont pas été utilisées ici.',
        'La photo que Huygens a prise au sol montre des galets allant jusqu’à 15 centimètres environ, usés à la base, peut-être par un liquide. Ceux d’ici ont des tailles semblables, mais sont inventés. Cette photo n’est pas montrée, car il n’est pas certain qu’on puisse la réutiliser. Vous pouvez la voir sur la page de la NASA en lien ci-dessous.',
        'L’air exerce une pression 1,47 fois plus forte que sur Terre et le sol est à environ −180 °C. La brume cache le Soleil et Saturne. L’orange suit celui de la photo de Huygens ; les teintes exactes et la distance à laquelle le paysage s’efface ont été choisies. La scène est bien plus lumineuse que la réalité.',
      ],
      sources: [
        'Description de la zone : Soderblom et al. (2007), « Topography and geomorphology of the Huygens landing site on Titan ». USGS',
        'Taille des galets et couleur : fiche PIA07232. NASA/JPL/ESA/University of Arizona',
        'Pression et température : résultats de Huygens. ESA',
        'Position de la sonde : trajectoire révisée de Huygens, résumé EGU2015-162-2. EGU',
      ],
      licence: 'Aucune image ni mesure d’autrui n’est utilisée : le relief et les textures ont été faits pour ce site.',
      stops: [],
    },
  },
};
