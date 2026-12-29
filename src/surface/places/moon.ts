import earth from '../../data/earth.json';
import moon from '../../data/moon.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/hadley/photo-closer.ktx2?url';
import coarse from '../../assets/hadley/coarse.ktx2?url';
import coarseRelief from '../../assets/hadley/coarse-normal.ktx2?url';
import distance from '../../assets/hadley/distance.bin?url';
import distanceInfo from '../../assets/hadley/distance.json';
import earthTexture from '../../assets/hadley/earth.webp?url';
import farPhoto from '../../assets/hadley/photo-far.ktx2?url';
import fine from '../../assets/hadley/fine.ktx2?url';
import fineRelief from '../../assets/hadley/fine-normal.ktx2?url';
import heights from '../../assets/hadley/heights.bin?url';
import info from '../../assets/hadley/terrain.json';
import photo from '../../assets/hadley/photo.ktx2?url';
import rock from '../../assets/hadley/rock.ktx2?url';
import rockRelief from '../../assets/hadley/rock-normal.ktx2?url';
import tone from '../../assets/hadley/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/**
 * El Sol cuando se tomó la foto orbital, el 30 de octubre de 2009: punto de la Luna que lo tenía encima y
 * distancia en km. De la ficha de la foto M111571816R, consultada el 2026-12-29:
 * https://data.lroc.im-ldi.com/lroc/view_lroc/LRO-L-LROC-3-CDR-V1.0/M111571816RC
 */
const SUN = { latitude: -1.53, longitude: 31.52, distance: 148843223 };

