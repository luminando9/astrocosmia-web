import earth from '../../data/earth.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/meteor-crater/photo-closer.ktx2?url';
import coarse from '../../assets/meteor-crater/coarse.ktx2?url';
import coarseRelief from '../../assets/meteor-crater/coarse-normal.ktx2?url';
import distance from '../../assets/meteor-crater/distance.bin?url';
import distanceInfo from '../../assets/meteor-crater/distance.json';
import farPhoto from '../../assets/meteor-crater/photo-far.ktx2?url';
import fine from '../../assets/meteor-crater/fine.ktx2?url';
import fineRelief from '../../assets/meteor-crater/fine-normal.ktx2?url';
import heights from '../../assets/meteor-crater/heights.bin?url';
import info from '../../assets/meteor-crater/terrain.json';
import photo from '../../assets/meteor-crater/photo.ktx2?url';
import rock from '../../assets/meteor-crater/rock.ktx2?url';
import rockRelief from '../../assets/meteor-crater/rock-normal.ktx2?url';
import tone from '../../assets/meteor-crater/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/**
 * Punto de la Tierra con el Sol encima cuando se tomó la foto aérea, el 27 de junio de 2023. La hora no consta:
 * se estima, unas tres horas y media después del mediodía solar, porque las sombras de la foto caen hacia el este.
 */
const SUN = { latitude: 23.3, longitude: -163.5 };

