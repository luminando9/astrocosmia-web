import oberon from '../../data/oberon.json';
import sun from '../../data/sun.json';
import uranus from '../../data/uranus.json';
import closerPhoto from '../../assets/oberon-ground/photo-closer.ktx2?url';
import coarse from '../../assets/oberon-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/oberon-ground/coarse-normal.ktx2?url';
import distance from '../../assets/oberon-ground/distance.bin?url';
import distanceInfo from '../../assets/oberon-ground/distance.json';
import farPhoto from '../../assets/oberon-ground/photo-far.ktx2?url';
import fine from '../../assets/oberon-ground/fine.ktx2?url';
import fineRelief from '../../assets/oberon-ground/fine-normal.ktx2?url';
import heights from '../../assets/oberon-ground/heights.bin?url';
import info from '../../assets/oberon-ground/terrain.json';
import uranusTexture from '../../assets/oberon-ground/uranus.webp?url';
import photo from '../../assets/oberon-ground/photo.ktx2?url';
import rock from '../../assets/oberon-ground/rock.ktx2?url';
import rockRelief from '../../assets/oberon-ground/rock-normal.ktx2?url';
import tone from '../../assets/oberon-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Fondo oscuro de Hamlet. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: oberon.properties.surfaceGravity.value,
  radius: oberon.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Hamlet', id: 2340 },
    // Un píxel de la foto.
    margin: { metres: 6000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 0.5, pitch: 0.1 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [114, 100, 92], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [106, 93, 85], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [130, 117, 108], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [36, 32, 29] },
      { at: 0.35, colour: [89, 78, 71] },
      { at: 0.65, colour: [129, 113, 104] },
      { at: 1, colour: [162, 142, 131] },
    ],
    distantTone: 0.3,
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
    colours: { light: [146, 131, 121], dark: [81, 73, 67] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5,
    fill: { sky: [150, 150, 152], ground: [137, 120, 110], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(uranus.properties.meanRadius.value, oberon.properties.orbitalDistance.value),
      texture: uranusTexture,
      brightness: 1.8,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2683629',
    'https://science.nasa.gov/photojournal/oberon-at-voyager-closest-approach/',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Oberón: fondo oscuro de Hamlet',
      description: 'Paseo en 3D recreado por el fondo oscuro del cráter Hamlet, en Oberón, con sus montes centrales y Urano en el cielo.',
      sceneLabel: 'Terreno 3D recreado del cráter Hamlet de Oberón, con Urano en el cielo',
      back: 'Volver a Oberón',
      notice: 'Relieve, suelo cercano y piedras: inventados. De la foto solo sale el tono general.',
      about: [
        'Cráter Hamlet, de 206 kilómetros. La NASA describe un gran cráter de Oberón con un pico central claro y un fondo cubierto en parte por un material muy oscuro, quizá hielo rico en carbono que salió después del impacto. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'La única sonda que ha pasado por aquí es la Voyager 2, y en su foto cada píxel mide unos 6 kilómetros: todo el paseo cabe en uno. Por eso el relieve es inventado. Los montes claros y la llanura oscura recuerdan a esa descripción; su número, su altura y su forma son elegidos.',
        'El tono general sigue la foto. Las manchas pequeñas, las texturas, las piedras, los cráteres y los colores son inventados.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 24 de enero de 1986, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Urano está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C2683629 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de la zona: «Oberon at Voyager Closest Approach». NASA/JPL',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Oberon: dark floor of Hamlet',
      description: 'Recreated 3D walk on the dark floor of Hamlet crater, on Oberon, with its central peaks and Uranus in the sky.',
      sceneLabel: 'Recreated 3D terrain of Hamlet crater on Oberon, with Uranus in the sky',
      back: 'Back to Oberon',
      notice: 'Relief, nearby ground and stones: invented. Only the general tone comes from the photograph.',
      about: [
        'Hamlet crater, 206 kilometres wide. NASA describes a large crater on Oberon with a bright central peak and a floor partly covered with very dark material, perhaps carbon-rich ice that erupted after the impact. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'Voyager 2 is the only spacecraft that has passed by, and in its photograph each pixel measures about 6 kilometres: the whole walk fits in one. That is why the relief is invented. The bright peaks and the dark plain recall that description; their number, height and shape are chosen.',
        'The general tone follows the photograph. The small patches, textures, stones, craters and colours are invented.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 24 January 1986, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Uranus is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image C2683629 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of the area: “Oberon at Voyager Closest Approach”. NASA/JPL',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Obéron : fond sombre d’Hamlet',
      description: 'Promenade en 3D recréée sur le fond sombre du cratère Hamlet, sur Obéron, avec ses pics centraux et Uranus dans le ciel.',
      sceneLabel: 'Terrain 3D recréé du cratère Hamlet d’Obéron, avec Uranus dans le ciel',
      back: 'Retour à Obéron',
      notice: 'Relief, sol proche et pierres : inventés. Seul le ton général vient de la photo.',
      about: [
        'Le cratère Hamlet, de 206 kilomètres. La NASA décrit un grand cratère d’Obéron avec un pic central clair et un fond en partie couvert d’un matériau très sombre, peut-être une glace riche en carbone sortie après l’impact. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Voyager 2 est la seule sonde passée par ici, et sur sa photo chaque pixel mesure environ 6 kilomètres : toute la promenade tient dans un seul. C’est pourquoi le relief est inventé. Les pics clairs et la plaine sombre évoquent cette description ; leur nombre, leur hauteur et leur forme sont choisis.',
        'Le ton général suit la photo. Les petites taches, les textures, les pierres, les cratères et les couleurs sont inventés.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 24 janvier 1986, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Uranus est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image C2683629 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description de la zone : « Oberon at Voyager Closest Approach ». NASA/JPL',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