/** Hadley, borde de la grieta. Los datos se preparan con los guiones scripts/*-moon*.mjs. */
export const place: Place = {
  fidelity: 'measured',
  gravity: moon.properties.surfaceGravity.value,
  radius: moon.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Montes Apenninus', id: 4004 },
    feature: { name: 'Rima Hadley', id: 5064, near: true },
    // Un punto del relieve.
    margin: { metres: 2, basis: 'estimated' },
    altitude: { from: { radius: 1737400 }, step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  // La grieta, al noroeste.
  view: { yaw: 0.9, pitch: -0.08 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [112, 109, 104], scale: 0.9, texture: fine, relief: fineRelief },
      coarse: { colour: [120, 117, 112], scale: 0.7, texture: coarse, relief: coarseRelief },
      rock: { colour: [140, 137, 131], scale: 0.6, texture: rock, relief: rockRelief },
    },
    // Casi neutros: la foto orbital es en blanco y negro, y en las de las misiones Apolo el suelo es gris.
    tones: [
      { at: 0, colour: [62, 60, 57] },
      { at: 0.36, colour: [112, 109, 104] },
      { at: 0.65, colour: [146, 143, 137] },
      { at: 1, colour: [205, 202, 196] },
    ],
    distantTone: 0.36,
  },
  stones: {
    classes: [
      { smallest: 0.04, largest: 0.14, cell: 2, most: 9, reach: 15 },
      { smallest: 0.14, largest: 0.5, cell: 6, most: 9, reach: 50 },
      { smallest: 0.5, largest: 2.6, cell: 15, most: 7, reach: 260 },
    ],
    // El mapa marca dónde se ven rocas en la foto orbital, sobre todo en el borde de la grieta.
    map: tone,
    mapRange: [0.05, 0.7],
    share: { least: 0.07, most: 0.95, foot: 0.3 },
    dark: { all: 0.15, foot: 0.15 },
    colours: { light: [152, 149, 143], dark: [104, 102, 98] },
  },
  light: {
    ...skyPosition(info.centre, SUN),
    sunSize: apparentSize(sun.properties.meanRadius.value, SUN.distance),
    colour: [255, 255, 255],
    strength: 5.2,
    // Sin aire solo llega la luz que devuelve el propio suelo.
    fill: { sky: [150, 148, 143], ground: [190, 187, 181], strength: 0.25 },
    shadow: { blur: 0.7, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La Tierra siempre está casi encima del centro de la cara visible; se mueve unos grados.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(earth.properties.meanRadius.value, moon.properties.orbitalDistance.value),
      texture: earthTexture,
    },
  ],
  stops: [],
  sources: [
    'https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO15',
    'https://data.lroc.im-ldi.com/lroc/view_lroc/LRO-L-LROC-3-CDR-V1.0/M111571816RC',
    'https://astrogeology.usgs.gov/search/map/moon_lro_lola_selene_kaguya_tc_dem_merge_60n60s_59m',
    'https://images.nasa.gov/details/as11-40-5878',
    'https://images.nasa.gov/details/as15-88-11894',
    'https://images.nasa.gov/details/as17-137-20910',
    'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1971-063C',
  ],
  terms: [
    { name: 'LROC', url: 'https://lroc.im-ldi.com/about/terms' },
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de la Luna: Hadley',
      description: 'Paseo en 3D junto a la grieta Hadley de la Luna, donde estuvo el Apolo 15, con relieve medido desde órbita.',
      sceneLabel: 'Terreno 3D del borde de la grieta Hadley, en la Luna',
      back: 'Volver a la Luna',
      notice: 'Relieve y foto orbital: medidos. Suelo cercano y piedras: recreados a partir de fotos.',
      about: [
        'Borde de la grieta Hadley, junto al cráter Elbow. Scott e Irwin, del Apolo 15, llegaron hasta aquí en su primera salida, el 31 de julio de 1971. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve se midió cada 2 metros con pares de fotos de la sonda LRO; entre dos puntos se interpola. Respecto al altímetro de la sonda, su error típico es de 1,7 metros: las formas pequeñas pueden no ser exactas. Cada píxel de la foto orbital son 50 centímetros.',
        'De cerca, esa foto no basta. El polvo y los terrones que ves a tus pies son texturas hechas con trozos de fotos de las misiones Apolo 11 y Apolo 15, y su relieve se estima. Su reparto y los cráteres de menos de unos metros son inventados.',
        'La textura de las piedras sale de la foto de un bloque que visitó el Apolo 17. Su forma, su tamaño y su posición son inventados, pero hay más donde la foto orbital muestra rocas. A lo lejos, el relieve también es real, con menos detalle; la foto orbital llega a unos 2 kilómetros y más allá hay un solo color.',
        'Sin aire, el cielo es negro también de día y no hay bruma: lo lejano se ve tan nítido como lo cercano. Las estrellas no se ven porque el suelo iluminado deslumbra. El Sol está donde estaba cuando se tomó la foto orbital, el 30 de octubre de 2009, y tiene el tamaño con que se ve desde la Luna. La Tierra está en su posición media, muy alta hacia el sur, con su tamaño medio y la fase que corresponde a ese Sol; la cara que muestra es ilustrativa. El brillo del suelo se ha aumentado, como en las fotos.',
      ],
      sources: [
        'Relieve cercano: NAC_DTM_APOLLO15, de la cámara LROC. NASA/GSFC/Intuitive Machines',
        'Foto orbital y posición del Sol: imagen M111571816, de la cámara LROC. NASA/GSFC/Intuitive Machines',
        'Relieve lejano: SLDEM2015, de Barker y otros (2016). Equipo LOLA de la NASA y equipo SELENE/Kaguya de la JAXA',
        'Textura del polvo: foto AS11-40-5878, del Apolo 11. NASA',
        'Textura de los terrones: foto AS15-88-11894, del Apolo 15. NASA',
        'Textura de las piedras: foto AS17-137-20910, del Apolo 17. NASA',
        'Recorrido del Apolo 15: archivo NSSDCA de la NASA',
      ],
      licence: 'Los datos de LROC y el relieve lejano son de dominio público; se pide citar a sus autores. Las fotos de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of the Moon: Hadley',
      description: '3D walk beside Hadley Rille on the Moon, where Apollo 15 went, with relief measured from orbit.',
      sceneLabel: '3D terrain of the edge of Hadley Rille, on the Moon',
      back: 'Back to the Moon',
      notice: 'Relief and orbital photograph: measured. Nearby ground and stones: recreated from photographs.',
      about: [
        'Edge of Hadley Rille, next to Elbow crater. Scott and Irwin of Apollo 15 came here on their first outing, on 31 July 1971. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief was measured every 2 metres from pairs of photographs taken by the LRO spacecraft; it is interpolated between two points. Compared with the spacecraft’s altimeter, its typical error is 1.7 metres: small shapes may not be exact. Each pixel of the orbital photograph covers 50 centimetres.',
        'Up close, that photograph is not enough. The dust and clods at your feet are textures made from pieces of photographs from the Apollo 11 and Apollo 15 missions, and their relief is estimated. Their arrangement and the craters smaller than a few metres are invented.',
        'The texture of the stones comes from a photograph of a boulder visited by Apollo 17. Their shape, size and position are invented, but there are more where the orbital photograph shows rocks. In the distance, the relief is also real, with less detail; the orbital photograph reaches about 2 kilometres, and beyond that there is a single colour.',
        'With no air, the sky is black even in daytime and there is no haze: distant things look as sharp as nearby ones. The stars cannot be seen because the sunlit ground is dazzling. The Sun is where it was when the orbital photograph was taken, on 30 October 2009, and has the size it has seen from the Moon. The Earth is at its average position, very high towards the south, with its average size and the phase that matches that Sun; the side it shows is illustrative. The ground has been brightened, as in the photographs.',
      ],
      sources: [
        'Nearby relief: NAC_DTM_APOLLO15, from the LROC camera. NASA/GSFC/Intuitive Machines',
        'Orbital photograph and position of the Sun: image M111571816, from the LROC camera. NASA/GSFC/Intuitive Machines',
        'Distant relief: SLDEM2015, by Barker et al. (2016). NASA’s LOLA team and JAXA’s SELENE/Kaguya team',
        'Dust texture: photograph AS11-40-5878, from Apollo 11. NASA',
        'Clod texture: photograph AS15-88-11894, from Apollo 15. NASA',
        'Stone texture: photograph AS17-137-20910, from Apollo 17. NASA',
        'Apollo 15 route: NASA’s NSSDCA archive',
      ],
      licence: 'The LROC data and the distant relief are in the public domain; their authors ask to be credited. NASA photographs may generally be used without permission, as long as no NASA endorsement of this site is implied.',
      stops: [],
    },
    fr: {
      title: 'Surface de la Lune : Hadley',
      description: 'Promenade en 3D au bord de la rainure Hadley sur la Lune, où est allée Apollo 15, avec un relief mesuré depuis l’orbite.',
      sceneLabel: 'Terrain 3D du bord de la rainure Hadley, sur la Lune',
      back: 'Retour à la Lune',
      notice: 'Relief et photo orbitale : mesurés. Sol proche et pierres : recréés à partir de photos.',
      about: [
        'Bord de la rainure Hadley, à côté du cratère Elbow. Scott et Irwin, d’Apollo 15, sont venus jusqu’ici lors de leur première sortie, le 31 juillet 1971. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief a été mesuré tous les 2 mètres à partir de paires de photos de la sonde LRO ; entre deux points, il est interpolé. Par rapport à l’altimètre de la sonde, son erreur typique est de 1,7 mètre : les petites formes peuvent être inexactes. Chaque pixel de la photo orbitale couvre 50 centimètres.',
        'De près, cette photo ne suffit pas. La poussière et les mottes à vos pieds sont des textures faites avec des morceaux de photos des missions Apollo 11 et Apollo 15, et leur relief est estimé. Leur répartition et les cratères de moins de quelques mètres sont inventés.',
        'La texture des pierres vient de la photo d’un bloc visité par Apollo 17. Leur forme, leur taille et leur position sont inventées, mais elles sont plus nombreuses là où la photo orbitale montre des roches. Au loin, le relief est réel lui aussi, avec moins de détails ; la photo orbitale va jusqu’à 2 kilomètres environ et, au-delà, il n’y a qu’une seule couleur.',
        'Sans air, le ciel est noir même en plein jour et il n’y a pas de brume : ce qui est loin est aussi net que ce qui est proche. On ne voit pas les étoiles, car le sol éclairé éblouit. Le Soleil est là où il était quand la photo orbitale a été prise, le 30 octobre 2009, et il a la taille qu’on lui voit depuis la Lune. La Terre est à sa position moyenne, très haut vers le sud, avec sa taille moyenne et la phase qui correspond à ce Soleil ; la face qu’elle montre est illustrative. Le sol a été éclairci, comme sur les photos.',
      ],
      sources: [
        'Relief proche : NAC_DTM_APOLLO15, de la caméra LROC. NASA/GSFC/Intuitive Machines',
        'Photo orbitale et position du Soleil : image M111571816, de la caméra LROC. NASA/GSFC/Intuitive Machines',
        'Relief lointain : SLDEM2015, de Barker et al. (2016). Équipe LOLA de la NASA et équipe SELENE/Kaguya de la JAXA',
        'Texture de la poussière : photo AS11-40-5878, d’Apollo 11. NASA',
        'Texture des mottes : photo AS15-88-11894, d’Apollo 15. NASA',
        'Texture des pierres : photo AS17-137-20910, d’Apollo 17. NASA',
        'Parcours d’Apollo 15 : archive NSSDCA de la NASA',
      ],
      licence: 'Les données de LROC et le relief lointain sont dans le domaine public ; leurs auteurs demandent à être cités. Les photos de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site.',
      stops: [],
    },
  },
};
