import neptune from '../../data/neptune.json';
import sun from '../../data/sun.json';
import triton from '../../data/triton.json';
import closerPhoto from '../../assets/triton-ground/photo-closer.ktx2?url';
import coarse from '../../assets/triton-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/triton-ground/coarse-normal.ktx2?url';
import distance from '../../assets/triton-ground/distance.bin?url';
import distanceInfo from '../../assets/triton-ground/distance.json';
import farPhoto from '../../assets/triton-ground/photo-far.ktx2?url';
import fine from '../../assets/triton-ground/fine.ktx2?url';
import fineRelief from '../../assets/triton-ground/fine-normal.ktx2?url';
import heights from '../../assets/triton-ground/heights.bin?url';
import info from '../../assets/triton-ground/terrain.json';
import neptuneTexture from '../../assets/triton-ground/neptune.webp?url';
import photo from '../../assets/triton-ground/photo.ktx2?url';
import rock from '../../assets/triton-ground/rock.ktx2?url';
import rockRelief from '../../assets/triton-ground/rock-normal.ktx2?url';
import tone from '../../assets/triton-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Terreno de melón. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: triton.properties.surfaceGravity.value,
  radius: triton.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    // Dos grados: la orientación de la foto es aproximada.
    margin: { metres: 47000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -2.2, pitch: 0.0 },
  ground: {
    pattern: 'ice',
    kinds: {
      fine: { colour: [198, 184, 176], scale: 0.5, texture: fine, relief: fineRelief },
      coarse: { colour: [188, 174, 166], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [204, 193, 187], scale: 0.3, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [64, 59, 56] },
      { at: 0.35, colour: [158, 146, 139] },
      { at: 0.65, colour: [224, 208, 199] },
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
    share: { least: 0.03, most: 0.55, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [228, 216, 209], dark: [126, 120, 116] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, neptune.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4,
    fill: { sky: [150, 150, 152], ground: [238, 221, 211], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(neptune.properties.meanRadius.value, triton.properties.orbitalDistance.value),
      texture: neptuneTexture,
      brightness: 2.4,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-n-c1139623',
    'https://science.nasa.gov/photojournal/triton-high-resolution-view-of-northern-hemisphere/',
    'https://arxiv.org/abs/2411.12031',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Tritón: terreno de melón',
      description: 'Paseo en 3D por el terreno de hoyos y crestas de Tritón, con Neptuno en el cielo y relieve recreado a partir de una foto de la Voyager 2.',
      sceneLabel: 'Terreno 3D recreado de Tritón con Neptuno en el cielo',
      back: 'Volver a Tritón',
      notice: 'Formas lejanas: calculadas a partir de una foto. Todo lo que tienes cerca: inventado.',
      about: [
        'Terreno del norte de Tritón que recuerda a la piel de un melón: hoyos redondeados separados por crestas. Según la NASA, probablemente no son cráteres de impacto. La sonda Voyager 2 lo fotografió el 25 de agosto de 1989. Es la única que ha pasado por aquí. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca. La orientación de la foto es aproximada: el sitio puede estar movido uno o dos grados. Hemos añadido ondulaciones inventadas de hasta unos 3 kilómetros de ancho: a esa escala la foto apenas enseña nada.',
        'La foto tiene unos 430 metros por píxel. El relieve calculado tiene más detalle hasta unos 12 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 400 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 25 de agosto de 1989, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Neptuno está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante. Tritón tiene un aire muy tenue con algo de bruma. No la dibujamos: cuánto se vería desde el suelo está pendiente de verificar. Neptuno está casi encima de ti: mira hacia arriba.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C1139623 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de la zona: «Triton - High Resolution View of Northern Hemisphere». NASA/JPL',
        'Atmósfera de Tritón: artículo arXiv 2411.12031',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Triton: cantaloupe terrain',
      description: '3D walk on the terrain of hollows and ridges of Triton, with Neptune in the sky and relief recreated from a Voyager 2 photograph.',
      sceneLabel: 'Recreated 3D terrain of Triton with Neptune in the sky',
      back: 'Back to Triton',
      notice: 'Distant shapes: calculated from a photograph. Everything near you: invented.',
      about: [
        'Terrain in the north of Triton that looks like the skin of a cantaloupe melon: rounded hollows separated by ridges. According to NASA, they are probably not impact craters. The Voyager 2 spacecraft photographed it on 25 August 1989. It is the only one that has passed by. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong. The orientation of the photograph is approximate: the place may be off by one or two degrees. We added invented undulations up to about 3 kilometres wide: at that scale the photograph shows hardly anything.',
        'The photograph has about 430 metres per pixel. The calculated relief is more detailed out to about 12 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 400 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 25 August 1989, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Neptune is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star. Triton has very thin air with some haze. We do not draw it: how much of it would be seen from the ground is still to be verified. Neptune is almost overhead: look up.',
      ],
      sources: [
        'Photograph and position of the Sun: image C1139623 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of the area: “Triton - High Resolution View of Northern Hemisphere”. NASA/JPL',
        'Atmosphere of Triton: article arXiv 2411.12031',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Triton : terrain en peau de melon',
      description: 'Promenade en 3D sur le terrain de creux et de crêtes de Triton, avec Neptune dans le ciel et un relief recréé à partir d’une photo de Voyager 2.',
      sceneLabel: 'Terrain 3D recréé de Triton avec Neptune dans le ciel',
      back: 'Retour à Triton',
      notice: 'Formes lointaines : calculées à partir d’une photo. Tout ce qui est près de vous : inventé.',
      about: [
        'Un terrain du nord de Triton qui rappelle la peau d’un melon : des creux arrondis séparés par des crêtes. Selon la NASA, ce ne sont probablement pas des cratères d’impact. La sonde Voyager 2 l’a photographié le 25 août 1989. C’est la seule à être passée ici. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change. L’orientation de la photo est approximative : l’endroit peut être décalé d’un ou deux degrés. Nous avons ajouté des ondulations inventées, larges de 3 kilomètres au plus environ : à cette échelle, la photo ne montre presque rien.',
        'La photo a environ 430 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 12 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 400 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 25 août 1989, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Neptune est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante. Triton a un air très ténu avec un peu de brume. Nous ne la dessinons pas : ce qu’on en verrait depuis le sol reste à vérifier. Neptune est presque au-dessus de vous : levez les yeux.',
      ],
      sources: [
        'Photo et position du Soleil : image C1139623 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description de la zone : « Triton - High Resolution View of Northern Hemisphere ». NASA/JPL',
        'Atmosphère de Triton : article arXiv 2411.12031',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
