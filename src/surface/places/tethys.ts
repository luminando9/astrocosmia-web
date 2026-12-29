import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import tethys from '../../data/tethys.json';
import closerPhoto from '../../assets/tethys-ground/photo-closer.ktx2?url';
import coarse from '../../assets/tethys-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/tethys-ground/coarse-normal.ktx2?url';
import distance from '../../assets/tethys-ground/distance.bin?url';
import distanceInfo from '../../assets/tethys-ground/distance.json';
import farPhoto from '../../assets/tethys-ground/photo-far.ktx2?url';
import fine from '../../assets/tethys-ground/fine.ktx2?url';
import fineRelief from '../../assets/tethys-ground/fine-normal.ktx2?url';
import heights from '../../assets/tethys-ground/heights.bin?url';
import info from '../../assets/tethys-ground/terrain.json';
import saturnTexture from '../../assets/tethys-ground/saturn.webp?url';
import photo from '../../assets/tethys-ground/photo.ktx2?url';
import rock from '../../assets/tethys-ground/rock.ktx2?url';
import rockRelief from '../../assets/tethys-ground/rock-normal.ktx2?url';
import tone from '../../assets/tethys-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Terreno de cráteres del norte. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: tethys.properties.surfaceGravity.value,
  radius: tethys.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Anticleia', id: 293 },
    // Lo que estaba movida la foto de Mimas, colocada con el mismo método y comprobada después.
    margin: { metres: 5800, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -2.4, pitch: 0.1 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [206, 206, 202], scale: 0.5, texture: fine, relief: fineRelief },
      coarse: { colour: [198, 199, 196], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [190, 195, 197], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [67, 68, 67] },
      { at: 0.35, colour: [166, 167, 165] },
      { at: 0.65, colour: [233, 233, 228] },
      { at: 1, colour: [246, 246, 246] },
    ],
    distantTone: 0.5,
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
    colours: { light: [213, 218, 221], dark: [118, 121, 122] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 3.8,
    fill: { sky: [150, 150, 152], ground: [246, 246, 242], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(saturn.properties.meanRadius.value, tethys.properties.orbitalDistance.value),
      texture: saturnTexture,
      brightness: 2.4,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1825947970',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Tetis: terreno de cráteres del norte',
      description: 'Paseo en 3D por el hielo de Tetis, con relieve calculado a partir de una foto de Cassini.',
      sceneLabel: 'Terreno 3D de hielo con cráteres de Tetis',
      back: 'Volver a Tetis',
      notice: 'Relieve: calculado por este sitio a partir de una foto. Suelo cercano: inventado.',
      about: [
        'Terreno de hielo del norte de Tetis, con cráteres gastados y, al norte, un valle ancho de paredes rectas. Lo fotografió la sonda Cassini el 11 de noviembre de 2015. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca.',
        'La foto tiene unos 54 metros por píxel. El relieve calculado tiene más detalle hasta unos 4 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 110 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 11 de noviembre de 2015, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Saturno está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. Sus anillos no se dibujan: desde aquí se ven de canto, como una línea.',
      ],
      sources: [
        'Foto y posición del Sol: imagen N1825947970 de la sonda Cassini. NASA/JPL/Space Science Institute, archivo PDS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Tethys: northern cratered terrain',
      description: '3D walk across the ice of Tethys, with relief calculated from a Cassini photograph.',
      sceneLabel: '3D terrain of cratered ice on Tethys',
      back: 'Back to Tethys',
      notice: 'Relief: calculated by this site from a photograph. Nearby ground: invented.',
      about: [
        'Icy terrain in the north of Tethys, with worn craters and, to the north, a wide straight-walled valley. The Cassini spacecraft photographed it on 11 November 2015. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong.',
        'The photograph has about 54 metres per pixel. The calculated relief is more detailed out to about 4 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 110 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 11 November 2015, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Saturn is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. Its rings are not drawn: from here they are seen edge-on, as a line.',
      ],
      sources: [
        'Photograph and position of the Sun: image N1825947970 from the Cassini spacecraft. NASA/JPL/Space Science Institute, PDS archive',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Téthys : terrain à cratères du nord',
      description: 'Promenade en 3D sur la glace de Téthys, avec un relief calculé à partir d’une photo de Cassini.',
      sceneLabel: 'Terrain 3D de glace à cratères de Téthys',
      back: 'Retour à Téthys',
      notice: 'Relief : calculé par ce site à partir d’une photo. Sol proche : inventé.',
      about: [
        'Un terrain de glace du nord de Téthys, avec des cratères usés et, au nord, une large vallée aux parois droites. La sonde Cassini l’a photographié le 11 novembre 2015. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change.',
        'La photo a environ 54 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 4 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 110 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 11 novembre 2015, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Saturne est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Ses anneaux ne sont pas dessinés : d’ici, on les voit par la tranche, comme une ligne.',
      ],
      sources: [
        'Photo et position du Soleil : image N1825947970 de la sonde Cassini. NASA/JPL/Space Science Institute, archives PDS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
