import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies, MOON_ORBITS, type BodyId, type MoonId } from '../data';
import { PLANET_LOOKS } from './looks';
import { isBehindPlanet, toSceneAxes } from './moons';
import { daysSinceEpoch, moonPosition, toSceneMoon } from './orbits';
import { tiltAxis, UP } from './orientation';

const radians = (degrees: number): number => (degrees * Math.PI) / 180;
const fromAngles = (longitude: number, latitude: number): Vector3 =>
  new Vector3(
    Math.cos(radians(latitude)) * Math.cos(radians(longitude)),
    Math.cos(radians(latitude)) * Math.sin(radians(longitude)),
    Math.sin(radians(latitude)),
  );

// Polo norte (ascensión recta y declinación): NAIF, pck00011. Inclinación y nodo de la órbita: JPL, approx_pos.
const PLANETS = {
  earth: { pole: [0, 90], orbit: [0, 0] },
  jupiter: { pole: [268.057, 64.495], orbit: [1.304, 100.474] },
  saturn: { pole: [40.58, 83.536], orbit: [2.486, 113.662] },
  neptune: { pole: [299.5, 42.96], orbit: [1.77, 131.784] },
  pluto: { pole: [132.993, -6.163], orbit: [17.142, 110.303] },
} as const;

// Posiciones de JPL Horizons (ICRF, km, desde el centro del planeta) el 29 de diciembre de 2026 a las 0 h.
const HORIZONS = [
  ['moon', 'earth', -360682, 96036, 26869],
  ['io', 'jupiter', -410682, -87772, -48443],
  ['callisto', 'jupiter', 1724227, -667042, -288744],
  ['mimas', 'saturn', -186146, -9970, 17917],
  ['titan', 'saturn', -784361, -948191, 133082],
  ['iapetus', 'saturn', 2355759, -2429209, -918940],
  ['triton', 'neptune', 174573, -21383, -308139],
  ['charon', 'pluto', 4528, 6883, 17777],
] as const satisfies readonly (readonly [MoonId, keyof typeof PLANETS, number, number, number])[];

/** Dirección de la luna en la escena, con el eje del planeta inclinado como se dibuja. */
function inScene(moon: MoonId, planet: BodyId, time: number) {
  const orbit = MOON_ORBITS[moon];
  const tilt = tiltAxis(
    bodies[planet].properties.axialTilt.value ?? NaN,
    PLANET_LOOKS[planet].northIsSpinPole,
  );
  const position = toSceneAxes(moonPosition(orbit, daysSinceEpoch(time)));
  if (orbit.plane === 'equator') position.applyQuaternion(tilt);
  return { position, north: UP.clone().applyQuaternion(tilt) };
}

describe.each(HORIZONS)('posición de %s', (moon, planet, x, y, z) => {
  it('coincide con la de JPL Horizons respecto al eje y a la órbita del planeta', () => {
    const expected = new Vector3(x, y, z);
    const [ra, dec] = PLANETS[planet].pole;
    const [inclination, node] = PLANETS[planet].orbit;
    const pole = fromAngles(ra, dec);
    const orbitNorth = fromAngles(node - 90, 90 - inclination).applyAxisAngle(
      new Vector3(1, 0, 0),
      radians(23.4393),
    );
    const { position, north } = inScene(moon, planet, Date.UTC(2026, 11, 29));

    expect(Math.abs(position.length() / expected.length() - 1)).toBeLessThan(0.02);
    position.normalize();
    expected.normalize();
    // Estos tres productos fijan la dirección por completo, también el sentido de giro.
    const side = new Vector3().crossVectors(UP, north).normalize();
    const expectedSide = new Vector3().crossVectors(orbitNorth, pole).normalize();
    const tolerance = Math.sin(radians(moon === 'mimas' ? 10 : 3));
    expect(Math.abs(position.dot(north) - expected.dot(pole))).toBeLessThan(tolerance);
    expect(Math.abs(position.dot(UP) - expected.dot(orbitNorth))).toBeLessThan(tolerance);
    expect(Math.abs(position.dot(side) - expected.dot(expectedSide))).toBeLessThan(tolerance);
  });
});

it('la distancia media coincide con la de la ficha', () => {
  for (const [id, orbit] of Object.entries(MOON_ORBITS)) {
    const distance = bodies[id as MoonId].properties.orbitalDistance.value ?? NaN;
    expect(Math.abs(orbit.semiMajorAxis / distance - 1), id).toBeLessThan(0.01);
  }
});

it('la escala parte del radio ecuatorial del planeta', () => {
  const { flattening = 0 } = PLANET_LOOKS.saturn;
  const { scale } = toSceneMoon(bodies.saturn, flattening, 'titan', bodies.titan, '', MOON_ORBITS.titan);
  expect(1 / scale).toBeCloseTo(60268, -2); // NASA NSSDCA – Saturn Fact Sheet
});

it('el planeta solo tapa lo que está detrás de su disco', () => {
  const viewer = new Vector3(0, 0, 100);
  expect(isBehindPlanet(new Vector3(0, 0.5, -20), viewer)).toBe(true);
  expect(isBehindPlanet(new Vector3(0, 0.5, 20), viewer)).toBe(false);
  expect(isBehindPlanet(new Vector3(0, 5, -20), viewer)).toBe(false);
});
