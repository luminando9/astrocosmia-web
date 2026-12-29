import sun from '../../data/sun.json';
import mars from '../../data/mars.json';
import closerPhoto from '../../assets/gale/photo-closer.ktx2?url';
import coarse from '../../assets/gale/gravel.ktx2?url';
import coarseRelief from '../../assets/gale/gravel-normal.ktx2?url';
import distance from '../../assets/gale/distance.bin?url';
import distanceInfo from '../../assets/gale/distance.json';
import fine from '../../assets/gale/sand.ktx2?url';
import fineRelief from '../../assets/gale/sand-normal.ktx2?url';
import heights from '../../assets/gale/heights.bin?url';
import info from '../../assets/gale/terrain.json';
import panoramaFirst from '../../assets/gale/panorama-first.webp?url';
import panoramaSecond from '../../assets/gale/panorama-second.webp?url';
import panoramaSmall from '../../assets/gale/panorama-small.webp?url';
import photo from '../../assets/gale/photo.ktx2?url';
import rock from '../../assets/gale/rock.ktx2?url';
import rockRelief from '../../assets/gale/rock-normal.ktx2?url';
import tone from '../../assets/gale/tone.bin?url';
import type { Place } from './place';
import { apparentSize } from './sky-position';

const PANORAMA = 'https://science.nasa.gov/photojournal/rovers-panorama-taken-amid-murray-buttes-on-mars/';
const CATALOGUE = 'https://astrogeology.usgs.gov/search/map';

