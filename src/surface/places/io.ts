import io from '../../data/io.json';
import jupiter from '../../data/jupiter.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/io-plain/photo-closer.ktx2?url';
import coarse from '../../assets/io-plain/coarse.ktx2?url';
import coarseRelief from '../../assets/io-plain/coarse-normal.ktx2?url';
import distance from '../../assets/io-plain/distance.bin?url';
import distanceInfo from '../../assets/io-plain/distance.json';
import farPhoto from '../../assets/io-plain/photo-far.ktx2?url';
import fine from '../../assets/io-plain/fine.ktx2?url';
import fineRelief from '../../assets/io-plain/fine-normal.ktx2?url';
import heights from '../../assets/io-plain/heights.bin?url';
import info from '../../assets/io-plain/terrain.json';
import photo from '../../assets/io-plain/photo.ktx2?url';
import rock from '../../assets/io-plain/rock.ktx2?url';
import rockRelief from '../../assets/io-plain/rock-normal.ktx2?url';
import tone from '../../assets/io-plain/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Llanura con escarcha y promontorios. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: io.properties.surfaceGravity.value,
  radius: io.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Bulicame Regio', id: 916 },
    feature: null,
    // Posición de la etiqueta de la foto. En Europa, algunas de Galileo estaban a más de 100 km: https://pubs.usgs.gov/publication/70230971
    margin: { metres: 100000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.2, pitch: -0.1 },
  ground: {
    pattern: 'desert',
    kinds: {
      fine: { colour: [208, 190, 128], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [178, 156, 98], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [112, 94, 66], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [84, 64, 42] },
      { at: 0.35, colour: [172, 138, 76] },
      { at: 0.65, colour: [222, 194, 122] },
      { at: 1, colour: [250, 240, 208] },
    ],
    distantTone: 0.42,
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
    colours: { light: [196, 176, 116], dark: [96, 80, 58] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, jupiter.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 6.2,
    fill: { sky: [170, 160, 130], ground: [214, 198, 150], strength: 0.25 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=go-ssi-c0539931900',
    'https://science.nasa.gov/photojournal/very-high-resolution-view-of-ios-surface/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Ío: llanura con escarcha',
      description: 'Paseo en 3D por una llanura volcánica de Ío, con una foto de la sonda Galileo y un relieve recreado.',
      sceneLabel: 'Terreno 3D recreado de una llanura de Ío',
      back: 'Volver a Ío',
      notice: 'Manchas claras y oscuras: de una foto. Relieve, suelo cercano y colores: inventados.',
      about: [
        'Llanura de Ío, a 31,8° norte, dentro de una de las fotos más detalladas que hizo la sonda Galileo de esta luna, el 22 de febrero de 2000. Según la NASA, en esta zona alternan manchas lisas y terreno rugoso, con capas claras y oscuras que la erosión ha dejado al descubierto. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'Las manchas claras y oscuras son reales, con unos 10 por 14 metros por píxel. Las alturas no: nadie ha medido el relieve de este sitio. Las ondulaciones y los escalones están inventados para que recuerden a esas capas.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 40 metros están inventadas, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 22 de febrero de 2000, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Júpiter no se ve: este lado mira siempre hacia el contrario.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C0539931900R de la sonda Galileo. NASA/JPL, archivo PDS',
        'Descripción de la zona: ficha PIA02562. NASA/JPL/University of Arizona',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Io: frosted plain',
      description: '3D walk across a volcanic plain on Io, with a photograph from the Galileo spacecraft and recreated relief.',
      sceneLabel: 'Recreated 3D terrain of a plain on Io',
      back: 'Back to Io',
      notice: 'Light and dark patches: from a photograph. Relief, nearby ground and colours: invented.',
      about: [
        'A plain on Io, at 31.8° north, inside one of the most detailed photographs the Galileo spacecraft took of this moon, on 22 February 2000. According to NASA, smooth patches and rough terrain alternate here, with light and dark layers exposed by erosion. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The light and dark patches are real, at about 10 by 14 metres per pixel. The heights are not: nobody has measured the relief of this place. The undulations and steps are invented to recall those layers.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 22 February 2000, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Jupiter cannot be seen: this side always faces the other way.',
      ],
      sources: [
        'Photograph and position of the Sun: image C0539931900R from the Galileo spacecraft. NASA/JPL, PDS archive',
        'Description of the area: PIA02562 caption. NASA/JPL/University of Arizona',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Io : plaine givrée',
      description: 'Promenade en 3D dans une plaine volcanique d’Io, avec une photo de la sonde Galileo et un relief recréé.',
      sceneLabel: 'Terrain 3D recréé d’une plaine d’Io',
      back: 'Retour à Io',
      notice: 'Taches claires et sombres : d’après une photo. Relief, sol proche et couleurs : inventés.',
      about: [
        'Une plaine d’Io, à 31,8° nord, dans l’une des photos les plus détaillées que la sonde Galileo ait prises de cette lune, le 22 février 2000. Selon la NASA, des taches lisses et des terrains accidentés y alternent, avec des couches claires et sombres mises au jour par l’érosion. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Les taches claires et sombres sont réelles, avec environ 10 mètres sur 14 par pixel. Les hauteurs, non : personne n’a mesuré le relief de cet endroit. Les ondulations et les marches sont inventées pour évoquer ces couches.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 40 mètres environ sont inventées, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 22 février 2000, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Jupiter : cette face est toujours tournée de l’autre côté.',
      ],
      sources: [
        'Photo et position du Soleil : image C0539931900R de la sonde Galileo. NASA/JPL, archives PDS',
        'Description de la zone : fiche PIA02562. NASA/JPL/University of Arizona',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
