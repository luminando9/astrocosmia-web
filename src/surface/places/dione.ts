import dione from '../../data/dione.json';
import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/dione-ground/photo-closer.ktx2?url';
import coarse from '../../assets/dione-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/dione-ground/coarse-normal.ktx2?url';
import distance from '../../assets/dione-ground/distance.bin?url';
import distanceInfo from '../../assets/dione-ground/distance.json';
import farPhoto from '../../assets/dione-ground/photo-far.ktx2?url';
import fine from '../../assets/dione-ground/fine.ktx2?url';
import fineRelief from '../../assets/dione-ground/fine-normal.ktx2?url';
import heights from '../../assets/dione-ground/heights.bin?url';
import info from '../../assets/dione-ground/terrain.json';
import photo from '../../assets/dione-ground/photo.ktx2?url';
import rock from '../../assets/dione-ground/rock.ktx2?url';
import rockRelief from '../../assets/dione-ground/rock-normal.ktx2?url';
import tone from '../../assets/dione-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Acantilados de hielo. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: dione.properties.surfaceGravity.value,
  radius: dione.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Amastrus', id: 14341, near: true },
    // Lo que estaba movida la foto de Mimas, colocada con el mismo método y comprobada después.
    margin: { metres: 5800, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 1.2, pitch: 0.06 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [150, 148, 144], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [142, 140, 136], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [208, 212, 215], scale: 0.3, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [48, 48, 46] },
      { at: 0.35, colour: [119, 118, 114] },
      { at: 0.65, colour: [169, 167, 163] },
      { at: 1, colour: [213, 210, 204] },
    ],
    distantTone: 0.35,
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
    colours: { light: [233, 237, 241], dark: [129, 131, 133] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.4,
    fill: { sky: [150, 150, 152], ground: [180, 178, 173], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1507745522',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Dione: acantilados de hielo',
      description: 'Paseo en 3D junto a los acantilados de hielo claro de Dione, con relieve calculado a partir de una foto de Cassini.',
      sceneLabel: 'Terreno 3D de Dione junto a unos acantilados de hielo claro',
      back: 'Volver a Dione',
      notice: 'Relieve: calculado por este sitio a partir de una foto. Suelo cercano: inventado.',
      about: [
        'Llanura gris de Dione al pie de unos acantilados de hielo claro, que quedan al oeste y al noroeste. Los fotografió la sonda Cassini el 11 de octubre de 2005. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca. Aquí pasa con los acantilados: el hielo limpio brilla más, y su altura puede estar exagerada.',
        'La foto tiene unos 29 metros por píxel. El relieve calculado tiene más detalle hasta unos 3 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 80 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 11 de octubre de 2005, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Saturno no se ve: este lado mira siempre hacia el contrario.',
      ],
      sources: [
        'Foto y posición del Sol: imagen N1507745522 de la sonda Cassini. NASA/JPL/Space Science Institute, archivo PDS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Dione: ice cliffs',
      description: '3D walk beside the bright ice cliffs of Dione, with relief calculated from a Cassini photograph.',
      sceneLabel: '3D terrain of Dione beside bright ice cliffs',
      back: 'Back to Dione',
      notice: 'Relief: calculated by this site from a photograph. Nearby ground: invented.',
      about: [
        'A grey plain on Dione at the foot of bright ice cliffs, to the west and north-west. The Cassini spacecraft photographed them on 11 October 2005. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong. That is the case for the cliffs here: clean ice is brighter, and their height may be exaggerated.',
        'The photograph has about 29 metres per pixel. The calculated relief is more detailed out to about 3 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 80 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 11 October 2005, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Saturn cannot be seen: this side always faces the other way.',
      ],
      sources: [
        'Photograph and position of the Sun: image N1507745522 from the Cassini spacecraft. NASA/JPL/Space Science Institute, PDS archive',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Dioné : falaises de glace',
      description: 'Promenade en 3D près des falaises de glace claire de Dioné, avec un relief calculé à partir d’une photo de Cassini.',
      sceneLabel: 'Terrain 3D de Dioné près de falaises de glace claire',
      back: 'Retour à Dioné',
      notice: 'Relief : calculé par ce site à partir d’une photo. Sol proche : inventé.',
      about: [
        'Une plaine grise de Dioné au pied de falaises de glace claire, à l’ouest et au nord-ouest. La sonde Cassini les a photographiées le 11 octobre 2005. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change. C’est le cas des falaises ici : la glace propre brille plus, et leur hauteur peut être exagérée.',
        'La photo a environ 29 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 3 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 80 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 11 octobre 2005, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Saturne : cette face est toujours tournée de l’autre côté.',
      ],
      sources: [
        'Photo et position du Soleil : image N1507745522 de la sonde Cassini. NASA/JPL/Space Science Institute, archives PDS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
