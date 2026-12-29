import europa from '../../data/europa.json';
import jupiter from '../../data/jupiter.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/yelland/photo-closer.ktx2?url';
import coarse from '../../assets/yelland/coarse.ktx2?url';
import coarseRelief from '../../assets/yelland/coarse-normal.ktx2?url';
import distance from '../../assets/yelland/distance.bin?url';
import distanceInfo from '../../assets/yelland/distance.json';
import farPhoto from '../../assets/yelland/photo-far.ktx2?url';
import fine from '../../assets/yelland/fine.ktx2?url';
import fineRelief from '../../assets/yelland/fine-normal.ktx2?url';
import heights from '../../assets/yelland/heights.bin?url';
import info from '../../assets/yelland/terrain.json';
import photo from '../../assets/yelland/photo.ktx2?url';
import rock from '../../assets/yelland/rock.ktx2?url';
import rockRelief from '../../assets/yelland/rock-normal.ktx2?url';
import tone from '../../assets/yelland/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** El Sol cuando se tomaron las fotos, el 16 de diciembre de 1997: punto de Europa que lo tenía encima, según OPUS (PDS). */
const SUN = { latitude: 0.981, longitude: 139.09 };

/** Crestas junto a Yelland Linea. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: europa.properties.surfaceGravity.value,
  radius: europa.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: { name: 'Argadnel Regio', id: 361 },
    feature: { name: 'Yelland Linea', id: 6651, near: true },
    // La del ajuste del USGS con el que se colocaron las fotos: https://pubs.usgs.gov/publication/70230971
    margin: { metres: 250, basis: 'published' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: 1.2, pitch: -0.12 },
  ground: {
    pattern: 'ice',
    kinds: {
      fine: { colour: [190, 194, 194], scale: 0.6, texture: fine, relief: fineRelief },
      coarse: { colour: [178, 178, 174], scale: 0.5, texture: coarse, relief: coarseRelief },
      rock: { colour: [198, 204, 206], scale: 0.3, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [88, 76, 64] },
      { at: 0.35, colour: [150, 142, 132] },
      { at: 0.65, colour: [194, 194, 190] },
      { at: 1, colour: [204, 207, 209] },
    ],
    distantTone: 0.55,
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
    colours: { light: [204, 208, 210], dark: [150, 142, 132] },
  },
  light: {
    ...skyPosition(info.centre, SUN),
    sunSize: apparentSize(sun.properties.meanRadius.value, jupiter.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 3.5,
    fill: { sky: [170, 176, 186], ground: [200, 204, 208], strength: 0.28 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://stac.astrogeology.usgs.gov/api/collections/galileo_usgs_photogrammetrically_controlled_dtms',
    'https://stac.astrogeology.usgs.gov/api/collections/galileo_usgs_photogrammetrically_controlled_mosaics',
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=go-ssi-c0426272646',
  ],
  terms: [
    { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Europa: crestas junto a Yelland Linea',
      description: 'Paseo en 3D entre las crestas de hielo de Europa, con relieve medido por el USGS a partir de fotos de la sonda Galileo.',
      sceneLabel: 'Terreno 3D de unas crestas de hielo de Europa',
      back: 'Volver a Europa',
      notice: 'Relieve: medido cada 62 metros. Suelo cercano y piedras: inventados.',
      about: [
        'Llanura de hielo cruzada por crestas dobles, cerca de Yelland Linea, a 16,8° sur y 163,0° este. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve lo midió el Servicio Geológico de Estados Unidos (USGS) con pares de fotos, con un punto cada 62 metros. En todo el paseo solo caben unos 60 puntos: las crestas son reales, pero lo que hay entre dos puntos se interpola.',
        'Las fotos son de la sonda Galileo, con 12 metros por píxel, y 25 donde faltan. El relieve medido llega a entre 3 y 9 kilómetros, según la dirección; más allá es inventado.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 40 metros están inventadas, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 16 de diciembre de 1997, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Júpiter no se ve: este lado mira siempre hacia el contrario.',
      ],
      sources: [
        'Relieve: «Yelland Ridges», modelos de Europa con fotos de Galileo. USGS. Interpolado y recortado',
        'Fotos: mosaicos 12ESWEDGE_01 y 12ESWEDGE_02 de Galileo. USGS/NASA/JPL',
        'Posición del Sol: datos de la imagen C0426272646 de Galileo. NASA, archivo PDS',
      ],
      licence: 'El relieve y los mosaicos del USGS se publican con licencia CC0. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Europa: ridges near Yelland Linea',
      description: '3D walk among the ice ridges of Europa, with relief measured by the USGS from photographs by the Galileo spacecraft.',
      sceneLabel: '3D terrain of ice ridges on Europa',
      back: 'Back to Europa',
      notice: 'Relief: measured every 62 metres. Nearby ground and stones: invented.',
      about: [
        'An ice plain crossed by double ridges, near Yelland Linea, at 16.8° south and 163.0° east. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief was measured by the United States Geological Survey (USGS) with pairs of photographs, with one point every 62 metres. The whole walk only holds about 60 points: the ridges are real, but whatever lies between two points is interpolated.',
        'The photographs are from the Galileo spacecraft, at 12 metres per pixel, and 25 where those are missing. The measured relief reaches between 3 and 9 kilometres, depending on the direction; beyond that it is invented.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 16 December 1997, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Jupiter cannot be seen: this side always faces the other way.',
      ],
      sources: [
        'Relief: “Yelland Ridges”, models of Europa from Galileo photographs. USGS. Interpolated and cropped',
        'Photographs: Galileo mosaics 12ESWEDGE_01 and 12ESWEDGE_02. USGS/NASA/JPL',
        'Position of the Sun: data for Galileo image C0426272646. NASA, PDS archive',
      ],
      licence: 'The USGS relief and mosaics are published under the CC0 licence. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface d’Europe : crêtes près de Yelland Linea',
      description: 'Promenade en 3D parmi les crêtes de glace d’Europe, avec un relief mesuré par l’USGS à partir de photos de la sonde Galileo.',
      sceneLabel: 'Terrain 3D de crêtes de glace d’Europe',
      back: 'Retour à Europe',
      notice: 'Relief : mesuré tous les 62 mètres. Sol proche et pierres : inventés.',
      about: [
        'Une plaine de glace traversée de crêtes doubles, près de Yelland Linea, à 16,8° sud et 163,0° est. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief a été mesuré par le Service géologique des États-Unis (USGS) avec des paires de photos, avec un point tous les 62 mètres. Toute la promenade n’en contient qu’une soixantaine : les crêtes sont réelles, mais ce qui se trouve entre deux points est interpolé.',
        'Les photos viennent de la sonde Galileo, avec 12 mètres par pixel, et 25 là où elles manquent. Le relief mesuré va jusqu’à 3 à 9 kilomètres, selon la direction ; au-delà, il est inventé.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 40 mètres environ sont inventées, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 16 décembre 1997, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Jupiter : cette face est toujours tournée de l’autre côté.',
      ],
      sources: [
        'Relief : « Yelland Ridges », modèles d’Europe à partir de photos de Galileo. USGS. Interpolé et recadré',
        'Photos : mosaïques 12ESWEDGE_01 et 12ESWEDGE_02 de Galileo. USGS/NASA/JPL',
        'Position du Soleil : données de l’image C0426272646 de Galileo. NASA, archives PDS',
      ],
      licence: 'Le relief et les mosaïques de l’USGS sont publiés sous licence CC0. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
