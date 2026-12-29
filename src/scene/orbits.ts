import type { MoonId } from '../data';
import type { Body } from '../schema/body';

// Este archivo no depende de Three.js: también lo usan la página al compilar y scripts/fit-orbits.mjs.

/**
 * Elipse que gira despacio, ajustada a las posiciones de JPL Horizons. Ángulos en grados y tiempos en días.
 * Las longitudes se miden desde la línea donde se cortan el ecuador del planeta y el plano de su órbita.
 */
export interface MoonOrbit {
  /** Plano de referencia: el ecuador del planeta o el plano de su órbita alrededor del Sol. */
  plane: 'equator' | 'planetOrbit';
  /** Semieje mayor, en km. */
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  /** Longitud media en `ORBITS_EPOCH` y lo que avanza al día. */
  longitude: number;
  longitudeRate: number;
  /** Longitud del punto más cercano al planeta. */
  periapsis: number;
  periapsisRate: number;
  /** Longitud del nodo ascendente. */
  node: number;
  nodeRate: number;
}

export interface SceneMoon {
  id: MoonId;
  name: string;
  /** Dirección de su ficha. */
  url: string;
  /** En radios ecuatoriales del planeta. */
  radius: number;
  /** Radios ecuatoriales del planeta que mide un kilómetro. */
  scale: number;
  orbit: MoonOrbit;
}

export type Point = readonly [x: number, y: number, z: number];

/** 1 de enero de 2026, 0 h. */
export const ORBITS_EPOCH = Date.UTC(2026, 0, 1);
const MS_PER_DAY = 86_400_000;
const RADIANS = Math.PI / 180;

export const daysSinceEpoch = (time: number): number => (time - ORBITS_EPOCH) / MS_PER_DAY;

/** Forma y orientación de la elipse en un momento, y dónde está el satélite. Ángulos en radianes. */
export interface OrbitState {
  eccentricity: number;
  inclination: number;
  node: number;
  periapsisFromNode: number;
  /** Ángulo del satélite en la elipse, visto desde su centro, a partir del periapsis. */
  anomaly: number;
}

export function orbitState(orbit: MoonOrbit, days: number): OrbitState {
  const node = (orbit.node + orbit.nodeRate * days) * RADIANS;
  const periapsis = (orbit.periapsis + orbit.periapsisRate * days) * RADIANS;
  const longitude = (orbit.longitude + orbit.longitudeRate * days) * RADIANS;
  const e = orbit.eccentricity;

  // Ecuación de Kepler. Con órbitas casi circulares, converge en pocos pasos.
  const meanAnomaly = longitude - periapsis;
  let anomaly = meanAnomaly;
  for (let step = 0; step < 8; step++) anomaly = meanAnomaly + e * Math.sin(anomaly);
  return {
    eccentricity: e,
    inclination: orbit.inclination * RADIANS,
    node,
    periapsisFromNode: periapsis - node,
    // Sin las vueltas completas, para que no pierda precisión en la tarjeta gráfica.
    anomaly: anomaly % (2 * Math.PI),
  };
}

/**
 * Posición en km respecto al centro del planeta: X es el origen de las longitudes y Z, el norte del
 * plano de referencia.
 */
export function moonPosition(orbit: MoonOrbit, days: number): Point {
  const { eccentricity: e, inclination, node, periapsisFromNode, anomaly } = orbitState(orbit, days);
  const x = orbit.semiMajorAxis * (Math.cos(anomaly) - e);
  const y = orbit.semiMajorAxis * Math.sqrt(1 - e * e) * Math.sin(anomaly);
  const distance = Math.hypot(x, y);
  const fromNode = Math.atan2(y, x) + periapsisFromNode;
  const along = distance * Math.cos(fromNode);
  const across = distance * Math.sin(fromNode);
  return [
    along * Math.cos(node) - across * Math.cos(inclination) * Math.sin(node),
    along * Math.sin(node) + across * Math.cos(inclination) * Math.cos(node),
    across * Math.sin(inclination),
  ];
}

/** Días que tarda el satélite en dar una vuelta respecto a las estrellas. */
export function siderealPeriod({ inclination, longitudeRate, nodeRate }: MoonOrbit): number {
  // En una órbita retrógrada, el satélite avanza al revés que las longitudes del plano de referencia.
  return 360 / (longitudeRate - (inclination > 90 ? 2 * nodeRate : 0));
}

/** Segundos que tarda en dar una vuelta el satélite más rápido de cada planeta. */
const FASTEST_ORBIT_SECONDS = 20;

/** Días que pasan por segundo: los mismos para todos, así que sus velocidades siguen siendo proporcionales. */
export function daysPerSecond(orbits: readonly MoonOrbit[]): number {
  return Math.min(...orbits.map(siderealPeriod)) / FASTEST_ORBIT_SECONDS;
}

/** Tamaño y órbita de un satélite a la escala de su planeta, o null si le falta algún dato verificado. */
export function toSceneMoon(
  planetRadius: number | null,
  flattening: number,
  { properties, orbit: elements }: Pick<Body, 'properties' | 'orbit'>,
  orbit: MoonOrbit,
  { id, name, url }: Pick<SceneMoon, 'id' | 'name' | 'url'>,
): SceneMoon | null {
  const { meanRadius, orbitalDistance, orbitalPeriod } = properties;
  if (!elements) return null;
  const required = [meanRadius, orbitalDistance, orbitalPeriod, elements.eccentricity, elements.inclination];
  if (planetRadius === null || meanRadius.value === null) return null;
  if (required.some(({ value }) => value === null)) return null;
  // La esfera de la escena tiene el radio ecuatorial, que es algo mayor que el medio.
  const scale = Math.cbrt(1 - flattening) / planetRadius;
  return { id, name, url, radius: meanRadius.value * scale, scale, orbit };
}
