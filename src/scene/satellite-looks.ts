import arielSurface from '../assets/ariel/surface-1024.webp?url';
import deimosSurface from '../assets/deimos/surface-1024.webp?url';
import mirandaSurface from '../assets/miranda/surface-1024.webp?url';
import oberonSurface from '../assets/oberon/surface-1024.webp?url';
import phobosSurface from '../assets/phobos/surface-1024.webp?url';
import titaniaSurface from '../assets/titania/surface-1024.webp?url';
import umbrielSurface from '../assets/umbriel/surface-1024.webp?url';
import type { MoonId, SatelliteId } from '../data';
import { PLANET_LOOKS } from './looks';

export interface SatelliteLook {
  /** Color liso mientras se carga la imagen. */
  baseColor: number;
  surface: string;
}

/** Aspecto de los satélites sin ficha. */
const SATELLITE_LOOKS: Record<SatelliteId, SatelliteLook> = {
  phobos: { baseColor: 0x7d7067, surface: phobosSurface },
  deimos: { baseColor: 0x8c7d70, surface: deimosSurface },
  miranda: { baseColor: 0x929292, surface: mirandaSurface },
  ariel: { baseColor: 0x9c9992, surface: arielSurface },
  umbriel: { baseColor: 0x626263, surface: umbrielSurface },
  titania: { baseColor: 0xa59b91, surface: titaniaSurface },
  oberon: { baseColor: 0x8b8078, surface: oberonSurface },
};

export function satelliteLook(id: MoonId): SatelliteLook {
  if (id in SATELLITE_LOOKS) return SATELLITE_LOOKS[id as SatelliteId];
  const { baseColor, images } = PLANET_LOOKS[id as Exclude<MoonId, SatelliteId>];
  return { baseColor, surface: images.surfaceSmall };
}
