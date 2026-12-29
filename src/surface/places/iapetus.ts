import iapetus from '../../data/iapetus.json';
import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/iapetus-ground/photo-closer.ktx2?url';
import coarse from '../../assets/iapetus-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/iapetus-ground/coarse-normal.ktx2?url';
import distance from '../../assets/iapetus-ground/distance.bin?url';
import distanceInfo from '../../assets/iapetus-ground/distance.json';
import farPhoto from '../../assets/iapetus-ground/photo-far.ktx2?url';
import fine from '../../assets/iapetus-ground/fine.ktx2?url';
import fineRelief from '../../assets/iapetus-ground/fine-normal.ktx2?url';
import heights from '../../assets/iapetus-ground/heights.bin?url';
import info from '../../assets/iapetus-ground/terrain.json';
import photo from '../../assets/iapetus-ground/photo.ktx2?url';
import rock from '../../assets/iapetus-ground/rock.ktx2?url';
import rockRelief from '../../assets/iapetus-ground/rock-normal.ktx2?url';
import tone from '../../assets/iapetus-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Cresta del ecuador. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: iapetus.properties.surfaceGravity.value,
  radius: iapetus.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Valterne Mons', id: 14498, near: true },
    // Lo que estaba movida la foto de Mimas, colocada con el mismo método y comprobada después.
    margin: { metres: 5800, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.2, pitch: 0.02 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [74, 60, 48], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [82, 67, 54], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [96, 80, 66], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [28, 23, 18] },
      { at: 0.35, colour: [69, 56, 45] },
      { at: 0.65, colour: [84, 68, 54] },
      { at: 1, colour: [105, 85, 68] },
    ],
    distantTone: 0.4,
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
    colours: { light: [108, 90, 74], dark: [60, 50, 41] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5,
    fill: { sky: [150, 150, 152], ground: [89, 72, 58], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1568127025',
    'https://science.nasa.gov/photojournal/flight-over-iapetus/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Jápeto: cresta del ecuador',
      description: 'Paseo en 3D por la cresta oscura del ecuador de Jápeto, con relieve calculado a partir de una foto de Cassini.',
      sceneLabel: 'Terreno 3D oscuro de la cresta del ecuador de Jápeto',
      back: 'Volver a Jápeto',
      notice: 'Relieve: calculado por este sitio a partir de una foto. Suelo cercano: inventado.',
      about: [
        'Laderas oscuras de la cadena montañosa que recorre el ecuador de Jápeto. Según la NASA, algunas de sus cimas pasan de 10 kilómetros. La sonda Cassini fotografió este sitio el 10 de septiembre de 2007. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca.',
        'La foto tiene unos 14 metros por píxel. El relieve calculado tiene más detalle hasta unos 2 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 40 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 10 de septiembre de 2007, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Saturno no se ve: este lado mira siempre hacia el contrario.',
      ],
      sources: [
        'Foto y posición del Sol: imagen N1568127025 de la sonda Cassini. NASA/JPL/Space Science Institute, archivo PDS',
        'Descripción de la zona: «Flight over Iapetus». NASA/JPL',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Iapetus: equatorial ridge',
      description: '3D walk on the dark equatorial ridge of Iapetus, with relief calculated from a Cassini photograph.',
      sceneLabel: 'Dark 3D terrain of the equatorial ridge of Iapetus',
      back: 'Back to Iapetus',
      notice: 'Relief: calculated by this site from a photograph. Nearby ground: invented.',
      about: [
        'Dark slopes of the mountain range that runs along the equator of Iapetus. According to NASA, some of its peaks top 10 kilometres. The Cassini spacecraft photographed this place on 10 September 2007. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong.',
        'The photograph has about 14 metres per pixel. The calculated relief is more detailed out to about 2 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 10 September 2007, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Saturn cannot be seen: this side always faces the other way.',
      ],
      sources: [
        'Photograph and position of the Sun: image N1568127025 from the Cassini spacecraft. NASA/JPL/Space Science Institute, PDS archive',
        'Description of the area: “Flight over Iapetus”. NASA/JPL',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Japet : crête de l’équateur',
      description: 'Promenade en 3D sur la crête sombre de l’équateur de Japet, avec un relief calculé à partir d’une photo de Cassini.',
      sceneLabel: 'Terrain 3D sombre de la crête équatoriale de Japet',
      back: 'Retour à Japet',
      notice: 'Relief : calculé par ce site à partir d’une photo. Sol proche : inventé.',
      about: [
        'Pentes sombres de la chaîne de montagnes qui suit l’équateur de Japet. Selon la NASA, certains de ses sommets dépassent 10 kilomètres. La sonde Cassini a photographié cet endroit le 10 septembre 2007. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change.',
        'La photo a environ 14 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 2 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 40 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 10 septembre 2007, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Saturne : cette face est toujours tournée de l’autre côté.',
      ],
      sources: [
        'Photo et position du Soleil : image N1568127025 de la sonde Cassini. NASA/JPL/Space Science Institute, archives PDS',
        'Description de la zone : « Flight over Iapetus ». NASA/JPL',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
