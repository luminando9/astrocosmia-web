const RADIAN = Math.PI / 180;

/** Un punto de la superficie de un astro, en grados. */
export interface SurfacePoint {
  latitude: number;
  longitude: number;
}

/**
 * Dónde se ve en el cielo, desde `from`, un cuerpo muy lejano que está justo encima de `below`: azimut desde
 * el norte hacia el este y altura, en grados. En una esfera.
 */
export function skyPosition(from: SurfacePoint, below: SurfacePoint): { azimuth: number; height: number } {
  const [lat, lat2] = [from.latitude * RADIAN, below.latitude * RADIAN];
  const turn = (below.longitude - from.longitude) * RADIAN;
  const [east, north, up] = [
    Math.cos(lat2) * Math.sin(turn),
    Math.cos(lat) * Math.sin(lat2) - Math.sin(lat) * Math.cos(lat2) * Math.cos(turn),
    Math.sin(lat) * Math.sin(lat2) + Math.cos(lat) * Math.cos(lat2) * Math.cos(turn),
  ];
  return { azimuth: (Math.atan2(east, north) / RADIAN + 360) % 360, height: Math.asin(up) / RADIAN };
}

/** Grados que ocupa en el cielo una esfera de ese radio a esa distancia de su centro. */
export const apparentSize = (radius: number, distance: number): number => (2 * Math.asin(radius / distance)) / RADIAN;

