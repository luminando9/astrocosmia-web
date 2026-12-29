import mercury from '../../data/mercury.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/sholem-aleichem/photo-closer.ktx2?url';
import coarse from '../../assets/sholem-aleichem/coarse.ktx2?url';
import coarseRelief from '../../assets/sholem-aleichem/coarse-normal.ktx2?url';
import distance from '../../assets/sholem-aleichem/distance.bin?url';
import distanceInfo from '../../assets/sholem-aleichem/distance.json';
import farPhoto from '../../assets/sholem-aleichem/photo-far.ktx2?url';
import fine from '../../assets/sholem-aleichem/fine.ktx2?url';
import fineRelief from '../../assets/sholem-aleichem/fine-normal.ktx2?url';
import heights from '../../assets/sholem-aleichem/heights.bin?url';
import info from '../../assets/sholem-aleichem/terrain.json';
import photo from '../../assets/sholem-aleichem/photo.ktx2?url';
import rock from '../../assets/sholem-aleichem/rock.ktx2?url';
import rockRelief from '../../assets/sholem-aleichem/rock-normal.ktx2?url';
import tone from '../../assets/sholem-aleichem/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/**
 * El Sol cuando se tomó la foto orbital, el 29 de agosto de 2014: punto de Mercurio que lo tenía encima y
 * distancia en km. De la etiqueta de la imagen CN1051631967M_IF_5, en el archivo PDS de la NASA.
 */
const SUN = { latitude: -0.00639, longitude: 314.26675, distance: 66097905 };

