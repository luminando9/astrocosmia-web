import arielSurfaceSmall from '../assets/ariel/surface-1024.webp?url';
import arielSurfaceLarge from '../assets/ariel/surface-1440.webp?url';
import callistoSurfaceSmall from '../assets/callisto/surface-2048.webp?url';
import callistoSurfaceLarge from '../assets/callisto/surface-8192.webp?url';
import charonNormal from '../assets/charon/normal.webp?url';
import charonSurfaceSmall from '../assets/charon/surface-2048.webp?url';
import charonSurfaceLarge from '../assets/charon/surface-8192.webp?url';
import deimosShape from '../assets/deimos/shape.json?url';
import deimosSurfaceSmall from '../assets/deimos/surface-2048.webp?url';
import deimosSurfaceLarge from '../assets/deimos/surface-4096.webp?url';
import dioneSurfaceSmall from '../assets/dione/surface-2048.webp?url';
import dioneSurfaceLarge from '../assets/dione/surface-8192.webp?url';
import earthClouds from '../assets/earth/clouds.webp?url';
import earthNormal from '../assets/earth/normal.webp?url';
import earthRoughness from '../assets/earth/roughness.webp?url';
import earthSurfaceSmall from '../assets/earth/surface-2048.webp?url';
import earthSurfaceLarge from '../assets/earth/surface-8192.webp?url';
import enceladusSurfaceSmall from '../assets/enceladus/surface-2048.webp?url';
import enceladusSurfaceLarge from '../assets/enceladus/surface-8192.webp?url';
import europaSurfaceSmall from '../assets/europa/surface-2048.webp?url';
import europaSurfaceLarge from '../assets/europa/surface-8192.webp?url';
import ganymedeSurfaceSmall from '../assets/ganymede/surface-2048.webp?url';
import ganymedeSurfaceLarge from '../assets/ganymede/surface-8192.webp?url';
import iapetusSurfaceSmall from '../assets/iapetus/surface-2048.webp?url';
import iapetusSurfaceLarge from '../assets/iapetus/surface-5760.webp?url';
import ioSurfaceSmall from '../assets/io/surface-2048.webp?url';
import ioSurfaceLarge from '../assets/io/surface-8192.webp?url';
import jupiterSurfaceSmall from '../assets/jupiter/surface-2048.webp?url';
import jupiterSurfaceLarge from '../assets/jupiter/surface-4096.webp?url';
import marsNormal from '../assets/mars/normal.webp?url';
import marsSurfaceSmall from '../assets/mars/surface-2048.webp?url';
import marsSurfaceLarge from '../assets/mars/surface-8192.webp?url';
import mercuryNormal from '../assets/mercury/normal.webp?url';
import mercurySurfaceSmall from '../assets/mercury/surface-2048.webp?url';
import mercurySurfaceLarge from '../assets/mercury/surface-8192.webp?url';
import mimasSurfaceSmall from '../assets/mimas/surface-2048.webp?url';
import mimasSurfaceLarge from '../assets/mimas/surface-5760.webp?url';
import mirandaSurfaceSmall from '../assets/miranda/surface-1024.webp?url';
import mirandaSurfaceLarge from '../assets/miranda/surface-1440.webp?url';
import moonNormal from '../assets/moon/normal.webp?url';
import moonSurfaceSmall from '../assets/moon/surface-2048.webp?url';
import moonSurfaceLarge from '../assets/moon/surface-8192.webp?url';
import neptuneRings from '../assets/neptune/rings.webp?url';
import neptuneSurface from '../assets/neptune/surface-2048.webp?url';
import oberonSurfaceSmall from '../assets/oberon/surface-1024.webp?url';
import oberonSurfaceLarge from '../assets/oberon/surface-1440.webp?url';
import phobosShape from '../assets/phobos/shape.json?url';
import phobosSurfaceSmall from '../assets/phobos/surface-2048.webp?url';
import phobosSurfaceLarge from '../assets/phobos/surface-8192.webp?url';
import plutoNormal from '../assets/pluto/normal.webp?url';
import plutoSurfaceSmall from '../assets/pluto/surface-2048.webp?url';
import plutoSurfaceLarge from '../assets/pluto/surface-8192.webp?url';
import rheaSurfaceSmall from '../assets/rhea/surface-2048.webp?url';
import rheaSurfaceLarge from '../assets/rhea/surface-8192.webp?url';
import saturnRings from '../assets/saturn/rings.webp?url';
import saturnSurface from '../assets/saturn/surface-2048.webp?url';
import sunSurfaceSmall from '../assets/sun/surface-2048.webp?url';
import sunSurfaceLarge from '../assets/sun/surface-8192.webp?url';
import tethysSurfaceSmall from '../assets/tethys/surface-2048.webp?url';
import tethysSurfaceLarge from '../assets/tethys/surface-8192.webp?url';
import titanSurfaceSmall from '../assets/titan/surface-2048.webp?url';
import titanSurfaceLarge from '../assets/titan/surface-4096.webp?url';
import titaniaSurfaceSmall from '../assets/titania/surface-1024.webp?url';
import titaniaSurfaceLarge from '../assets/titania/surface-1440.webp?url';
import tritonSurfaceSmall from '../assets/triton/surface-2048.webp?url';
import tritonSurfaceLarge from '../assets/triton/surface-8192.webp?url';
import umbrielSurfaceSmall from '../assets/umbriel/surface-1024.webp?url';
import umbrielSurfaceLarge from '../assets/umbriel/surface-1440.webp?url';
import uranusRings from '../assets/uranus/rings.webp?url';
import uranusSurface from '../assets/uranus/surface-2048.webp?url';
import venusNormal from '../assets/venus/normal.webp?url';
import venusSurfaceSmall from '../assets/venus/surface-2048.webp?url';
import venusSurfaceLarge from '../assets/venus/surface-8192.webp?url';
import type { BodyId } from '../data';
import type { AxisConvention } from './orientation';

