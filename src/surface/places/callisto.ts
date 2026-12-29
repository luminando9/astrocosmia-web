import callisto from '../../data/callisto.json';
import jupiter from '../../data/jupiter.json';
import sun from '../../data/sun.json';
import closerPhoto from '../../assets/asgard/photo-closer.ktx2?url';
import coarse from '../../assets/asgard/coarse.ktx2?url';
import coarseRelief from '../../assets/asgard/coarse-normal.ktx2?url';
import distance from '../../assets/asgard/distance.bin?url';
import distanceInfo from '../../assets/asgard/distance.json';
import farPhoto from '../../assets/asgard/photo-far.ktx2?url';
import fine from '../../assets/asgard/fine.ktx2?url';
import fineRelief from '../../assets/asgard/fine-normal.ktx2?url';
import heights from '../../assets/asgard/heights.bin?url';
import info from '../../assets/asgard/terrain.json';
import photo from '../../assets/asgard/photo.ktx2?url';
import rock from '../../assets/asgard/rock.ktx2?url';
import rockRelief from '../../assets/asgard/rock-normal.ktx2?url';
import tone from '../../assets/asgard/tone.bin?url';
import type { Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

/** Colinas de hielo al sur de Asgard. Los datos se preparan con los guiones scripts/*-outer-moons*.mjs. */
export const place: Place = {
  fidelity: 'partial',
  gravity: callisto.properties.surfaceGravity.value,
  radius: callisto.properties.meanRadius.value * 1000,
  terrain: { ...info, heights },
  location: {
    region: null,
    feature: { name: 'Asgard', id: 420, near: true },
    // Posición de la etiqueta de la foto. En Europa, algunas de Galileo estaban a más de 100 km: https://pubs.usgs.gov/publication/70230971
    margin: { metres: 100000, basis: 'estimated' },
    altitude: { from: 'start', step: 1 },
  },
  distance: { ...distanceInfo, heights: distance },
  photo: { whole: photo, closer: { ...info.closerPhoto, url: closerPhoto }, far: { ...info.farPhoto, url: farPhoto } },
  view: { yaw: -1.75, pitch: 0.06 },
  ground: {
    pattern: 'ice',
    kinds: {
      fine: { colour: [86, 76, 66], scale: 0.8, texture: fine, relief: fineRelief },
      coarse: { colour: [98, 88, 77], scale: 0.7, texture: coarse, relief: coarseRelief },
      rock: { colour: [188, 182, 172], scale: 0.4, texture: rock, relief: rockRelief },
    },
    // Ilustrativos: la foto es en blanco y negro o no la hay.
    tones: [
      { at: 0, colour: [34, 30, 26] },
      { at: 0.36, colour: [88, 78, 68] },
      { at: 0.62, colour: [128, 120, 109] },
      { at: 1, colour: [172, 166, 156] },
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
    share: { least: 0.04, most: 0.6, foot: 0.4 },
    dark: { all: 0.25, foot: 0.25 },
    colours: { light: [176, 170, 160], dark: [82, 73, 64] },
  },
  light: {
    ...skyPosition(info.centre, info.sun),
    sunSize: apparentSize(sun.properties.meanRadius.value, jupiter.properties.orbitalDistance.value),
    colour: [255, 255, 255],
    strength: 5.4,
    fill: { sky: [140, 132, 122], ground: [170, 160, 148], strength: 0.25 },
    shadow: { blur: 0.6, darkness: 0.93 },
  },
  sky: null,
  bodies: [],
  stops: [],
  sources: [
    'https://opus.pds-rings.seti.org/opus/#/view=detail&detail=go-ssi-c0605145365',
    'https://science.nasa.gov/photojournal/callisto-close-up-with-jagged-hills/',
  ],
  terms: [
    { name: 'NASA', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
  ],
  texts: {
    es: {
      title: 'Superficie de Calisto: colinas de hielo',
      description: 'Paseo en 3D entre las colinas de hielo de Calisto, al sur de Asgard, con relieve calculado a partir de una foto de Galileo.',
      sceneLabel: 'Terreno 3D de unas colinas de hielo de Calisto',
      back: 'Volver a Calisto',
      notice: 'Relieve: calculado por este sitio a partir de una foto. Suelo cercano: inventado.',
      about: [
        'Llanura oscura entre dos colinas de hielo, al sur de la cuenca de Asgard. Según la NASA, estas colinas miden de 80 a 100 metros. El hielo se va gastando y el polvo oscuro que contiene resbala y se acumula abajo. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
        'El relieve no está medido ni publicado: lo hemos calculado para este sitio con el brillo y las sombras de una sola foto. Las formas grandes son fiables; las alturas, solo aproximadas. Se supone que todo el suelo refleja la luz igual, y donde cambia el material el cálculo se equivoca.',
        'La foto se tomó el 25 de mayo de 2001, con unos 10 metros por píxel, y es una franja de menos de 1 kilómetro de alto. Lo que queda al norte y al sur es inventado, con colinas parecidas. Algunas partes de las colinas salieron tan claras que perdieron el detalle.',
        'Nadie ha fotografiado este suelo de cerca. Las texturas, las piedras y todas las formas de menos de unos 40 metros están inventadas, y los colores son ilustrativos: la foto es en blanco y negro.',
        'El cielo es negro también de día. El Sol está donde estaba cuando se tomó la foto, el 25 de mayo de 2001, y tiene el tamaño con que se ve desde allí. El suelo se ha aclarado mucho: la luz real es bastante más débil que en la Tierra. Júpiter no se ve: este lado mira siempre hacia el contrario.',
      ],
      sources: [
        'Foto y posición del Sol: imagen C0605145365R de la sonda Galileo. NASA/JPL, archivo PDS',
        'Descripción y altura de las colinas: ficha PIA03455. NASA/JPL/Arizona State University',
      ],
      licence: 'Las imágenes de la NASA se pueden usar, en general sin permiso, si no se sugiere que la NASA respalda este sitio. Las texturas del suelo cercano son propias de este sitio.',
      stops: [],
    },
    en: {
      title: 'Surface of Callisto: ice hills',
      description: '3D walk among the ice hills of Callisto, south of Asgard, with relief calculated from a Galileo photograph.',
      sceneLabel: '3D terrain of ice hills on Callisto',
      back: 'Back to Callisto',
      notice: 'Relief: calculated by this site from a photograph. Nearby ground: invented.',
      about: [
        'A dark plain between two ice hills, south of the Asgard basin. According to NASA, these hills are 80 to 100 metres tall. The ice wears away, and the dark dust it holds slides down and piles up below. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
        'The relief is neither measured nor published: we calculated it for this site from the brightness and shadows of a single photograph. The large shapes are reliable; the heights are only approximate. All the ground is assumed to reflect light equally, and where the material changes the calculation is wrong.',
        'The photograph was taken on 25 May 2001, at about 10 metres per pixel, and is a strip less than 1 kilometre high. Whatever lies to the north and south is invented, with similar hills. Some parts of the hills came out so bright that their detail was lost.',
        'Nobody has photographed this ground up close. The textures, the stones and every shape smaller than about 40 metres are invented, and the colours are illustrative: the photograph is in black and white.',
        'The sky is black even in daytime. The Sun is where it was when the photograph was taken, on 25 May 2001, and has the size it has from there. The ground has been brightened a lot: the real light is much weaker than on Earth. Jupiter cannot be seen: this side always faces the other way.',
      ],
      sources: [
        'Photograph and position of the Sun: image C0605145365R from the Galileo spacecraft. NASA/JPL, PDS archive',
        'Description and height of the hills: PIA03455 caption. NASA/JPL/Arizona State University',
      ],
      licence: 'NASA images may generally be used without permission, as long as no NASA endorsement of this site is implied. The textures of the nearby ground were made for this site.',
      stops: [],
    },
    fr: {
      title: 'Surface de Callisto : collines de glace',
      description: 'Promenade en 3D parmi les collines de glace de Callisto, au sud d’Asgard, avec un relief calculé à partir d’une photo de Galileo.',
      sceneLabel: 'Terrain 3D de collines de glace de Callisto',
      back: 'Retour à Callisto',
      notice: 'Relief : calculé par ce site à partir d’une photo. Sol proche : inventé.',
      about: [
        'Une plaine sombre entre deux collines de glace, au sud du bassin d’Asgard. Selon la NASA, ces collines mesurent de 80 à 100 mètres. La glace s’use, et la poussière sombre qu’elle contient glisse et s’accumule en bas. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
        'Le relief n’est ni mesuré ni publié : nous l’avons calculé pour ce site à partir de la luminosité et des ombres d’une seule photo. Les grandes formes sont fiables ; les hauteurs ne sont qu’approximatives. On suppose que tout le sol réfléchit la lumière de la même façon, et le calcul se trompe là où le matériau change.',
        'La photo a été prise le 25 mai 2001, avec environ 10 mètres par pixel, et forme une bande de moins de 1 kilomètre de haut. Ce qui se trouve au nord et au sud est inventé, avec des collines semblables. Certaines parties des collines sont si claires qu’elles ont perdu leurs détails.',
        'Personne n’a photographié ce sol de près. Les textures, les pierres et toutes les formes de moins de 40 mètres environ sont inventées, et les couleurs sont illustratives : la photo est en noir et blanc.',
        'Le ciel est noir même en plein jour. Le Soleil est là où il était quand la photo a été prise, le 25 mai 2001, et il a la taille qu’il a vu de là-bas. Le sol a été beaucoup éclairci : la vraie lumière est bien plus faible que sur Terre. On ne voit pas Jupiter : cette face est toujours tournée de l’autre côté.',
      ],
      sources: [
        'Photo et position du Soleil : image C0605145365R de la sonde Galileo. NASA/JPL, archives PDS',
        'Description et hauteur des collines : fiche PIA03455. NASA/JPL/Arizona State University',
      ],
      licence: 'Les images de la NASA peuvent en général être utilisées sans autorisation, à condition de ne pas laisser croire que la NASA soutient ce site. Les textures du sol proche ont été faites pour ce site.',
      stops: [],
    },
  },
};
