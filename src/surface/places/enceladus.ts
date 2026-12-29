import enceladus from '../../data/enceladus.json';
import saturn from '../../data/saturn.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/south-valley/photo-closer.ktx2?url';
import coarse from '../../assets/south-valley/coarse.ktx2?url';
import coarseRelief from '../../assets/south-valley/coarse-normal.ktx2?url';
import distance from '../../assets/south-valley/distance.bin?url';
import distanceInfo from '../../assets/south-valley/distance.json';
import farPhoto from '../../assets/south-valley/photo-far.ktx2?url';
import fine from '../../assets/south-valley/fine.ktx2?url';
import fineRelief from '../../assets/south-valley/fine-normal.ktx2?url';
import heights from '../../assets/south-valley/heights.bin?url';
import info from '../../assets/south-valley/terrain.json';
import photo from '../../assets/south-valley/photo.ktx2?url';
import saturnTexture from '../../assets/south-valley/saturn.webp?url';
import rock from '../../assets/south-valley/rock.ktx2?url';
import rockRelief from '../../assets/south-valley/rock-normal.ktx2?url';
import tone from '../../assets/south-valley/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Fracturas del sur. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: enceladus.properties.surfaceGravity.value,
  radius: enceladus.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Shiraz Sulcus', id: 14637, near: true },
    // Un punto del relieve medido con el que se encajó la foto.
    margin: { metres: 200, basis: 'estimated' },
    altitude: { from: 'ellipsoid', step: 10 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -0.75, pitch: 0.12 },
  ground: {
    pattern: 'ice',
    kinds: {
      fine: { colour: [212, 216, 220], scale: 0.5, texture: fine, relief: fineRelief },
      coarse: { colour: [204, 209, 214], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [196, 206, 214], scale: 0.3, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [92, 98, 106] },
      { at: 0.35, colour: [164, 170, 177] },
      { at: 0.65, colour: [208, 213, 218] },
      { at: 1, colour: [240, 243, 246] },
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
    share: { least: 0.05, most: 0.7, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [214, 220, 226], dark: [176, 184, 192] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 3.9,
    fill: { sky: [180, 188, 198], ground: [214, 218, 222], strength: 0.28 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [
    {
      // Siempre mira a la luna la misma cara de su planeta en el cielo: está quieto, encima del meridiano 0.
      ...skyPosition(info.centre, { latitude: 0, longitude: 0 }),
      size: apparentSize(saturn.properties.meanRadius.value, enceladus.properties.orbitalDistance.value),
      texture: saturnTexture,
      latitude: info.centre.latitude,
    },
  ],
  stops: [],
  sources: [
    'https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-dem-200m-schenk',
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1637463361',
  ],
  terms: [
    { name: 'USGS', url: 'https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-dem-200m-schenk' },
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Encélado: fracturas del sur',
      description: 'Paseo en 3D entre las fracturas de hielo del sur de Encélado, con relieve medido y una foto de la sonda Cassini.',
      sceneLabel: 'Terreno 3D de unas fracturas de hielo de Encélado',
      back: 'Volver a Encélado',
      notice: 'Relieve: medido cada 200 metros y completado con una foto. Suelo cercano: inventado.',
      about: [
        'Llanura de hielo cortada por valles y grietas, a 52,9° sur y 325,5° este. No es una de las «rayas de tigre» de las que salen los chorros: están más cerca del polo. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'Las formas de más de unos cientos de metros están medidas: el mapa de Schenk y McKinnon tiene un punto cada 200 metros. Las menores las hemos calculado para este sitio con el brillo y las sombras de una foto. Son una estimación que nadie ha publicado.',
        'La foto es de la sonda Cassini, con 12 metros por píxel. La NASA no indica su orientación exacta: la hemos hallado comparándola con el relieve, así que puede estar movida unas decenas o cientos de metros. A lo lejos, el relieve es todo medido.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 40 metros están inventadas, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 21 de noviembre de 2009, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Saturno está siempre en el mismo sitio del cielo, con el tamaño y la fase que le corresponden. Sus anillos no se dibujan: desde aquí se ven de canto, como una línea.',
      ],
      sources: [
        'Relieve: mapa global de 200 m, de Schenk y McKinnon (2024). USGS. Interpolado y completado',
        'Foto y posición del Sol: imagen N1637463361 de la sonda Cassini. NASA/JPL/Space Science Institute, archivo PDS',
      ],
      licence: 'El mapa del USGS no tiene restricciones de acceso; se pide citar a sus autores. Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Enceladus: southern fractures',
      description: '3D walk among the ice fractures of southern Enceladus, with measured relief and a photograph from the Cassini spacecraft.',
      sceneLabel: '3D terrain of ice fractures on Enceladus',
      back: 'Back to Enceladus',
      notice: 'Relief: measured every 200 metres and completed with a photograph. Nearby ground: invented.',
      about: [
        'An ice plain cut by valleys and cracks, at 52.9° south and 325.5° east. It is not one of the “tiger stripes” the jets come from: those are closer to the pole. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'Shapes larger than a few hundred metres are measured: the map by Schenk and McKinnon has one point every 200 metres. We calculated the smaller ones for this site from the brightness and shadows of a photograph. They are an estimate that nobody has published.',
        'The photograph is from the Cassini spacecraft, at 12 metres per pixel. NASA does not give its exact orientation: we found it by comparing it with the relief, so it may be off by tens or hundreds of metres. In the distance, all the relief is measured.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 21 November 2009, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Saturn is always in the same place in the sky, with its proper size and phase. Its rings are not drawn: from here they are seen edge-on, as a line.',
      ],
      sources: [
        'Relief: 200 m global map, by Schenk and McKinnon (2024). USGS. Interpolated and completed',
        'Photograph and position of the Sun: image N1637463361 from the Cassini spacecraft. NASA/JPL/Space Science Institute, PDS archive',
      ],
      licence: 'The USGS map has no access restrictions; its authors ask to be credited. NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Encelade : fractures du sud',
      description: 'Promenade en 3D parmi les fractures de glace du sud d’Encelade, avec un relief mesuré et une photo de la sonde Cassini.',
      sceneLabel: 'Terrain 3D de fractures de glace d’Encelade',
      back: 'Retour à Encelade',
      notice: 'Relief : mesuré tous les 200 mètres et complété avec une photo. Sol proche : inventé.',
      about: [
        'Une plaine de glace entaillée de vallées et de fissures, à 52,9° sud et 325,5° est. Ce n’est pas l’une des « rayures de tigre » d’où sortent les jets : elles sont plus près du pôle. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Les formes de plus de quelques centaines de mètres sont mesurées : la carte de Schenk et McKinnon a un point tous les 200 mètres. Nous avons calculé les plus petites pour ce site, à partir de la luminosité et des ombres d’une photo. C’est une estimation que personne n’a publiée.',
        'La photo vient de la sonde Cassini, avec 12 mètres par pixel. La NASA n’indique pas son orientation exacte : nous l’avons trouvée en la comparant au relief, elle peut donc être décalée de quelques dizaines ou centaines de mètres. Au loin, tout le relief est mesuré.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 40 mètres environ sont inventées, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 21 novembre 2009, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. Saturne est toujours au même endroit du ciel, avec sa taille et sa phase réelles. Ses anneaux ne sont pas dessinés : d’ici, on les voit par la tranche, comme une ligne.',
      ],
      sources: [
        'Relief : carte globale à 200 m, de Schenk et McKinnon (2024). USGS. Interpolé et complété',
        'Photo et position du Soleil : image N1637463361 de la sonde Cassini. NASA/JPL/Space Science Institute, archives PDS',
      ],
      licence: 'La carte de l’USGS n’a pas de restrictions d’accès ; ses auteurs demandent à être cités. Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
