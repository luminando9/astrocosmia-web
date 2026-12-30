import { unproject } from './globe';
import type { Place } from './places/place';
import type { SurfacePoint } from './places/sky-position';

// Este archivo no depende de Three.js. En la escena, +X es el este y +Z el sur, en metros. `terrain.centre` no es el
// origen de la escena: es el centro de la zona transitable (en casi todos los lugares coinciden).

const DEGREE = Math.PI / 180;
/** Elipsoide GRS80 y escala de la proyección UTM, con los que se midió el lugar de la Tierra. */
const [EARTH_AXIS, EARTH_FLATTENING, UTM_SCALE] = [6378137, 1 / 298.257222101, 0.9996];

type Ground = Pick<Place, 'radius' | 'terrain' | 'location'>;
export interface Spot {
  x: number;
  y: number;
  z: number;
}

const turn = (degrees: number): number => ((degrees % 360) + 360) % 360;
const direction = (latitude: number, longitude: number): [number, number, number] => {
  const [a, b] = [latitude * DEGREE, longitude * DEGREE];
  return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)];
};

/** Metros que mide un grado hacia el norte y hacia el este en el centro de la zona. */
export function metresPerDegree({ radius, terrain, location }: Ground): { north: number; east: number } {
  const latitude = terrain.centre.latitude * DEGREE;
  const across = radius * DEGREE;
  switch (location.shape) {
    case 'cylindrical':
      // El mapa estira el este-oeste: un grado mide lo mismo a cualquier latitud.
      return { north: across, east: across };
    case 'ellipsoid': {
      const e2 = EARTH_FLATTENING * (2 - EARTH_FLATTENING);
      const w = 1 - e2 * Math.sin(latitude) ** 2;
      return {
        north: ((EARTH_AXIS * (1 - e2)) / w ** 1.5) * UTM_SCALE * DEGREE,
        east: (EARTH_AXIS / Math.sqrt(w)) * Math.cos(latitude) * UTM_SCALE * DEGREE,
      };
    }
    default:
      return { north: across, east: across * Math.cos(latitude) };
  }
}

/** Latitud, y longitud este de 0 a 360, de un punto de la escena. */
export function locate(place: Ground, { x, y, z }: Spot): SurfacePoint {
  const { centre, walkable, up } = place.terrain;
  const { siteRadius } = place.location;
  if (place.location.shape === "globe") return unproject(x / place.radius, -z / place.radius, centre) ?? centre;
  if (up && siteRadius) {
    // Fobos y Deimos: el suelo se midió desde un plano inclinado, con su propia vertical (scripts/shape-model.mjs).
    const [origin, east, above, south] = [
      direction(centre.latitude, centre.longitude), direction(0, up.longitude + 90),
      direction(up.latitude, up.longitude), direction(up.latitude - 90, up.longitude),
    ];
    const at = (i: 0 | 1 | 2): number => origin[i] * siteRadius + x * east[i] + y * above[i] + z * south[i];
    const [a, b, c] = [at(0), at(1), at(2)];
    return { latitude: Math.asin(c / Math.hypot(a, b, c)) / DEGREE, longitude: turn(Math.atan2(b, a) / DEGREE) };
  }
  const { north, east } = metresPerDegree(place);
  return {
    latitude: centre.latitude - (z - (walkable.minZ + walkable.maxZ) / 2) / north,
    longitude: turn(centre.longitude + (x - (walkable.minX + walkable.maxX) / 2) / east),
  };
}

/** Decimales de las coordenadas: el último cambia más o menos lo mismo que el margen de la posición. */
export const decimalsOf = (place: Ground): number =>
  Math.min(5, Math.max(0, Math.round(Math.log10(metresPerDegree(place).north / place.location.margin.metres))));

/** La posición no se conoce mejor que el tamaño de la zona, o el lugar es recreado. */
export const isRough = ({ fidelity, terrain: { walkable }, location }: Pick<Place, 'fidelity' | 'terrain' | 'location'>): boolean =>
  fidelity === 'recreated' || location.margin.metres > walkable.maxX - walkable.minX;

/** Rumbo en grados desde el norte hacia el este, de 0 a 360. `yaw` es 0 al norte y aumenta hacia el oeste. */
export const headingOf = (yaw: number): number => turn(-yaw / DEGREE);
/** Rumbo que lleva de un punto a otro de la escena. */
export const bearingTo = (from: { x: number; z: number }, to: { x: number; z: number }): number =>
  turn(Math.atan2(to.x - from.x, from.z - to.z) / DEGREE);
/** De los ocho puntos de la brújula, el más cercano: 0 es el norte, 1 el nordeste... */
export const pointOf = (heading: number): number => Math.round(turn(heading) / 45) % 8;
/** Grados enteros, de 0 a 359. */
export const wholeDegrees = (heading: number): number => Math.round(turn(heading)) % 360;

export interface WrittenAngle {
  value: number;
  side: 'north' | 'south' | 'east' | 'west' | null;
}
/** Redondea una latitud. En el ecuador no hay hemisferio. */
export function writtenLatitude(latitude: number, decimals: number): WrittenAngle {
  const value = Number(Math.abs(latitude).toFixed(decimals));
  return { value, side: value === 0 ? null : latitude > 0 ? 'north' : 'south' };
}
/**
 * Redondea una longitud: `east360` la cuenta de 0 a 360 hacia el este, como la UAI; `sides`, de 0 a 180 hacia cada
 * lado, como en la Tierra. 359,9996 con tres decimales es 0, no 360.
 */
export function writtenLongitude(longitude: number, decimals: number, style: 'east360' | 'sides'): WrittenAngle {
  const east = Number(turn(longitude).toFixed(decimals)) % 360;
  if (style === 'east360') return { value: east, side: 'east' };
  const value = Number(Math.min(east, 360 - east).toFixed(decimals));
  return { value, side: value === 0 || value === 180 ? null : east < 180 ? 'east' : 'west' };
}

/** Para pegar en otro programa: grados con punto decimal, sur y oeste negativos en la Tierra. */
export function plainCoordinates({ latitude, longitude }: SurfacePoint, decimals: number, style: 'east360' | 'sides'): string {
  const [a, b] = [writtenLatitude(latitude, decimals), writtenLongitude(longitude, decimals, style)];
  const write = ({ value, side }: WrittenAngle): string => `${side === 'south' || side === 'west' ? '-' : ''}${value.toFixed(decimals)}`;
  return `${write(a)}, ${write(b)}`;
}
