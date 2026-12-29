import pluto from '../../data/pluto.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/pluto-ground/photo-closer.ktx2?url';
import coarse from '../../assets/pluto-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/pluto-ground/coarse-normal.ktx2?url';
import distance from '../../assets/pluto-ground/distance.bin?url';
import distanceInfo from '../../assets/pluto-ground/distance.json';
import farPhoto from '../../assets/pluto-ground/photo-far.ktx2?url';
import fine from '../../assets/pluto-ground/fine.ktx2?url';
import fineRelief from '../../assets/pluto-ground/fine-normal.ktx2?url';
import heights from '../../assets/pluto-ground/heights.bin?url';
import info from '../../assets/pluto-ground/terrain.json';
import photo from '../../assets/pluto-ground/photo.ktx2?url';
import rock from '../../assets/pluto-ground/rock.ktx2?url';
import rockRelief from '../../assets/pluto-ground/rock-normal.ktx2?url';
import tone from '../../assets/pluto-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Hoyos de Sputnik Planitia. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: pluto.properties.surfaceGravity.value,
  radius: pluto.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Tombaugh Regio', id: 15668 },
    feature: { name: 'Sputnik Planitia', id: 15669 },
    // Lo que estaba movida la foto de Caronte, colocada con el mismo método.
    margin: { metres: 27000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 1.5, pitch: -0.02 },
  ground: {
    pattern: 'ice',
    kinds: {
      fine: { colour: [214, 200, 180], scale: 0.5, texture: fine, relief: fineRelief },
      coarse: { colour: [204, 189, 168], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [222, 211, 194], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [69, 64, 57] },
      { at: 0.35, colour: [171, 159, 141] },
      { at: 0.65, colour: [242, 226, 203] },
      { at: 1, colour: [246, 246, 246] },
    ],
    distantTone: 0.6,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 2.4, cell: 16, most: 6, reach: 260 },
    ],
    map: tone,
    mapRange: [0.05, 0.85],
    share: { least: 0.02, most: 0.25, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [246, 236, 217], dark: [138, 131, 120] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, pluto.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 3.9,
    fill: { sky: [150, 150, 152], ground: [246, 240, 216], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=nh-lorri-lor_0299179724',
    'https://science.nasa.gov/photojournal/zooming-in-on-plutos-pattern-of-pits/',
    'https://science.nasa.gov/photojournal/mountains-craters-and-plains/',
    'https://www.nasa.gov/solar-system/new-horizons-finds-blue-skies-and-water-ice-on-pluto/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Plutón: hoyos de Sputnik Planitia',
      description: 'Paseo en 3D entre los hoyos del hielo de nitrógeno de Plutón, con relieve recreado a partir de una foto de New Horizons.',
      sceneLabel: 'Terreno 3D recreado de hielo con hoyos de Plutón',
      back: 'Volver a Plutón',
      notice: 'Formas lejanas: calculadas a partir de una foto. Todo lo que tienes cerca: inventado.',
      about: [
        'Llanura de hielo de nitrógeno en Sputnik Planitia, dentro del «corazón» de Plutón, Tombaugh Regio. Está llena de hoyos. Según la NASA, suelen medir cientos de metros de ancho y decenas de hondo, y quizá se forman al agrietarse y evaporarse el hielo. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca. El relieve global del USGS no nos sirve aquí: en una llanura tan lisa solo muestra ruido.',
        'La foto tiene unos 83 metros por píxel. El relieve calculado tiene más detalle hasta unos 5 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 80 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 14 de julio de 2015, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Caronte no se ve: este lado mira siempre hacia el contrario. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante. Plutón tiene un aire muy tenue con algo de bruma. No la dibujamos: cuánto se vería desde el suelo está pendiente de verificar.',
      ],
      sources: [
        'Foto y posición del Sol: imagen lor_0299179724 de la sonda New Horizons. NASA/Johns Hopkins APL/Southwest Research Institute, archivo PDS',
        'Descripción de la zona: «Zooming in on Pluto’s Pattern of Pits». NASA/JPL',
        'Descripción de la zona: «Mountains, Craters and Plains». NASA/JPL',
        'Bruma de Plutón: «New Horizons Finds Blue Skies and Water Ice on Pluto». NASA',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Pluto: pits of Sputnik Planitia',
      description: '3D walk among the pits in the nitrogen ice of Pluto, with relief recreated from a New Horizons photograph.',
      sceneLabel: 'Recreated 3D terrain of pitted ice on Pluto',
      back: 'Back to Pluto',
      notice: 'Distant shapes: calculated from a photograph. Everything near you: invented.',
      about: [
        'A plain of nitrogen ice in Sputnik Planitia, inside the “heart” of Pluto, Tombaugh Regio. It is full of pits. According to NASA, they are typically hundreds of metres across and tens of metres deep, and may form as the ice fractures and evaporates. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong. The global relief by the USGS is of no use here: on such a flat plain it only shows noise.',
        'The photograph has about 83 metres per pixel. The calculated relief is more detailed out to about 5 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 80 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 14 July 2015, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Charon cannot be seen: this side always faces the other way. The Sun is so far away that it fits in one pixel: it looks like a very bright star. Pluto has very thin air with some haze. We do not draw it: how much of it would be seen from the ground is still to be verified.',
      ],
      sources: [
        'Photograph and position of the Sun: image lor_0299179724 from the New Horizons spacecraft. NASA/Johns Hopkins APL/Southwest Research Institute, PDS archive',
        'Description of the area: “Zooming in on Pluto’s Pattern of Pits”. NASA/JPL',
        'Description of the area: “Mountains, Craters and Plains”. NASA/JPL',
        'Haze of Pluto: “New Horizons Finds Blue Skies and Water Ice on Pluto”. NASA',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Pluton : creux de Sputnik Planitia',
      description: 'Promenade en 3D parmi les creux de la glace d’azote de Pluton, avec un relief recréé à partir d’une photo de New Horizons.',
      sceneLabel: 'Terrain 3D recréé de glace à creux de Pluton',
      back: 'Retour à Pluton',
      notice: 'Formes lointaines : calculées à partir d’une photo. Tout ce qui est près de vous : inventé.',
      about: [
        'Une plaine de glace d’azote dans Sputnik Planitia, à l’intérieur du « cœur » de Pluton, Tombaugh Regio. Elle est couverte de creux. Selon la NASA, ils mesurent en général des centaines de mètres de large et des dizaines de profondeur, et se forment peut-être quand la glace se fracture et s’évapore. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change. Le relief global de l’USGS ne nous sert pas ici : dans une plaine aussi lisse, il ne montre que du bruit.',
        'La photo a environ 83 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 5 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 80 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 14 juillet 2015, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Charon : cette face est toujours tournée de l’autre côté. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante. Pluton a un air très ténu avec un peu de brume. Nous ne la dessinons pas : ce qu’on en verrait depuis le sol reste à vérifier.',
      ],
      sources: [
        'Photo et position du Soleil : image lor_0299179724 de la sonde New Horizons. NASA/Johns Hopkins APL/Southwest Research Institute, archives PDS',
        'Description de la zone : « Zooming in on Pluto’s Pattern of Pits ». NASA/JPL',
        'Description de la zone : « Mountains, Craters and Plains ». NASA/JPL',
        'Brume de Pluton : « New Horizons Finds Blue Skies and Water Ice on Pluto ». NASA',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
