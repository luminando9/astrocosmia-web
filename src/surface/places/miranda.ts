import miranda from '../../data/miranda.json';
import sun from '../../data/sun.json';
import uranus from '../../data/uranus.json';
import closerPhoto from '../../assets/miranda-ground/photo-closer.ktx2?url';
import coarse from '../../assets/miranda-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/miranda-ground/coarse-normal.ktx2?url';
import distance from '../../assets/miranda-ground/distance.bin?url';
import distanceInfo from '../../assets/miranda-ground/distance.json';
import farPhoto from '../../assets/miranda-ground/photo-far.ktx2?url';
import fine from '../../assets/miranda-ground/fine.ktx2?url';
import fineRelief from '../../assets/miranda-ground/fine-normal.ktx2?url';
import heights from '../../assets/miranda-ground/heights.bin?url';
import info from '../../assets/miranda-ground/terrain.json';
import uranusTexture from '../../assets/miranda-ground/uranus.webp?url';
import photo from '../../assets/miranda-ground/photo.ktx2?url';
import rock from '../../assets/miranda-ground/rock.ktx2?url';
import rockRelief from '../../assets/miranda-ground/rock-normal.ktx2?url';
import tone from '../../assets/miranda-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Junto a Argier Rupes. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: miranda.properties.surfaceGravity.value,
  radius: miranda.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Argier Rupes', id: 365, near: true },
    // Un píxel de la foto.
    margin: { metres: 280, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.0, pitch: 0.1 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [146, 148, 150], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [138, 141, 144], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [160, 163, 166], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [47, 48, 49] },
      { at: 0.35, colour: [116, 118, 121] },
      { at: 0.65, colour: [165, 167, 169] },
      { at: 1, colour: [207, 210, 213] },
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
    colours: { light: [179, 183, 186], dark: [99, 101, 103] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.6,
    fill: { sky: [150, 150, 152], ground: [175, 178, 180], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(uranus.properties.meanRadius.value, miranda.properties.orbitalDistance.value),
      texture: uranusTexture,
      brightness: 1.8,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684629',
    'https://science.nasa.gov/photojournal/miranda-chevron-grooves',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Miranda: junto a Argier Rupes',
      description: 'Paseo en 3D junto a los acantilados de Argier Rupes, en Miranda, con Urano en el cielo y relieve recreado a partir de una foto de la Voyager 2.',
      sceneLabel: 'Terreno 3D recreado de Miranda junto a Argier Rupes, con Urano en el cielo',
      back: 'Volver a Miranda',
      notice: 'Formas lejanas: calculadas a partir de una foto. Todo lo que tienes cerca: inventado.',
      about: [
        'Argier Rupes, un escarpe de 141 kilómetros junto al terreno con surcos de Inverness Corona. La sonda Voyager 2 pasó por aquí el 24 de enero de 1986. Es la única que lo ha hecho. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca. La orientación de la foto la hemos hallado comparándola con otra en la que se ve el borde de la luna.',
        'La foto tiene unos 280 metros por píxel. El relieve calculado tiene más detalle hasta unos 9 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 400 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 24 de enero de 1986, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Urano está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C2684629 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de la zona: «Miranda - “Chevron” Grooves». NASA/JPL',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Miranda: near Argier Rupes',
      description: '3D walk near the scarps of Argier Rupes, on Miranda, with Uranus in the sky and relief recreated from a Voyager 2 photograph.',
      sceneLabel: 'Recreated 3D terrain of Miranda near Argier Rupes, with Uranus in the sky',
      back: 'Back to Miranda',
      notice: 'Distant shapes: calculated from a photograph. Everything near you: invented.',
      about: [
        'Argier Rupes, a scarp 141 kilometres long beside the grooved terrain of Inverness Corona. The Voyager 2 spacecraft passed by on 24 January 1986. It is the only one that has. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong. We found the orientation of the photograph by comparing it with another one that shows the edge of the moon.',
        'The photograph has about 280 metres per pixel. The calculated relief is more detailed out to about 9 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 400 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 24 January 1986, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Uranus is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image C2684629 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of the area: “Miranda - “Chevron” Grooves”. NASA/JPL',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Miranda : près d’Argier Rupes',
      description: 'Promenade en 3D près des escarpements d’Argier Rupes, sur Miranda, avec Uranus dans le ciel et un relief recréé à partir d’une photo de Voyager 2.',
      sceneLabel: 'Terrain 3D recréé de Miranda près d’Argier Rupes, avec Uranus dans le ciel',
      back: 'Retour à Miranda',
      notice: 'Formes lointaines : calculées à partir d’une photo. Tout ce qui est près de vous : inventé.',
      about: [
        'Argier Rupes, un escarpement de 141 kilomètres près du terrain strié d’Inverness Corona. La sonde Voyager 2 est passée ici le 24 janvier 1986. C’est la seule à l’avoir fait. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change. Nous avons trouvé l’orientation de la photo en la comparant à une autre où l’on voit le bord de la lune.',
        'La photo a environ 280 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 9 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 400 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 24 janvier 1986, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Uranus est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image C2684629 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description de la zone : « Miranda - “Chevron” Grooves ». NASA/JPL',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