/** Borde sur de Meteor Crater. Los datos se preparan con los guiones scripts/*-earth*.mjs. */
export const place: Place = {
  fidelity: 'measured',
  gravity: earth.properties.surfaceGravity.value,
  radius: earth.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    earth: {
      es: { continent: 'América del Norte', country: 'Estados Unidos', region: 'Arizona' },
      en: { continent: 'North America', country: 'United States', region: 'Arizona' },
      fr: { continent: 'Amérique du Nord', country: 'États-Unis', region: 'Arizona' },
    },
    // Un punto del relieve.
    margin: { metres: 1, basis: 'estimated' },
    altitude: { from: 'sea', step: 1 },
    shape: 'ellipsoid',
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, colour: true, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  // El cráter, al norte.
  view: { yaw: 0.25, pitch: -0.16 },
  ground: {
    pattern: 'desert',
    kinds: {
      fine: { colour: [186, 158, 130], scale: 0.4, texture: fine, relief: fineRelief },
      coarse: { colour: [172, 152, 130], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [190, 172, 148], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Solo se usan donde se acaba la foto en color.
    tones: [
      { at: 0, colour: [70, 60, 48] },
      { at: 0.4, colour: [148, 126, 100] },
      { at: 0.7, colour: [188, 164, 136] },
      { at: 1, colour: [226, 210, 190] },
    ],
    distantTone: 0.42,
  },
  stones: {
    classes: [
      { smallest: 0.05, largest: 0.16, cell: 2, most: 10, reach: 16 },
      { smallest: 0.16, largest: 0.5, cell: 5, most: 9, reach: 50 },
      { smallest: 0.5, largest: 2.2, cell: 16, most: 6, reach: 260 },
    ],
    // El mapa marca dónde es más irregular el relieve medido.
    map: tone,
    mapRange: [0.05, 0.8],
    share: { least: 0.08, most: 0.85, foot: 0.5 },
    dark: { all: 0.3, foot: 0.3 },
    colours: { light: [204, 188, 166], dark: [168, 122, 94] },
  },
  light: {
    ...skyPosition(info.centre, SUN),
    sunSize: apparentSize(sun.properties.meanRadius.value, earth.properties.orbitalDistance.value),
    colour: [255, 246, 230],
    strength: 2.9,
    fill: { sky: [196, 214, 240], ground: [176, 150, 122], strength: 1.3 },
    shadow: { blur: 1.4, darkness: 0.62 },
  },
  // Cielo despejado, recreado.
  sky: {
    horizon: [196, 212, 226],
    middle: [142, 180, 220],
    high: [72, 122, 188],
    nearSun: [236, 240, 240],
    // Con 120 millas de alcance visual medio en Petrified Forest, no muy lejos: 193 km / 3,912 (contraste del 2 %).
    hazeLength: 49000,
  },
  bodies: [],
  stops: [],
  sources: [
    'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/AZ_NorthEast_D23/metadata/USGS_1M_12_x49y388_AZ_NorthEast_D23.xml',
    'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer',
    'https://polyhaven.com/a/dry_ground_rocks',
    'https://polyhaven.com/a/rocky_trail',
    'https://polyhaven.com/a/rock_boulder_dry',
    'https://www.nps.gov/articles/airprofiles-pefo.htm',
  ],
  terms: [
    { name: 'USGS', url: 'https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits' },
    { name: 'Poly Haven (CC0)', url: 'https://polyhaven.com/license' },
  ],
  texts: {
    es: {
      title: 'Superficie de la Tierra: Meteor Crater',
      description: 'Paseo en 3D por el borde de Meteor Crater, en Arizona, con relieve medido con láser y foto aérea en color.',
      sceneLabel: 'Terreno 3D del borde sur de Meteor Crater, en la Tierra',
      back: 'Volver a la Tierra',
      notice: 'Relieve y foto aérea: medidos. Suelo cercano y piedras: recreados.',
      about: [
        'Borde sur de Meteor Crater, también llamado cráter Barringer, en Arizona (Estados Unidos). Lo abrió el impacto de un meteorito. Mide más de 1 kilómetro de ancho. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve; las paredes del cráter son demasiado empinadas para bajar.',
        'El relieve se midió con láser desde un avión en 2023, con una altura por metro, y no se ha cambiado. La foto aérea es del 27 de junio de 2023, en color y con 30 centímetros por píxel; aquí se usa a 37 centímetros.',
        'De cerca, esa foto no basta. La tierra, la grava y la roca que ves a tus pies son texturas hechas con fotos de suelos de otros lugares, porque no hemos encontrado fotos de este con licencia libre. Las piedras son inventadas, aunque hay más donde el relieve es irregular. En la realidad crecen arbustos y árboles bajos: aquí solo se ven como manchas en la foto.',
        'A lo lejos, el relieve también es real, con un punto cada 200 o 600 metros. Al noroeste, a unos 70 kilómetros, asoman las montañas San Francisco. La foto aérea llega a 4 kilómetros; más allá hay un solo color.',
        'El Sol está del lado que indican las sombras de la foto, al oeste. La hora no consta, así que su altura es una estimación. El cielo es una recreación de un día despejado. La bruma se calcula con el alcance visual medio que da el Servicio de Parques Nacionales para el bosque petrificado de Arizona, unos 193 kilómetros.',
      ],
      sources: [
        'Relieve: USGS 3DEP, proyecto AZ_NorthEast_D23, 1 metro; a lo lejos, 1 segundo de arco. Recortado, reducido y convertido de formato',
        'Foto aérea: NAIP, 27 de junio de 2023. USDA, servida por el USGS',
        'Textura de la tierra: «Dry Ground Rocks». Poly Haven',
        'Textura de la grava: «Rocky Trail». Poly Haven',
        'Textura de la roca: «Rock Boulder Dry». Poly Haven',
        'Alcance visual: Servicio de Parques Nacionales de Estados Unidos (Petrified Forest)',
      ],
      licence: 'Los datos del USGS y la foto NAIP son de uso libre; se pide citarlos. Las fotos de Poly Haven tienen licencia CC0. Ninguno de estos organismos respalda este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of the Earth: Meteor Crater',
      description: '3D walk along the rim of Meteor Crater, in Arizona, with laser-measured relief and a colour aerial photograph.',
      sceneLabel: '3D terrain of the southern rim of Meteor Crater, on Earth',
      back: 'Back to Earth',
      notice: 'Relief and aerial photograph: measured. Nearby ground and stones: recreated.',
      about: [
        'Southern rim of Meteor Crater, also called Barringer Crater, in Arizona (United States). It was made by the impact of a meteorite and is more than 1 kilometre wide. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief; the crater walls are too steep to go down.',
        'The relief was measured by laser from an aircraft in 2023, with one height per metre, and has not been changed. The aerial photograph is from 27 June 2023, in colour and at 30 centimetres per pixel; it is used here at 37 centimetres.',
        'Up close, that photograph is not enough. The soil, gravel and rock at your feet are textures made from photographs of the ground in other places, because we found no freely licensed ones of this ground. The stones are invented, although there are more where the relief is uneven. In reality there are shrubs and low trees: here they only appear as spots in the photograph.',
        'In the distance the relief is also real, with one point every 200 or 600 metres. To the north-west, about 70 kilometres away, you can make out the San Francisco Peaks. The aerial photograph reaches 4 kilometres; beyond that there is a single colour.',
        'The Sun is on the side shown by the shadows in the photograph, to the west. The time is not recorded, so its height is an estimate. The sky recreates a clear day. The haze is calculated from the average visual range given by the National Park Service for Petrified Forest, also in Arizona: about 193 kilometres.',
      ],
      sources: [
        'Relief: USGS 3DEP, AZ_NorthEast_D23 project, 1 metre; in the distance, 1 arc-second. Cropped, reduced and converted',
        'Aerial photograph: NAIP, 27 June 2023. USDA, served by the USGS',
        'Soil texture: “Dry Ground Rocks”. Poly Haven',
        'Gravel texture: “Rocky Trail”. Poly Haven',
        'Rock texture: “Rock Boulder Dry”. Poly Haven',
        'Visual range: US National Park Service (Petrified Forest)',
      ],
      licence: 'The USGS data and the NAIP photograph are free to use; credit is requested. The Poly Haven photographs have a CC0 licence. None of these organisations endorses this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de la Terre : Meteor Crater',
      description: 'Promenade en 3D au bord de Meteor Crater, en Arizona, avec un relief mesuré au laser et une photo aérienne en couleurs.',
      sceneLabel: 'Terrain 3D du bord sud de Meteor Crater, sur la Terre',
      back: 'Retour à la Terre',
      notice: 'Relief et photo aérienne : mesurés. Sol proche et pierres : recréés.',
      about: [
        'Bord sud de Meteor Crater, aussi appelé cratère Barringer, en Arizona (États-Unis). Il a été creusé par l’impact d’une météorite et mesure plus de 1 kilomètre de large. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief ; les parois du cratère sont trop raides pour descendre.',
        'Le relief a été mesuré au laser depuis un avion en 2023, avec une hauteur par mètre, et n’a pas été modifié. La photo aérienne date du 27 juin 2023, en couleurs et avec 30 centimètres par pixel ; elle est utilisée ici à 37 centimètres.',
        'De près, cette photo ne suffit pas. La terre, le gravier et la roche à vos pieds sont des textures faites avec des photos de sols d’autres lieux, car nous n’en avons pas trouvé de celui-ci sous licence libre. Les pierres sont inventées, mais plus nombreuses là où le relief est irrégulier. En réalité, il pousse des buissons et des arbres bas : ici, ils n’apparaissent que comme des taches sur la photo.',
        'Au loin, le relief est réel lui aussi, avec un point tous les 200 ou 600 mètres. Au nord-ouest, à 70 kilomètres environ, on distingue les San Francisco Peaks. La photo aérienne va jusqu’à 4 kilomètres ; au-delà, il n’y a qu’une seule couleur.',
        'Le Soleil est du côté indiqué par les ombres de la photo, à l’ouest. L’heure n’est pas connue : sa hauteur est donc une estimation. Le ciel recrée une journée dégagée. La brume est calculée à partir de la portée visuelle moyenne que donne le National Park Service pour Petrified Forest, aussi en Arizona : 193 kilomètres environ.',
      ],
      sources: [
        'Relief : USGS 3DEP, projet AZ_NorthEast_D23, 1 mètre ; au loin, 1 seconde d’arc. Recadré, réduit et converti',
        'Photo aérienne : NAIP, 27 juin 2023. USDA, diffusée par l’USGS',
        'Texture de la terre : « Dry Ground Rocks ». Poly Haven',
        'Texture du gravier : « Rocky Trail ». Poly Haven',
        'Texture de la roche : « Rock Boulder Dry ». Poly Haven',
        'Portée visuelle : National Park Service des États-Unis (Petrified Forest)',
      ],
      licence: 'Les données de l’USGS et la photo NAIP sont libres d’utilisation ; il est demandé de les citer. Les photos de Poly Haven sont sous licence CC0. Aucun de ces organismes ne soutient ce site.',
      stops: [],
    },
  },
};
