import ganymede from '../../data/ganymede.json';
import jupiter from '../../data/jupiter.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/harpagia/photo-closer.ktx2?url';
import coarse from '../../assets/harpagia/coarse.ktx2?url';
import coarseRelief from '../../assets/harpagia/coarse-normal.ktx2?url';
import distance from '../../assets/harpagia/distance.bin?url';
import distanceInfo from '../../assets/harpagia/distance.json';
import farPhoto from '../../assets/harpagia/photo-far.ktx2?url';
import fine from '../../assets/harpagia/fine.ktx2?url';
import fineRelief from '../../assets/harpagia/fine-normal.ktx2?url';
import heights from '../../assets/harpagia/heights.bin?url';
import info from '../../assets/harpagia/terrain.json';
import photo from '../../assets/harpagia/photo.ktx2?url';
import jupiterTexture from '../../assets/harpagia/jupiter.webp?url';
import rock from '../../assets/harpagia/rock.ktx2?url';
import rockRelief from '../../assets/harpagia/rock-normal.ktx2?url';
import tone from '../../assets/harpagia/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Crestas de Harpagia Sulcus. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: ganymede.properties.surfaceGravity.value,
  radius: ganymede.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Harpagia Sulcus', id: 2371 },
    // Posición de la etiqueta de la foto. En Europa, algunas de Galileo estaban a más de 100 km: https://pubs.usgs.gov/publication/70230971
    margin: { metres: 100000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.6, pitch: -0.12 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [134, 126, 114], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [148, 140, 128], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [172, 166, 156], scale: 0.5, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [52, 47, 41] },
      { at: 0.36, colour: [128, 120, 108] },
      { at: 0.65, colour: [172, 165, 153] },
      { at: 1, colour: [226, 222, 212] },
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
    share: { least: 0.08, most: 0.8, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [176, 170, 160], dark: [104, 97, 87] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, jupiter.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5,
    fill: { sky: [160, 156, 148], ground: [190, 184, 174], strength: 0.25 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // Siempre mira a la luna la misma cara de su planeta en el cielo: está quieto, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(jupiter.properties.meanRadius.value, ganymede.properties.orbitalDistance.value),
      texture: jupiterTexture,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=go-ssi-c0552443500',
    'https://science.nasa.gov/photojournal/not-so-smooth-bright-terrain-of-harpagia-sulcus/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Ganímedes: Harpagia Sulcus',
      description: 'Paseo en 3D entre las crestas y cráteres de Harpagia Sulcus, en Ganímedes, con relieve calculado a partir de una foto de Galileo.',
      sceneLabel: 'Terreno 3D de Harpagia Sulcus, en Ganímedes',
      back: 'Volver a Ganímedes',
      notice: 'Relieve: calculado por este sitio a partir de una foto. Suelo cercano: inventado.',
      about: [
        'Harpagia Sulcus, a 15,6° sur y 50,2° este, en el terreno claro de Ganímedes. En las fotos de las sondas Voyager parecía llana como una pista de hockey, según la NASA. Las de la sonda Galileo, del 20 de mayo de 2000, mostraron que está llena de altibajos. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca.',
        'La foto tiene 16 metros por píxel. El relieve calculado llega a unos 3 kilómetros y la foto, a 4; más allá, todo es inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 40 metros están inventadas, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 20 de mayo de 2000, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Júpiter está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. Ese día estaba casi delante del Sol, así que solo se ve iluminado un borde fino.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C0552443500R de la sonda Galileo. NASA/JPL, archivo PDS',
        'Descripción de la zona: ficha PIA02581. NASA/JPL/Brown University',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Ganymede: Harpagia Sulcus',
      description: '3D walk among the ridges and craters of Harpagia Sulcus, on Ganymede, with relief calculated from a Galileo photograph.',
      sceneLabel: '3D terrain of Harpagia Sulcus, on Ganymede',
      back: 'Back to Ganymede',
      notice: 'Relief: calculated by this site from a photograph. Nearby ground: invented.',
      about: [
        'Harpagia Sulcus, at 15.6° south and 50.2° east, in the bright terrain of Ganymede. In the photographs from the Voyager spacecraft it looked as flat as a hockey rink, according to NASA. Those from the Galileo spacecraft, on 20 May 2000, showed that it is full of ups and downs. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong.',
        'The photograph has 16 metres per pixel. The calculated relief reaches about 3 kilometres and the photograph, 4; beyond that, everything is invented.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 20 May 2000, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Jupiter is always in the same place in the sky, with its proper size and phase. That day it was almost in front of the Sun, so only a thin edge looks lit.',
      ],
      sources: [
        'Photograph and position of the Sun: image C0552443500R from the Galileo spacecraft. NASA/JPL, PDS archive',
        'Description of the area: PIA02581 caption. NASA/JPL/Brown University',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Ganymède : Harpagia Sulcus',
      description: 'Promenade en 3D parmi les crêtes et les cratères d’Harpagia Sulcus, sur Ganymède, avec un relief calculé à partir d’une photo de Galileo.',
      sceneLabel: 'Terrain 3D d’Harpagia Sulcus, sur Ganymède',
      back: 'Retour à Ganymède',
      notice: 'Relief : calculé par ce site à partir d’une photo. Sol proche : inventé.',
      about: [
        'Harpagia Sulcus, à 15,6° sud et 50,2° est, dans le terrain clair de Ganymède. Sur les photos des sondes Voyager, elle semblait plate comme une patinoire de hockey, selon la NASA. Celles de la sonde Galileo, du 20 mai 2000, ont montré qu’elle est pleine de creux et de bosses. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change.',
        'La photo a 16 mètres par pixel. Le relief calculé va jusqu’à 3 kilomètres environ et la photo, jusqu’à 4 ; au-delà, tout est inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 40 mètres environ sont inventées, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 20 mai 2000, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Jupiter est toujours au même endroit du ciel, avec sa taille et sa phase réelles. Ce jour-là, il était presque devant le Soleil : on n’en voit qu’un bord fin éclairé.',
      ],
      sources: [
        'Photo et position du Soleil : image C0552443500R de la sonde Galileo. NASA/JPL, archives PDS',
        'Description de la zone : fiche PIA02581. NASA/JPL/Brown University',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
