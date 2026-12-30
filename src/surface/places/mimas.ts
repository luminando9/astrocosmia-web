import mimas from '../../data/mimas.json';
import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/mimas-ground/photo-closer.ktx2?url';
import coarse from '../../assets/mimas-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/mimas-ground/coarse-normal.ktx2?url';
import distance from '../../assets/mimas-ground/distance.bin?url';
import distanceInfo from '../../assets/mimas-ground/distance.json';
import farPhoto from '../../assets/mimas-ground/photo-far.ktx2?url';
import fine from '../../assets/mimas-ground/fine.ktx2?url';
import fineRelief from '../../assets/mimas-ground/fine-normal.ktx2?url';
import heights from '../../assets/mimas-ground/heights.bin?url';
import info from '../../assets/mimas-ground/terrain.json';
import saturnTexture from '../../assets/mimas-ground/saturn.webp?url';
import photo from '../../assets/mimas-ground/photo.ktx2?url';
import rock from '../../assets/mimas-ground/rock.ktx2?url';
import rockRelief from '../../assets/mimas-ground/rock-normal.ktx2?url';
import tone from '../../assets/mimas-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Llanura con cráteres. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: mimas.properties.surfaceGravity.value,
  radius: mimas.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: null,
    // Un punto del modelo medido con el que se encajó la foto.
    margin: { metres: 500, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.45, pitch: 0.12 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [186, 187, 188], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [176, 178, 180], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [194, 197, 200], scale: 0.35, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [60, 61, 61] },
      { at: 0.35, colour: [148, 150, 151] },
      { at: 0.65, colour: [210, 211, 212] },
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
    colours: { light: [217, 221, 224], dark: [120, 122, 124] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 4.2,
    fill: { sky: [150, 150, 152], ground: [223, 224, 226], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(saturn.properties.meanRadius.value, mimas.properties.orbitalDistance.value),
      texture: saturnTexture,
      brightness: 2.4,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1644777693',
    'https://sbn.psi.edu/pds/resource/mimasshape.html',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Mimas: llanura con cráteres',
      description: 'Paseo en 3D entre los cráteres de Mimas, con relieve calculado a partir de una foto de Cassini y Saturno en el horizonte.',
      sceneLabel: 'Terreno 3D recreado de Mimas con Saturno en el horizonte',
      back: 'Volver a Mimas',
      notice: 'Formas lejanas: calculadas a partir de una foto. Todo lo que tienes cerca: inventado.',
      about: [
        'Llanura llena de cráteres de Mimas, fotografiada por la sonda Cassini el 13 de febrero de 2010. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'En lo grande, el relieve sale del modelo medido de la forma de Mimas, con un punto cada medio kilómetro. Lo menor lo hemos calculado para este sitio con el brillo y las sombras de la foto: es una estimación que nadie ha publicado. La NASA no indica su orientación exacta: la hemos hallado comparándola con el modelo, así que puede estar movida unos cientos de metros.',
        'La foto tiene unos 94 metros por píxel. El relieve calculado tiene más detalle hasta unos 6 kilómetros; más lejos es más basto y, donde no llega la foto, inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y los cráteres y formas de menos de unos 150 metros están inventados, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 13 de febrero de 2010, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Saturno está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. Sus anillos no se dibujan: desde aquí se ven de canto, como una línea.',
      ],
      sources: [
        'Foto y posición del Sol: imagen N1644777693 de la sonda Cassini. NASA/JPL/Space Science Institute, archivo PDS',
        'Forma: modelo de Mimas de Robert Gaskell, V2.0. NASA, archivo PDS. Interpolado y completado',
      ],
      licence: 'El modelo es una obra del Gobierno de Estados Unidos, según el catálogo de datos de la NASA. Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Mimas: cratered plain',
      description: '3D walk among the craters of Mimas, with relief calculated from a Cassini photograph and Saturn on the horizon.',
      sceneLabel: 'Recreated 3D terrain of Mimas with Saturn on the horizon',
      back: 'Back to Mimas',
      notice: 'Distant shapes: calculated from a photograph. Everything near you: invented.',
      about: [
        'A plain full of craters on Mimas, photographed by the Cassini spacecraft on 13 February 2010. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'At large scale, the relief comes from the measured model of the shape of Mimas, with a point every half kilometre. We calculated smaller shapes for this site from the brightness and shadows of the photograph: it is an estimate that nobody has published. NASA does not give its exact orientation: we found it by comparing it with the model, so it may be off by a few hundred metres.',
        'The photograph has about 94 metres per pixel. The calculated relief is more detailed out to about 6 kilometres; farther away it is coarser and, beyond the photograph, invented.',
        'Nobody has photographed this ground up close. The textures, the stones and the craters and shapes smaller than about 150 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 13 February 2010, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Saturn is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. Its rings are not drawn: from here they are seen edge-on, as a line.',
      ],
      sources: [
        'Photograph and position of the Sun: image N1644777693 from the Cassini spacecraft. NASA/JPL/Space Science Institute, PDS archive',
        'Shape: model of Mimas by Robert Gaskell, V2.0. NASA, PDS archive. Interpolated and completed',
      ],
      licence: 'The model is a US government work, according to NASA’s data catalogue. NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Mimas : plaine à cratères',
      description: 'Promenade en 3D parmi les cratères de Mimas, avec un relief calculé à partir d’une photo de Cassini et Saturne à l’horizon.',
      sceneLabel: 'Terrain 3D recréé de Mimas avec Saturne à l’horizon',
      back: 'Retour à Mimas',
      notice: 'Formes lointaines : calculées à partir d’une photo. Tout ce qui est près de vous : inventé.',
      about: [
        'Une plaine criblée de cratères sur Mimas, photographiée par la sonde Cassini le 13 février 2010. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'À grande échelle, le relief vient du modèle mesuré de la forme de Mimas, avec un point tous les cinq cents mètres. Nous avons calculé les formes plus petites pour ce site à partir de la luminosité et des ombres de la photo : c’est une estimation que personne n’a publiée. La NASA n’indique pas son orientation exacte : nous l’avons trouvée en la comparant au modèle, elle peut donc être décalée de quelques centaines de mètres.',
        'La photo a environ 94 mètres par pixel. Le relief calculé est plus détaillé jusqu’à 6 kilomètres environ ; plus loin il est plus grossier et, au-delà de la photo, inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres, ainsi que les cratères et les formes de moins de 150 mètres environ sont inventés, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 13 février 2010, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Saturne est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Ses anneaux ne sont pas dessinés : d’ici, on les voit par la tranche, comme une ligne.',
      ],
      sources: [
        'Photo et position du Soleil : image N1644777693 de la sonde Cassini. NASA/JPL/Space Science Institute, archives PDS',
        'Forme : modèle de Mimas de Robert Gaskell, V2.0. NASA, archives PDS. Interpolé et complété',
      ],
      licence: 'Le modèle est une œuvre du gouvernement des États-Unis, selon le catalogue de données de la NASA. Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
