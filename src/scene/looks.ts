import earthClouds from '../assets/earth/clouds.webp?url';
import earthNormal from '../assets/earth/normal.webp?url';
import earthRoughness from '../assets/earth/roughness.webp?url';
import earthSurfaceSmall from '../assets/earth/surface-2048.webp?url';
import earthSurfaceLarge from '../assets/earth/surface-4096.webp?url';
import jupiterSurfaceSmall from '../assets/jupiter/surface-2048.webp?url';
import jupiterSurfaceLarge from '../assets/jupiter/surface-4096.webp?url';
import marsNormal from '../assets/mars/normal.webp?url';
import marsSurfaceSmall from '../assets/mars/surface-2048.webp?url';
import marsSurfaceLarge from '../assets/mars/surface-4096.webp?url';
import mercuryNormal from '../assets/mercury/normal.webp?url';
import mercurySurfaceSmall from '../assets/mercury/surface-2048.webp?url';
import mercurySurfaceLarge from '../assets/mercury/surface-4096.webp?url';
import moonNormal from '../assets/moon/normal.webp?url';
import moonSurfaceSmall from '../assets/moon/surface-2048.webp?url';
import moonSurfaceLarge from '../assets/moon/surface-4096.webp?url';
import venusNormal from '../assets/venus/normal.webp?url';
import venusSurfaceSmall from '../assets/venus/surface-2048.webp?url';
import venusSurfaceLarge from '../assets/venus/surface-4096.webp?url';
import type { BodyId } from '../data';

/** Aspecto de un planeta. Los valores son ilustrativos, salvo las imágenes. */
export interface PlanetLook {
  /** Color liso mientras se cargan las imágenes, o si no se pueden cargar. */
  baseColor: number;
  /** Longitud (grados este) que se ve al empezar. */
  initialLongitude: number;
  /** Verdadero si gira hacia el oeste, al revés que la Tierra. */
  retrograde?: boolean;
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
  };
  /** Halo en el borde del lado iluminado. Sin él, el astro no tiene atmósfera apreciable. */
  atmosphere?: { color: number; intensity: number };
  /** Luz que dispersa la atmósfera sobre el lado iluminado. */
  haze?: number;
}

export const PLANET_LOOKS: Record<BodyId, PlanetLook> = {
  mercury: {
    baseColor: 0x7d7a77,
    initialLongitude: 160, // La cuenca Caloris
    images: {
      surfaceLarge: mercurySurfaceLarge,
      surfaceSmall: mercurySurfaceSmall,
      normal: mercuryNormal,
    },
  },
  venus: {
    baseColor: 0xb5652b,
    initialLongitude: 100, // Aphrodite Terra
    retrograde: true,
    images: {
      surfaceLarge: venusSurfaceLarge,
      surfaceSmall: venusSurfaceSmall,
      normal: venusNormal,
    },
    atmosphere: { color: 0xf0d9a0, intensity: 0.7 },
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
    atmosphere: { color: 0x5fa8ff, intensity: 0.8 },
    haze: 0x0e2347, // Sin ella, el mar se ve casi negro.
  },
  moon: {
    baseColor: 0x8c8984,
    initialLongitude: 0, // La cara que se ve desde la Tierra
    images: {
      surfaceLarge: moonSurfaceLarge,
      surfaceSmall: moonSurfaceSmall,
      normal: moonNormal,
    },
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
  },
  jupiter: {
    baseColor: 0xb8a58e,
    initialLongitude: -49, // La Gran Mancha Roja, según el mapa (se desplaza con el tiempo)
    flattening: 0.06487, // NASA NSSDCA – Jupiter Fact Sheet
    images: { surfaceLarge: jupiterSurfaceLarge, surfaceSmall: jupiterSurfaceSmall },
  },
};
