import sun from '../../data/sun.json';
import venus from '../../data/venus.json';
import closerPhoto from '../../assets/venera/photo-closer.ktx2?url';
import coarse from '../../assets/venera/coarse.ktx2?url';
import coarseRelief from '../../assets/venera/coarse-normal.ktx2?url';
import distance from '../../assets/venera/distance.bin?url';
import distanceInfo from '../../assets/venera/distance.json';
import fine from '../../assets/venera/fine.ktx2?url';
import fineRelief from '../../assets/venera/fine-normal.ktx2?url';
import heights from '../../assets/venera/heights.bin?url';
import info from '../../assets/venera/terrain.json';
import photo from '../../assets/venera/photo.ktx2?url';
import rock from '../../assets/venera/rock.ktx2?url';
import rockRelief from '../../assets/venera/rock-normal.ktx2?url';
import tone from '../../assets/venera/tone.bin?url';
import type { Place } from './place';
import { apparentSize } from './sky-position';

/** Región de Venera 14. Los datos se preparan con los guiones scripts/*-venus*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: venus.properties.surfaceGravity.value,
  radius: venus.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Navka Planitia', id: 4170, near: true },
    feature: { name: 'Panina Patera', id: 4579, near: true },
    // El margen con el que se conoce el aterrizaje de Venera 14: https://arxiv.org/abs/1703.09010
    margin: { metres: 150000, basis: 'published' },
    altitude: { from: { radius: 6051000 }, step: 100 },
  },
  distance: { ...distanceInfo, heights: distance },
  // No es una foto: son tonos inventados, porque no hay ninguna desde arriba.
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto } },
  view: { yaw: 3.5, pitch: -0.2 },
  ground: {
    // Roca en láminas y poco suelo, como describen los estudios de las fotos de Venera 14.
    pattern: 'slabs',
    // Colores ilustrativos: los que da la luz anaranjada de Venus a una roca gris oscura.
    kinds: {
      fine: { colour: [118, 82, 48], scale: 0.8, texture: fine, relief: fineRelief },
      coarse: { colour: [140, 100, 60], scale: 0.8, texture: coarse, relief: coarseRelief },
      rock: { colour: [158, 116, 72], scale: 0.5, texture: rock, relief: rockRelief },
    },
    tones: [
      { at: 0, colour: [84, 57, 33] },
      { at: 0.35, colour: [124, 87, 51] },
      { at: 0.65, colour: [160, 117, 72] },
      { at: 1, colour: [192, 146, 94] },
    ],
    distantTone: 0.45,
  },
  stones: {
    classes: [
      { smallest: 0.05, largest: 0.16, cell: 2, most: 8, reach: 16 },
      { smallest: 0.16, largest: 0.5, cell: 6, most: 6, reach: 50 },
      { smallest: 0.5, largest: 1.3, cell: 20, most: 4, reach: 220 },
    ],
    map: tone,
    mapRange: [0.1, 0.9],
    share: { least: 0.04, most: 0.55, foot: 0.5 },
    dark: { all: 0.35, foot: 0.4 },
    colours: { light: [160, 118, 74], dark: [116, 82, 50] },
  },
  light: {
    // El color de la luz ya está en el del suelo. Las nubes la reparten: viene de todo el cielo, un poco más de arriba, y apenas hay sombras.
    azimuth: 40,
    height: 72,
    sunSize: apparentSize(sun.properties.meanRadius.value, venus.properties.orbitalDistance.value),
    colour: [255, 240, 218],
    strength: 0.7,
    fill: { sky: [255, 242, 222], ground: [190, 160, 130], strength: 2.7 },
    shadow: { blur: 6, darkness: 0.16 },
  },
  // Naranja, como en las imágenes en color de Venera 13 y 14 en que se basa la NASA. Los tonos y la bruma se han elegido.
  sky: {
    horizon: [201, 139, 72],
    middle: [212, 153, 84],
    high: [222, 167, 98],
    nearSun: [228, 176, 108],
    hazeLength: 2600,
    overcast: true,
  },
  bodies: [],
  stops: [],
  sources: [
    'https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m',
    'https://arxiv.org/abs/1703.09010',
    'https://science.nasa.gov/photojournal/venus-3-d-perspective-view-of-maat-mons-2/',
    'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html',
    'https://nssdc.gsfc.nasa.gov/photo_gallery/photogallery-venus.html',
  ],
  terms: [{ name: 'USGS', url: 'https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m' }],
  texts: {
    es: {
      title: 'Superficie de Venus: región de Venera 14',
      description: 'Paseo en 3D por una llanura de roca de Venus recreada a partir de lo que se sabe del lugar donde aterrizó Venera 14.',
      sceneLabel: 'Terreno 3D recreado de una llanura de roca de Venus',
      back: 'Volver a Venus',
      notice: 'Solo la pendiente general está medida. Lo demás es inventado.',
      about: [
        'Llanura al este de Phoebe Regio, en la región donde aterrizó la sonda soviética Venera 14 el 5 de marzo de 1982. Su posición solo se conoce con un margen de unos 150 kilómetros, así que este no es el sitio exacto. Se puede recorrer un cuadrado de 480 por 480 metros.',
        'Lo único medido es la altura general del terreno: la sonda Magellan la obtuvo por radar, con un punto cada 4,6 kilómetros. Todo el paseo cabe entre dos de esos puntos. Las ondulaciones, los escalones, las piedras y las texturas están inventados.',
        'La invención sigue lo que se ha publicado: en las fotos de Venera 10, 13 y 14 la roca forma láminas o capas finas, con más o menos suelo suelto encima. Su composición se parece a la del basalto. No se han usado esas fotos, porque su licencia no está clara. Puedes verlas en la página de la NASA enlazada abajo.',
        'La presión en el suelo es unas 92 veces la de la Tierra y la temperatura media, de unos 464 °C. El aire es unas 50 veces más denso que el nuestro, y por eso lo lejano se pierde pronto en la bruma. La distancia a la que ocurre y los tonos exactos se han elegido.',
        'Las nubes cubren todo el planeta: el Sol no se ve y apenas hay sombras. El color naranja se basa en las imágenes de Venera 13 y 14, como el que usa la NASA en sus vistas de Venus. Bajo una luz blanca, la roca sería gris oscura. La escena es más luminosa que la realidad.',
      ],
      sources: [
        'Altura general: altimetría de la sonda Magellan, 4,6 km por punto. NASA/USGS',
        'Descripción de la roca y margen de la posición: Ghail y otros (2017), propuesta de la misión EnVision',
        'Color anaranjado: ficha PIA00254, basada en las imágenes de Venera 13 y 14. NASA/JPL',
        'Presión, temperatura y densidad del aire: Venus Fact Sheet. NASA NSSDCA',
        'Fotos originales de las sondas Venera, que aquí no se muestran: NASA NSSDCA',
      ],
      licence: 'La altimetría de Magellan es de dominio público; se pide citar a sus autores. Las texturas y las formas del suelo son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Venus: Venera 14 region',
      description: '3D walk across a rocky plain on Venus, recreated from what is known of the place where Venera 14 landed.',
      sceneLabel: 'Recreated 3D terrain of a rocky plain on Venus',
      back: 'Back to Venus',
      notice: 'Only the general slope is measured. Everything else is invented.',
      about: [
        'Plain to the east of Phoebe Regio, in the region where the Soviet probe Venera 14 landed on 5 March 1982. Its position is only known to within about 150 kilometres, so this is not the exact spot. You can explore a square of 480 by 480 metres.',
        'The only thing measured is the general height of the terrain: the Magellan spacecraft obtained it by radar, with one point every 4.6 kilometres. The whole walk fits between two of those points. The undulations, steps, stones and textures are invented.',
        'The invention follows what has been published: in the photographs from Venera 10, 13 and 14 the rock forms sheets or thin layers, with varying amounts of loose soil on top. Its composition resembles basalt. Those photographs have not been used, because their licence is unclear. You can see them on the NASA page linked below.',
        'The pressure at the ground is about 92 times that on Earth and the average temperature about 464 °C. The air is about 50 times denser than ours, which is why distant things soon fade into the haze. The distance at which this happens and the exact shades have been chosen.',
        'Clouds cover the whole planet: the Sun cannot be seen and there are hardly any shadows. The orange colour is based on the images from Venera 13 and 14, like the one NASA uses in its views of Venus. Under white light the rock would be dark grey. The scene is brighter than reality.',
      ],
      sources: [
        'General height: altimetry from the Magellan spacecraft, 4.6 km per point. NASA/USGS',
        'Description of the rock and uncertainty of the position: Ghail et al. (2017), EnVision mission proposal',
        'Orange colour: PIA00254 caption, based on the images from Venera 13 and 14. NASA/JPL',
        'Air pressure, temperature and density: Venus Fact Sheet. NASA NSSDCA',
        'Original photographs from the Venera probes, not shown here: NASA NSSDCA',
      ],
      licence: 'The Magellan altimetry is in the public domain; its authors ask to be credited. The textures and shapes of the ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Vénus : région de Venera 14',
      description: 'Promenade en 3D dans une plaine rocheuse de Vénus, recréée à partir de ce que l’on sait du lieu où s’est posée Venera 14.',
      sceneLabel: 'Terrain 3D recréé d’une plaine rocheuse de Vénus',
      back: 'Retour à Vénus',
      notice: 'Seule la pente générale est mesurée. Le reste est inventé.',
      about: [
        'Plaine à l’est de Phoebe Regio, dans la région où s’est posée la sonde soviétique Venera 14 le 5 mars 1982. Sa position n’est connue qu’à 150 kilomètres près environ : ce n’est donc pas l’endroit exact. On peut parcourir un carré de 480 mètres sur 480.',
        'La seule chose mesurée est la hauteur générale du terrain : la sonde Magellan l’a obtenue par radar, avec un point tous les 4,6 kilomètres. Toute la promenade tient entre deux de ces points. Les ondulations, les marches, les pierres et les textures sont inventées.',
        'L’invention suit ce qui a été publié : sur les photos de Venera 10, 13 et 14, la roche forme des feuillets ou des couches fines, avec plus ou moins de sol meuble par-dessus. Sa composition ressemble à celle du basalte. Ces photos n’ont pas été utilisées, car leur licence n’est pas claire. Vous pouvez les voir sur la page de la NASA en lien ci-dessous.',
        'La pression au sol est environ 92 fois celle de la Terre et la température moyenne, d’environ 464 °C. L’air est environ 50 fois plus dense que le nôtre : c’est pourquoi ce qui est loin se perd vite dans la brume. La distance à laquelle cela se produit et les teintes exactes ont été choisies.',
        'Les nuages couvrent toute la planète : on ne voit pas le Soleil et il n’y a presque pas d’ombres. La couleur orange s’appuie sur les images de Venera 13 et 14, comme celle que la NASA utilise dans ses vues de Vénus. Sous une lumière blanche, la roche serait gris foncé. La scène est plus lumineuse que la réalité.',
      ],
      sources: [
        'Hauteur générale : altimétrie de la sonde Magellan, 4,6 km par point. NASA/USGS',
        'Description de la roche et incertitude de la position : Ghail et al. (2017), proposition de la mission EnVision',
        'Couleur orange : fiche PIA00254, d’après les images de Venera 13 et 14. NASA/JPL',
        'Pression, température et densité de l’air : Venus Fact Sheet. NASA NSSDCA',
        'Photos originales des sondes Venera, non montrées ici : NASA NSSDCA',
      ],
      licence: 'L’altimétrie de Magellan est dans le domaine public ; ses auteurs demandent à être cités. Les textures et les formes du sol ont été faites pour ce site.',
      stops: [],
    },
  },
};