/** Hondonadas de Sholem Aleichem. Los datos se preparan con los guiones scripts/*-mercury*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: mercury.properties.surfaceGravity.value,
  radius: mercury.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Sholem Aleichem', id: 5495 },
    // Un píxel del mapa global con el que se comparó. El error de la foto no está verificado.
    margin: { metres: 665, basis: 'estimated' },
    altitude: { from: { radius: 2439400 }, step: 10 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  // La hondonada, al oeste.
  view: { yaw: 1.85, pitch: -0.18 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [104, 98, 92], scale: 0.8, texture: fine, relief: fineRelief },
      coarse: { colour: [116, 109, 101], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [132, 125, 116], scale: 0.6, texture: rock, relief: rockRelief },
    },
    // Casi neutros: la foto es en blanco y negro. Los halos claros son los de las hondonadas.
    tones: [
      { at: 0, colour: [40, 38, 36] },
      { at: 0.37, colour: [104, 98, 92] },
      { at: 0.65, colour: [142, 136, 128] },
      { at: 1, colour: [180, 175, 167] },
    ],
    distantTone: 0.37,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 8, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 8, reach: 50 },
      { smallest: 0.5, largest: 2.4, cell: 16, most: 6, reach: 260 },
    ],
    // El mapa marca dónde cambia más el brillo de la foto: los bordes y el fondo accidentado.
    map: tone,
    mapRange: [0.05, 0.8],
    share: { least: 0.08, most: 0.8, foot: 0.45 },
    dark: { all: 0.2, foot: 0.2 },
    colours: { light: [142, 135, 126], dark: [92, 87, 81] },
  },
  light: {
    ...skyPosition(info.centre, SUN),
    sunSize: apparentSize(sun.properties.meanRadius.value, SUN.distance),
    colour: [255, 255, 255],
    strength: 5.2,
    // Sin aire solo llega la luz que devuelve el propio suelo.
    fill: { sky: [150, 146, 140], ground: [186, 180, 172], strength: 0.25 },
    shadow: { blur: 0.9, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://www.mdpi.com/2072-4292/12/23/3989',
    'https://ode.rsl.wustl.edu/mercury/',
    'https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m',
  ],
  terms: [
    { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Mercurio: hondonadas de Sholem Aleichem',
      description: 'Paseo en 3D entre las hondonadas brillantes de la cuenca Sholem Aleichem, en Mercurio, con relieve calculado a partir de una foto de MESSENGER.',
      sceneLabel: 'Terreno 3D de una hondonada de la cuenca Sholem Aleichem, en Mercurio',
      back: 'Volver a Mercurio',
      notice: 'Relieve: calculado a partir de una foto. Suelo cercano y piedras: recreados, sin fotos.',
      about: [
        'Una de las hondonadas («hollows») de la cuenca Sholem Aleichem: hoyos poco profundos, de fondo llano y borde claro, que se conocen sobre todo en Mercurio. Se cree que se forman cuando parte de la roca se pierde al espacio. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve es parcial: no se midió directamente. Tres investigadores lo calcularon a partir de las sombras y el brillo de una sola foto, con un punto cada 3,3 metros. Las formas son fiables, pero las alturas exactas no tanto. Entre dos puntos se interpola.',
        'La foto es de la sonda MESSENGER, con unos 3 metros por píxel. Nadie ha fotografiado Mercurio a ras de suelo. El polvo, los terrones y la roca que ves a tus pies están inventados por completo, igual que los cráteres de menos de unos metros y la forma, el tamaño y la posición de las piedras.',
        'A lo lejos, el relieve viene de un mapa de todo el planeta con un punto cada 665 metros, así que es muy suave. La foto llega a algo más de 1 kilómetro; más allá hay un solo color.',
        'Sin aire apreciable, el cielo es negro también de día y no hay bruma. El Sol está donde estaba cuando se tomó la foto, el 29 de agosto de 2014, y tiene el tamaño con que se veía ese día: algo más del doble que desde la Tierra. El brillo del suelo se ha aumentado. La foto es en blanco y negro, y el tono pardo es ilustrativo.',
      ],
      sources: [
        'Relieve cercano: Tenthoff, Wohlfarth y Wöhler (2020), «High Resolution Digital Terrain Models of Mercury», Remote Sensing 12, 3989. Interpolado y recortado',
        'Foto orbital y posición del Sol: imagen EN1051631967M de MESSENGER. NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington',
        'Relieve lejano: mapa global MESSENGER de 665 m, de Becker y otros (2016). USGS',
      ],
      licence: 'El relieve cercano se publica con licencia CC BY 4.0, que pide citar a sus autores e indicar los cambios. Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Mercury: Sholem Aleichem hollows',
      description: '3D walk among the bright hollows of the Sholem Aleichem basin on Mercury, with relief calculated from a MESSENGER photograph.',
      sceneLabel: '3D terrain of a hollow in the Sholem Aleichem basin, on Mercury',
      back: 'Back to Mercury',
      notice: 'Relief: calculated from a photograph. Nearby ground and stones: recreated, without photographs.',
      about: [
        'One of the hollows of the Sholem Aleichem basin: shallow pits with flat floors and bright rims, known mainly on Mercury. They are thought to form when part of the rock is lost to space. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is partial: it was not measured directly. Three researchers calculated it from the shadows and brightness of a single photograph, with one point every 3.3 metres. The shapes are reliable, but the exact heights less so. It is interpolated between two points.',
        'The photograph was taken by the MESSENGER spacecraft, at about 3 metres per pixel. Nobody has photographed Mercury from the ground. The dust, clods and rock at your feet are entirely invented, as are the craters smaller than a few metres and the shape, size and position of the stones.',
        'In the distance, the relief comes from a map of the whole planet with one point every 665 metres, so it is very smooth. The photograph reaches a little over 1 kilometre; beyond that there is a single colour.',
        'With no appreciable air, the sky is black even in daytime and there is no haze. The Sun is where it was when the photograph was taken, on 29 August 2014, and has the size it had that day: a little over twice as wide as seen from Earth. The ground has been brightened. The photograph is in black and white, and the brownish tint is illustrative.',
      ],
      sources: [
        'Nearby relief: Tenthoff, Wohlfarth and Wöhler (2020), “High Resolution Digital Terrain Models of Mercury”, Remote Sensing 12, 3989. Interpolated and cropped',
        'Orbital photograph and position of the Sun: MESSENGER image EN1051631967M. NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington',
        'Distant relief: 665 m global MESSENGER map, by Becker et al. (2016). USGS',
      ],
      licence: 'The nearby relief is published under the CC BY 4.0 licence, which asks for its authors to be credited and changes to be indicated. NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied.',
      stops: [],
    },
    fr: {
      title: 'Surface de Mercure : creux de Sholem Aleichem',
      description: 'Promenade en 3D parmi les creux brillants du bassin Sholem Aleichem, sur Mercure, avec un relief calculé à partir d’une photo de MESSENGER.',
      sceneLabel: 'Terrain 3D d’un creux du bassin Sholem Aleichem, sur Mercure',
      back: 'Retour à Mercure',
      notice: 'Relief : calculé à partir d’une photo. Sol proche et pierres : recréés, sans photos.',
      about: [
        'L’un des creux (« hollows ») du bassin Sholem Aleichem : des cavités peu profondes, à fond plat et à bord clair, connues surtout sur Mercure. On pense qu’elles se forment quand une partie de la roche se perd dans l’espace. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief est partiel : il n’a pas été mesuré directement. Trois chercheurs l’ont calculé à partir des ombres et de la luminosité d’une seule photo, avec un point tous les 3,3 mètres. Les formes sont fiables, les hauteurs exactes le sont moins. Entre deux points, il est interpolé.',
        'La photo vient de la sonde MESSENGER, avec environ 3 mètres par pixel. Personne n’a photographié Mercure depuis le sol. La poussière, les mottes et la roche à vos pieds sont entièrement inventées, tout comme les cratères de moins de quelques mètres et la forme, la taille et la position des pierres.',
        'Au loin, le relief vient d’une carte de toute la planète avec un point tous les 665 mètres : il est donc très lisse. La photo va jusqu’à un peu plus de 1 kilomètre ; au-delà, il n’y a qu’une seule couleur.',
        'Sans air notable, le ciel est noir même en plein jour et il n’y a pas de brume. Le Soleil est là où il était quand la photo a été prise, le 29 août 2014, et il a la taille qu’il avait ce jour-là : un peu plus du double de celle vue depuis la Terre. Le sol a été éclairci. La photo est en noir et blanc, et la teinte brune est illustrative.',
      ],
      sources: [
        'Relief proche : Tenthoff, Wohlfarth et Wöhler (2020), « High Resolution Digital Terrain Models of Mercury », Remote Sensing 12, 3989. Interpolé et recadré',
        'Photo orbitale et position du Soleil : image EN1051631967M de MESSENGER. NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington',
        'Relief lointain : carte globale MESSENGER à 665 m, de Becker et al. (2016). USGS',
      ],
      licence: 'Le relief proche est publié sous licence CC BY 4.0, qui demande de citer ses auteurs et d’indiquer les modifications. Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site.',
      stops: [],
    },
  },
};