/** Aspecto de un planeta. Los valores son ilustrativos, salvo las imágenes. */
export interface PlanetLook extends AxisConvention {
  /** Color liso mientras se cargan las imágenes, o si no se pueden cargar. */
  baseColor: number;
  /** Longitud (grados este) que se ve al empezar. */
  initialLongitude: number;
  /** Achatamiento: cuánto menor es el radio polar que el ecuatorial. Sin él, es una esfera. */
  flattening?: number;
  images: {
    surfaceLarge: string;
    surfaceSmall: string;
    /** Relieve. Sin él, la superficie es lisa. */
    normal?: string;
    /** Zonas que brillan, como el mar. Sin él, toda la superficie es mate. */
    roughness?: string;
    clouds?: string;
    /** Tira con el color y la opacidad de los anillos, del borde interior al exterior. */
    rings?: string;
  };
  /** Modelo de su forma irregular (ver src/scene/shape.ts). Sin él, es una esfera. */
  shape?: string;
  /** Detalle propio de la superficie y del corte. */
  refined: {
    /** Hace que el dibujo de sus materiales sea distinto del de los demás. */
    seed: number;
    /** Añade a la superficie un grano inventado y muy fino, si el mapa no llega a ese detalle. */
    microRelief?: true;
  };
  /** Bordes de la imagen de los anillos, en radios ecuatoriales del planeta. */
  rings?: { innerRadius: number; outerRadius: number };
  /** Halo en el borde del lado iluminado. Sin él, el astro no tiene atmósfera apreciable. */
  atmosphere?: { color: number; intensity: number };
  /** Luz que dispersa la atmósfera sobre el lado iluminado. */
  haze?: number;
  /** Color del resplandor de una estrella. Con él, el astro brilla con luz propia. */
  starGlow?: number;
}

