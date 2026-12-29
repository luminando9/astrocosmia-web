import type { BodyId } from '../data';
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
  id: BodyId;
  name: string;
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

/**
 * Posición en km respecto al centro del planeta: X es el origen de las longitudes y Z, el norte del
 * plano de referencia. `ahead` adelanta la luna esos grados en su órbita, para poder dibujarla entera.
 */
export function moonPosition(orbit: MoonOrbit, days: number, ahead = 0): Point {
  const node = (orbit.node + orbit.nodeRate * days) * RADIANS;
  const periapsis = (orbit.periapsis + orbit.periapsisRate * days) * RADIANS;
  const longitude = (orbit.longitude + orbit.longitudeRate * days + ahead) * RADIANS;
  const inclination = orbit.inclination * RADIANS;
  const e = orbit.eccentricity;

  // Ecuación de Kepler. Con órbitas casi circulares, converge en pocos pasos.
  const meanAnomaly = longitude - periapsis;
  let anomaly = meanAnomaly;
  for (let step = 0; step < 8; step++) anomaly = meanAnomaly + e * Math.sin(anomaly);

  const x = orbit.semiMajorAxis * (Math.cos(anomaly) - e);
  const y = orbit.semiMajorAxis * Math.sqrt(1 - e * e) * Math.sin(anomaly);
  const distance = Math.hypot(x, y);
  const fromNode = Math.atan2(y, x) + periapsis - node;
  const along = distance * Math.cos(fromNode);
  const across = distance * Math.sin(fromNode);
  return [
    along * Math.cos(node) - across * Math.cos(inclination) * Math.sin(node),
    along * Math.sin(node) + across * Math.cos(inclination) * Math.cos(node),
    across * Math.sin(inclination),
  ];
}

function radiusInKm({ id, properties: { meanRadius } }: Body): number {
  if (meanRadius.value === null || meanRadius.unit !== 'km') {
    throw new Error(`Para dibujar "${id}" a escala hace falta su radio en km`);
  }
  return meanRadius.value;
}

/** Tamaño y órbita de una luna a la escala de su planeta. `flattening` es el achatamiento del planeta. */
export function toSceneMoon(
  planet: Body,
  flattening: number,
  id: BodyId,
  moon: Body,
  name: string,
  orbit: MoonOrbit,
): SceneMoon {
  // La esfera de la escena tiene el radio ecuatorial, que es algo mayor que el medio.
  const scale = Math.cbrt(1 - flattening) / radiusInKm(planet);
  return { id, name, radius: radiusInKm(moon) * scale, scale, orbit };
}
