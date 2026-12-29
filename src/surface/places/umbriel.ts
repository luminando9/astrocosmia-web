import sun from '../../data/sun.json';
import umbriel from '../../data/umbriel.json';
import uranus from '../../data/uranus.json';
import closerPhoto from '../../assets/umbriel-ground/photo-closer.ktx2?url';
import coarse from '../../assets/umbriel-ground/coarse.ktx2?url';
import coarseRelief from '../../assets/umbriel-ground/coarse-normal.ktx2?url';
import distance from '../../assets/umbriel-ground/distance.bin?url';
import distanceInfo from '../../assets/umbriel-ground/distance.json';
import farPhoto from '../../assets/umbriel-ground/photo-far.ktx2?url';
import fine from '../../assets/umbriel-ground/fine.ktx2?url';
import fineRelief from '../../assets/umbriel-ground/fine-normal.ktx2?url';
import heights from '../../assets/umbriel-ground/heights.bin?url';
import info from '../../assets/umbriel-ground/terrain.json';
import uranusTexture from '../../assets/umbriel-ground/uranus.webp?url';
import photo from '../../assets/umbriel-ground/photo.ktx2?url';
import rock from '../../assets/umbriel-ground/rock.ktx2?url';
import rockRelief from '../../assets/umbriel-ground/rock-normal.ktx2?url';
import tone from '../../assets/umbriel-ground/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Borde claro de Wunda. Los datos se preparan con los guiones scripts/*-small-worlds*.mjs. */
export const place: Place = {
  fidelity: 'recreated',
  gravity: umbriel.properties.surfaceGravity.value,
  radius: umbriel.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Wunda', id: 6587 },
    // Un píxel de la foto.
    margin: { metres: 5000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 0.1, pitch: 0.02 },
  ground: {
    pattern: 'regolith',
    kinds: {
      fine: { colour: [88, 88, 91], scale: 0.7, texture: fine, relief: fineRelief },
      coarse: { colour: [80, 80, 84], scale: 0.6, texture: coarse, relief: coarseRelief },
      rock: { colour: [102, 102, 106], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: las fotos son en blanco y negro.
    tones: [
      { at: 0, colour: [27, 27, 29] },
      { at: 0.35, colour: [67, 67, 71] },
      { at: 0.65, colour: [99, 99, 103] },
      { at: 1, colour: [125, 125, 129] },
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
    colours: { light: [114, 114, 119], dark: [63, 63, 66] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5.4,
    fill: { sky: [150, 150, 152], ground: [106, 106, 109], strength: 0.26 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // La luna le enseña siempre la misma cara: está quieto en el cielo, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(uranus.properties.meanRadius.value, umbriel.properties.orbitalDistance.value),
      texture: uranusTexture,
      brightness: 1.8,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684004',
    'https://science.nasa.gov/uranus/moons/facts',
    'https://planetarynames.wr.usgs.gov/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Umbriel: borde claro de Wunda',
      description: 'Paseo en 3D recreado por el cráter Wunda de Umbriel, donde el suelo oscuro da paso a un anillo claro.',
      sceneLabel: 'Terreno 3D recreado de Umbriel: suelo oscuro y material claro',
      back: 'Volver a Umbriel',
      notice: 'Relieve, suelo cercano y piedras: inventados. De la foto solo sale el tono general.',
      about: [
        'Cráter Wunda, de 131 kilómetros. Umbriel es muy oscura, pero aquí hay un anillo claro que la NASA llama misterioso. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'La única sonda que ha pasado por aquí es la Voyager 2, y en su foto cada píxel mide unos 5 kilómetros: todo el paseo cabe en uno. Por eso el relieve es inventado. Hemos imaginado el límite entre el suelo oscuro y el claro. No se sabe cómo es de cerca ni de qué está hecho aquí el material claro.',
        'El tono general sigue la foto. Las manchas pequeñas, las texturas, las piedras, los cráteres y los colores son inventados.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 24 de enero de 1986, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Urano está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. La cara que enseña es elegida. El Sol está tan lejos que cabe en un píxel: se ve como una estrella muy brillante.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C2684004 de la sonda Voyager 2. NASA/JPL, archivo PDS',
        'Descripción de Umbriel: «Uranus Moons: Facts». NASA',
        'Nombre, situación y tamaño: nomenclatura de la Unión Astronómica Internacional. USGS',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Umbriel: bright edge of Wunda',
      description: 'Recreated 3D walk in Wunda crater, on Umbriel, where the dark ground gives way to a bright ring.',
      sceneLabel: 'Recreated 3D terrain of Umbriel: dark ground and bright material',
      back: 'Back to Umbriel',
      notice: 'Relief, nearby ground and stones: invented. Only the general tone comes from the photograph.',
      about: [
        'Wunda crater, 131 kilometres wide. Umbriel is very dark, but here there is a bright ring that NASA calls mysterious. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'Voyager 2 is the only spacecraft that has passed by, and in its photograph each pixel measures about 5 kilometres: the whole walk fits in one. That is why the relief is invented. We have imagined the boundary between the dark and the bright ground. Nobody knows what it looks like up close, and we do not say what the bright material is made of.',
        'The general tone follows the photograph. The small patches, textures, stones, craters and colours are invented.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 24 January 1986, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Uranus is always in the same place in the sky, with its proper size and phase. The side it shows has been chosen. The Sun is so far away that it fits in one pixel: it looks like a very bright star.',
      ],
      sources: [
        'Photograph and position of the Sun: image C2684004 from the Voyager 2 spacecraft. NASA/JPL, PDS archive',
        'Description of Umbriel: “Uranus Moons: Facts”. NASA',
        'Name, location and size: nomenclature of the International Astronomical Union. USGS',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Umbriel : bord clair de Wunda',
      description: 'Promenade en 3D recréée dans le cratère Wunda d’Umbriel, où le sol sombre laisse place à un anneau clair.',
      sceneLabel: 'Terrain 3D recréé d’Umbriel : sol sombre et matériau clair',
      back: 'Retour à Umbriel',
      notice: 'Relief, sol proche et pierres : inventés. Seul le ton général vient de la photo.',
      about: [
        'Le cratère Wunda, de 131 kilomètres. Umbriel est très sombre, mais il y a ici un anneau clair que la NASA qualifie de mystérieux. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Voyager 2 est la seule sonde passée par ici, et sur sa photo chaque pixel mesure environ 5 kilomètres : toute la promenade tient dans un seul. C’est pourquoi le relief est inventé. Nous avons imaginé la limite entre le sol sombre et le sol clair. On ne sait pas à quoi elle ressemble de près, et nous ne disons pas de quoi est fait le matériau clair.',
        'Le ton général suit la photo. Les petites taches, les textures, les pierres, les cratères et les couleurs sont inventés.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 24 janvier 1986, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Uranus est toujours au même endroit du ciel, avec sa taille et sa phase réelles. La face qu’on en voit a été choisie. Le Soleil est si loin qu’il tient dans un pixel : on le voit comme une étoile très brillante.',
      ],
      sources: [
        'Photo et position du Soleil : image C2684004 de la sonde Voyager 2. NASA/JPL, archives PDS',
        'Description d’Umbriel : « Uranus Moons: Facts ». NASA',
        'Nom, situation et taille : nomenclature de l’Union astronomique internationale. USGS',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