export const PLANET_LOOKS: Record<BodyId, PlanetLook> = {
  sun: {
    baseColor: 0xe4ded4,
    initialLongitude: -12, // El gran grupo de manchas de mayo de 2024 (AR 3664)
    images: { surfaceLarge: sunSurfaceLarge, surfaceSmall: sunSurfaceSmall },
    starGlow: 0xffd9a0,
    refined: { seed: 31 },
  },
  mercury: {
    baseColor: 0x7d7a77,
    initialLongitude: 160, // La cuenca Caloris
    images: {
      surfaceLarge: mercurySurfaceLarge,
      surfaceSmall: mercurySurfaceSmall,
      normal: mercuryNormal,
    },
    refined: { seed: 22 },
  },
  venus: {
    baseColor: 0xb5652b,
    initialLongitude: 100, // Aphrodite Terra
    images: {
      surfaceLarge: venusSurfaceLarge,
      surfaceSmall: venusSurfaceSmall,
      normal: venusNormal,
    },
    atmosphere: { color: 0xf0d9a0, intensity: 0.7 },
    refined: { seed: 23 },
  },
  earth: {
    baseColor: 0x2f6fb3,
    initialLongitude: 15, // África y Europa
    images: {
      surfaceLarge: earthSurfaceLarge,
      surfaceSmall: earthSurfaceSmall,
      normal: earthNormal,
      roughness: earthRoughness,
      clouds: earthClouds,
    },
    atmosphere: { color: 0x397bbd, intensity: 0.4 },
    haze: 0x071c3b, // Se atenúa el velo para conservar el azul del mapa en el mar.
    refined: { seed: 24 },
  },
  moon: {
    baseColor: 0x8c8984,
    initialLongitude: 0, // La cara que se ve desde la Tierra
    images: {
      surfaceLarge: moonSurfaceLarge,
      surfaceSmall: moonSurfaceSmall,
      normal: moonNormal,
    },
    refined: { seed: 4 },
  },
  mars: {
    baseColor: 0xa5623f,
    initialLongitude: -80, // Valles Marineris y los volcanes de Tharsis
    images: {
      surfaceLarge: marsSurfaceLarge,
      surfaceSmall: marsSurfaceSmall,
      normal: marsNormal,
    },
    // Mucho más tenue que la de la Tierra.
    atmosphere: { color: 0xe0a884, intensity: 0.25 },
    refined: { seed: 25 },
  },
  phobos: {
    baseColor: 0x7d7067,
    initialLongitude: -49, // El gran cráter Stickney
    images: { surfaceLarge: phobosSurfaceLarge, surfaceSmall: phobosSurfaceSmall },
    shape: phobosShape,
    refined: { seed: 5 },
  },
  deimos: {
    baseColor: 0x8c7d70,
    initialLongitude: 0, // El lado con más detalle
    images: { surfaceLarge: deimosSurfaceLarge, surfaceSmall: deimosSurfaceSmall },
    shape: deimosShape,
    refined: { seed: 1, microRelief: true },
  },
  jupiter: {
    baseColor: 0xb8a58e,
    initialLongitude: -49, // La Gran Mancha Roja, según el mapa (se desplaza con el tiempo)
    flattening: 0.06487, // NASA NSSDCA – Jupiter Fact Sheet
    images: { surfaceLarge: jupiterSurfaceLarge, surfaceSmall: jupiterSurfaceSmall },
    refined: { seed: 26 },
  },
  io: {
    baseColor: 0xa08a4c,
    initialLongitude: 100, // Pele, el volcán con un anillo rojizo
    images: { surfaceLarge: ioSurfaceLarge, surfaceSmall: ioSurfaceSmall },
    refined: { seed: 2 },
  },
  europa: {
    baseColor: 0xcfc2b2,
    initialLongitude: 85, // El cráter Pwyll y las grietas oscuras
    images: { surfaceLarge: europaSurfaceLarge, surfaceSmall: europaSurfaceSmall },
    refined: { seed: 6 },
  },
  ganymede: {
    baseColor: 0x8f7c6b,
    initialLongitude: -130, // Galileo Regio, la gran zona oscura
    images: { surfaceLarge: ganymedeSurfaceLarge, surfaceSmall: ganymedeSurfaceSmall },
    refined: { seed: 7 },
  },
  callisto: {
    baseColor: 0x5f554d,
    initialLongitude: -56, // Valhalla, el mayor sistema de anillos
    images: { surfaceLarge: callistoSurfaceLarge, surfaceSmall: callistoSurfaceSmall },
    refined: { seed: 8 },
  },
  saturn: {
    baseColor: 0xc9b482,
    initialLongitude: 0,
    flattening: 0.09796, // NASA NSSDCA – Saturn Fact Sheet
    // El mapa original mide 1800 píxeles: no hay versión más detallada.
    images: { surfaceLarge: saturnSurface, surfaceSmall: saturnSurface, rings: saturnRings },
    // Kilómetros que abarca la tira (ver scripts/prepare-textures.mjs) entre el radio ecuatorial.
    rings: { innerRadius: 74000 / 60268, outerRadius: 140300 / 60268 },
    refined: { seed: 27 },
  },
  mimas: {
    baseColor: 0x9c9993,
    initialLongitude: -105, // El gran cráter Herschel
    images: { surfaceLarge: mimasSurfaceLarge, surfaceSmall: mimasSurfaceSmall },
    refined: { seed: 9 },
  },
  enceladus: {
    baseColor: 0xdde3e7,
    initialLongitude: 40, // Las grietas del hemisferio que mira a Saturno
    images: { surfaceLarge: enceladusSurfaceLarge, surfaceSmall: enceladusSurfaceSmall },
    refined: { seed: 10 },
  },
  tethys: {
    baseColor: 0xbfbcb5,
    initialLongitude: -125, // El cráter Odiseo
    images: { surfaceLarge: tethysSurfaceLarge, surfaceSmall: tethysSurfaceSmall },
    refined: { seed: 3 },
  },
  dione: {
    baseColor: 0x9d9b98,
    initialLongitude: 60, // Las largas grietas brillantes
    images: { surfaceLarge: dioneSurfaceLarge, surfaceSmall: dioneSurfaceSmall },
    refined: { seed: 11 },
  },
  rhea: {
    baseColor: 0xa5a19a,
    initialLongitude: -60, // El hemisferio que va por delante en su órbita
    images: { surfaceLarge: rheaSurfaceLarge, surfaceSmall: rheaSurfaceSmall },
    refined: { seed: 12 },
  },
  titan: {
    baseColor: 0xb07a3c,
    initialLongitude: -110, // Xanadú, una gran zona clara
    images: { surfaceLarge: titanSurfaceLarge, surfaceSmall: titanSurfaceSmall },
    atmosphere: { color: 0xe9a852, intensity: 0.7 },
    refined: { seed: 13, microRelief: true },
  },
  iapetus: {
    baseColor: 0x8b7d6d,
    initialLongitude: -30, // El límite entre el lado oscuro y el claro
    images: { surfaceLarge: iapetusSurfaceLarge, surfaceSmall: iapetusSurfaceSmall },
    refined: { seed: 14 },
  },
  uranus: {
    baseColor: 0xb2e2e4,
    initialLongitude: 0,
    flattening: 0.02293, // NASA NSSDCA – Uranus Fact Sheet
    images: { surfaceLarge: uranusSurface, surfaceSmall: uranusSurface, rings: uranusRings },
    rings: { innerRadius: 41000 / 25559, outerRadius: 52000 / 25559 },
    refined: { seed: 28 },
  },
  miranda: {
    baseColor: 0x929292,
    initialLongitude: 40, // Las coronas, zonas con surcos
    southIsSpinPole: true,
    images: { surfaceLarge: mirandaSurfaceLarge, surfaceSmall: mirandaSurfaceSmall },
    refined: { seed: 15, microRelief: true },
  },
  ariel: {
    baseColor: 0x9c9992,
    initialLongitude: 0, // Las grandes grietas
    southIsSpinPole: true,
    images: { surfaceLarge: arielSurfaceLarge, surfaceSmall: arielSurfaceSmall },
    refined: { seed: 16, microRelief: true },
  },
  umbriel: {
    baseColor: 0x626263,
    initialLongitude: -86, // La mancha clara de Wunda, junto al borde de las fotos
    southIsSpinPole: true,
    images: { surfaceLarge: umbrielSurfaceLarge, surfaceSmall: umbrielSurfaceSmall },
    refined: { seed: 17, microRelief: true },
  },
  titania: {
    baseColor: 0xa59b91,
    initialLongitude: -15, // Messina Chasmata, el gran cañón
    southIsSpinPole: true,
    images: { surfaceLarge: titaniaSurfaceLarge, surfaceSmall: titaniaSurfaceSmall },
    refined: { seed: 18, microRelief: true },
  },
  oberon: {
    baseColor: 0x8b8078,
    initialLongitude: 44, // El cráter Hamlet, de fondo oscuro
    southIsSpinPole: true,
    images: { surfaceLarge: oberonSurfaceLarge, surfaceSmall: oberonSurfaceSmall },
    refined: { seed: 19, microRelief: true },
  },
  neptune: {
    baseColor: 0x96cff3,
    initialLongitude: 90, // Las nubes blancas, según el mapa (cambian con el tiempo)
    flattening: 0.01708, // NASA NSSDCA – Neptune Fact Sheet
    images: { surfaceLarge: neptuneSurface, surfaceSmall: neptuneSurface, rings: neptuneRings },
    rings: { innerRadius: 40000 / 24764, outerRadius: 64000 / 24764 },
    refined: { seed: 29 },
  },
  triton: {
    baseColor: 0xb5a79c,
    initialLongitude: -40, // Desde aquí entra en escena el lado que fotografió mejor la Voyager 2
    retrogradeOrbit: true,
    images: { surfaceLarge: tritonSurfaceLarge, surfaceSmall: tritonSurfaceSmall },
    refined: { seed: 20 },
  },
  pluto: {
    baseColor: 0xb3a18c,
    initialLongitude: 178, // Sputnik Planitia, el «corazón»
    northIsSpinPole: true,
    images: {
      surfaceLarge: plutoSurfaceLarge,
      surfaceSmall: plutoSurfaceSmall,
      normal: plutoNormal,
    },
    refined: { seed: 30 },
  },
  charon: {
    baseColor: 0x938d87,
    initialLongitude: 0, // El lado que fotografió mejor la New Horizons
    images: {
      surfaceLarge: charonSurfaceLarge,
      surfaceSmall: charonSurfaceSmall,
      normal: charonNormal,
    },
    refined: { seed: 21 },
  },
};