/** Murray Buttes, cráter Gale. Los datos se preparan con los guiones scripts/*-mars-*.mjs. */
export const place: Place = {
  fidelity: 'measured',
  gravity: mars.properties.surfaceGravity.value,
  /** El de la proyección de los mapas. */
  radius: 3396190,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Gale', id: 2071 },
    feature: { name: 'Aeolis Mons', id: 15000 },
    informal: 'Murray Buttes',
    // La de MOLA, a la que está ajustado el relieve según el USGS.
    margin: { metres: 100, basis: 'published' },
    altitude: { from: 'mola', step: 1 },
    shape: 'cylindrical',
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto } },
  // Una de las colinas, al suroeste.
  view: { yaw: 2.67, pitch: -0.03 },
  ground: {
    pattern: 'slabs',
    // Tonos medidos en la panorámica PIA20840, con el color ajustado por la NASA.
    kinds: {
      fine: { colour: [62, 48, 42], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [80, 61, 52], scale: 0.9, texture: coarse, relief: coarseRelief },
      rock: { colour: [139, 98, 82], scale: 0.6, texture: rock, relief: rockRelief },
    },
    tones: [
      { at: 0, colour: [44, 35, 31] },
      { at: 0.3, colour: [62, 48, 42] },
      { at: 0.65, colour: [139, 98, 82] },
      { at: 1, colour: [205, 158, 138] },
    ],
    distantTone: 0.6,
  },
  stones: {
    classes: [
      { smallest: 0.05, largest: 0.16, cell: 2, most: 11, reach: 17 },
      { smallest: 0.16, largest: 0.5, cell: 5, most: 11, reach: 55 },
      { smallest: 0.5, largest: 1.9, cell: 14, most: 7, reach: 260 },
    ],
    // El mapa es el brillo de la foto orbital: la arena es oscura y tiene pocas piedras.
    map: tone,
    mapRange: [0.32, 0.57],
    share: { least: 0.12, most: 0.67, foot: 0.95 },
    dark: { all: 0.1, foot: 0.85 },
    // La segunda es la roca de las colinas en la misma panorámica.
    colours: { light: [139, 98, 82], dark: [88, 74, 67] },
  },
  light: {
    // El mismo lado que en la foto, estimado con el brillo de sus laderas. La altura es ilustrativa.
    azimuth: 299,
    height: 36,
    sunSize: apparentSize(sun.properties.meanRadius.value, mars.properties.orbitalDistance.value),
    colour: [255, 250, 243],
    strength: 3,
    fill: { sky: [246, 236, 228], ground: [160, 122, 102], strength: 1.35 },
    shadow: { blur: 1.6, darkness: 0.5 },
  },
  // Colores medidos en la misma panorámica, que solo llega a unos 25° de altura: más arriba, recreado.
  sky: {
    horizon: [186, 158, 143],
    middle: [204, 194, 185],
    high: [172, 163, 157],
    nearSun: [246, 249, 251],
    // Elegido para parecerse a la foto.
    hazeLength: 13000,
  },
  bodies: [],
  stops: [
    {
      // Donde acabó el trayecto del sol 1448, desde el que se tomó la foto: 137,3531285° E, 4,69417326° S en el
      // recorrido de la NASA. Buscando por toda la zona, es donde el perfil de las colinas de la foto encaja con el
      // relieve medido, con el norte en los bordes, como dice su ficha.
      x: 32.6,
      z: 33.6,
      // 10000 x 2848 píxeles que dan la vuelta completa. Ese mismo encaje pone el horizonte en la fila 755.
      frame: { left: 0, width: 360, top: 27.2, bottom: -75.3 },
      images: { low: [panoramaSmall], high: [panoramaFirst, panoramaSecond] },
      source: PANORAMA,
    },
  ],
  sources: [
    `${CATALOGUE}/mars_msl_gale_merged_dem_1m`,
    `${CATALOGUE}/mars_msl_gale_merged_orthophoto_mosaic_25cm`,
    'https://science.nasa.gov/photojournal/curiosity-self-portrait-at-murray-buttes/',
    PANORAMA,
    'https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json',
  ],
  terms: [
    { name: 'JPL', url: 'https://www.jpl.nasa.gov/jpl-image-use-policy/' },
    { name: 'MSSS', url: 'https://www.msss.com/policies/index.html' },
  ],
  texts: {
    es: {
      title: 'Superficie de Marte: Murray Buttes',
      description: 'Paseo en 3D por Murray Buttes, en el cráter Gale de Marte, con relieve medido desde órbita.',
      sceneLabel: 'Terreno 3D de Murray Buttes, en Marte',
      back: 'Volver a Marte',
      notice: 'Relieve: medido. Suelo cercano y piedras: recreados a partir de fotos. Color: ajustado.',
      about: [
        'Murray Buttes, cráter Gale. Curiosity pasó por aquí en 2016. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve tiene una altura por metro, pero no distingue formas de menos de unos 4 metros. Cada píxel de la foto tomada desde órbita son 25 centímetros. Nada de eso se ha exagerado ni completado.',
        'De cerca, esa foto no basta. La arena, la grava y la roca que ves a tus pies son texturas hechas con trozos de una foto de Curiosity tomada en Murray Buttes. Se colocan según la pendiente y el brillo de la foto orbital, y su relieve se estima. La forma de las placas de roca y sus grietas es inventada. El conjunto se parece al suelo real, pero ninguna grieta ni piedra está en su sitio exacto.',
        'Las piedras llevan la misma textura de roca, pero su forma, su tamaño y su posición son inventados. A lo lejos, las montañas son reales: es el mismo mapa de relieve, con menos detalle y de un solo color porque no hay foto. Los colores del cielo salen de la panorámica, que solo llega a unos 25 grados de altura: más arriba está recreado. La cantidad de bruma se ha elegido para que se parezca a la foto.',
        'La foto orbital es en blanco y negro. Su color y el de las texturas se toman de la panorámica de Curiosity, que la NASA ajustó para que se vea como con la luz de la Tierra. En Marte, a simple vista, no se vería igual. Las sombras de las colinas son las del momento en que se tomó la foto orbital. El sol está del mismo lado, pero su altura es ilustrativa. Al este se ve a lo lejos la unión entre dos mediciones, con un escalón que no existe.',
      ],
      sources: [
        'Relieve: «MSL Gale Merged DEM 1m», de Parker y Calef (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
        'Foto: «MSL Gale Merged Orthophoto Mosaic 25cm», de Calef y Parker (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
        'Texturas del suelo: autorretrato de Curiosity en Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
        'Tonos: panorámica de Curiosity en Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
        'Punto de partida: recorrido de Curiosity, NASA/JPL-Caltech',
      ],
      licence: 'Los dos mapas son de uso libre; el USGS pide citar a sus autores. Las fotos de Curiosity se pueden usar citando su origen; para un uso comercial hace falta permiso de MSSS.',
      stops: [
        {
          name: 'Foto 360° de Curiosity',
          facts: [
            ['Fecha', '4 de septiembre de 2016'],
            ['Sol (día de la misión)', '1451'],
            ['Cámara', 'Mastcam, ojo izquierdo'],
            ['Crédito', 'NASA/JPL-Caltech/MSSS'],
          ],
          notice: 'Panorámica: foto original. Color: ajustado. Negro: sin fotografiar.',
          about:
            'Está hecha con muchas imágenes tomadas desde este punto. La NASA ajustó el color para que se vea como con la luz de la Tierra. Lo negro es lo que la cámara no fotografió: no se ha rellenado. La cima de la colina del este está a unos 26 metros, y la de la meseta del sur, a unos 40.',
        },
      ],
    },
    en: {
      title: 'Surface of Mars: Murray Buttes',
      description: '3D walk through Murray Buttes, in Gale crater on Mars, with relief measured from orbit.',
      sceneLabel: '3D terrain of Murray Buttes, on Mars',
      back: 'Back to Mars',
      notice: 'Relief: measured. Nearby ground and stones: recreated from photographs. Colour: adjusted.',
      about: [
        'Murray Buttes, Gale crater. Curiosity drove through here in 2016. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief has one height per metre, but it cannot show shapes smaller than about 4 metres. Each pixel of the photograph taken from orbit covers 25 centimetres. None of this has been exaggerated or filled in.',
        'Up close, that photograph is not enough. The sand, gravel and rock at your feet are textures made from pieces of a photograph Curiosity took at Murray Buttes. They are placed according to the slope and the brightness of the orbital photograph, and their relief is estimated. The shape of the rock slabs and their cracks is invented. The result looks like the real ground, but no crack or stone is in its exact place.',
        'The stones have the same rock texture, but their shape, size and position are invented. In the distance, the mountains are real: they come from the same relief map, with less detail and in a single colour because there is no photograph. The colours of the sky come from the panorama, which only reaches about 25 degrees above the horizon: higher up it is recreated. The amount of haze was chosen to look like the photograph.',
        'The orbital photograph is black and white. Its colour and that of the textures come from the Curiosity panorama, which NASA adjusted to look as it would under light on Earth. It would not look the same to the naked eye on Mars. The shadows of the hills are those of the moment the orbital photograph was taken. The Sun is on the same side, but its height is illustrative. In the distance to the east you can see the join between two measurements, with a step that does not exist.',
      ],
      sources: [
        'Relief: “MSL Gale Merged DEM 1m”, by Parker and Calef (2016). NASA, JPL-Caltech, University of Arizona and USGS',
        'Photograph: “MSL Gale Merged Orthophoto Mosaic 25cm”, by Calef and Parker (2016). NASA, JPL-Caltech, University of Arizona and USGS',
        'Ground textures: Curiosity self-portrait at Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
        'Tones: Curiosity panorama at Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
        'Starting point: Curiosity traverse, NASA/JPL-Caltech',
      ],
      licence: 'Both maps are free to use; the USGS asks for the authors to be credited. The Curiosity photographs may be used if their source is credited; commercial use needs permission from MSSS.',
      stops: [
        {
          name: 'Curiosity 360° photograph',
          facts: [
            ['Date', '4 September 2016'],
            ['Sol (mission day)', '1451'],
            ['Camera', 'Mastcam, left eye'],
            ['Credit', 'NASA/JPL-Caltech/MSSS'],
          ],
          notice: 'Panorama: original photograph. Colour: adjusted. Black: not photographed.',
          about:
            'It is made from many images taken from this point. NASA adjusted the colour to look as it would under light on Earth. The black areas are what the camera did not photograph: they have not been filled in. The top of the hill to the east is about 26 metres away, and that of the mesa to the south, about 40.',
        },
      ],
    },
    fr: {
      title: 'Surface de Mars : Murray Buttes',
      description: 'Promenade en 3D à Murray Buttes, dans le cratère Gale sur Mars, avec un relief mesuré depuis l’orbite.',
      sceneLabel: 'Terrain 3D de Murray Buttes, sur Mars',
      back: 'Retour à Mars',
      notice: 'Relief : mesuré. Sol proche et pierres : recréés à partir de photos. Couleur : ajustée.',
      about: [
        'Murray Buttes, cratère Gale. Curiosity est passé par ici en 2016. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief comporte une hauteur par mètre, mais il ne distingue pas les formes de moins de 4 mètres environ. Chaque pixel de la photo prise depuis l’orbite couvre 25 centimètres. Rien de cela n’a été exagéré ni complété.',
        'De près, cette photo ne suffit pas. Le sable, le gravier et la roche à vos pieds sont des textures faites avec des morceaux d’une photo prise par Curiosity à Murray Buttes. Elles sont placées selon la pente et la luminosité de la photo orbitale, et leur relief est estimé. La forme des plaques de roche et de leurs fissures est inventée. L’ensemble ressemble au vrai sol, mais aucune fissure ni pierre n’est à sa place exacte.',
        'Les pierres ont la même texture de roche, mais leur forme, leur taille et leur position sont inventées. Au loin, les montagnes sont réelles : c’est la même carte du relief, avec moins de détails et d’une seule couleur, car il n’y a pas de photo. Les couleurs du ciel viennent du panorama, qui ne monte qu’à 25 degrés environ : plus haut, il est recréé. La quantité de brume a été choisie pour ressembler à la photo.',
        'La photo orbitale est en noir et blanc. Sa couleur et celle des textures viennent du panorama de Curiosity, que la NASA a ajusté pour le montrer comme sous la lumière de la Terre. À l’œil nu, sur Mars, on ne le verrait pas ainsi. Les ombres des collines sont celles du moment où la photo orbitale a été prise. Le Soleil est du même côté, mais sa hauteur est illustrative. Au loin, à l’est, on voit la jonction entre deux mesures, avec une marche qui n’existe pas.',
      ],
      sources: [
        'Relief : « MSL Gale Merged DEM 1m », de Parker et Calef (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
        'Photo : « MSL Gale Merged Orthophoto Mosaic 25cm », de Calef et Parker (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
        'Textures du sol : autoportrait de Curiosity à Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
        'Tons : panorama de Curiosity à Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
        'Point de départ : parcours de Curiosity, NASA/JPL-Caltech',
      ],
      licence: 'Les deux cartes sont libres d’utilisation ; l’USGS demande de citer leurs auteurs. Les photos de Curiosity peuvent être utilisées en citant leur source ; un usage commercial demande l’autorisation de MSSS.',
      stops: [
        {
          name: 'Photo à 360° de Curiosity',
          facts: [
            ['Date', '4 septembre 2016'],
            ['Sol (jour de la mission)', '1451'],
            ['Caméra', 'Mastcam, œil gauche'],
            ['Crédit', 'NASA/JPL-Caltech/MSSS'],
          ],
          notice: 'Panorama : photo originale. Couleur : ajustée. Noir : non photographié.',
          about:
            'Elle est faite de nombreuses images prises depuis ce point. La NASA a ajusté la couleur pour la montrer comme sous la lumière de la Terre. Le noir correspond à ce que la caméra n’a pas photographié : rien n’a été rempli. Le sommet de la colline à l’est est à 26 mètres environ, et celui de la mesa au sud, à 40 environ.',
        },
      ],
    },
  },
};
