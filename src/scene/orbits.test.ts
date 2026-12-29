import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS, MOON_ORBITS, moonsOf, satelliteData, type BodyId, type MoonId } from '../data';
import { PLANET_LOOKS } from './looks';
import { distanceToSegment, isBehindPlanet, orbitOrientation, toSceneAxes } from './moons';
import { daysPerSecond, daysSinceEpoch, moonPosition, orbitState, siderealPeriod, toSceneMoon } from './orbits';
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
  mars: { pole: [317.27, 52.88], orbit: [1.85, 49.56] },
  jupiter: { pole: [268.057, 64.495], orbit: [1.304, 100.474] },
  saturn: { pole: [40.58, 83.536], orbit: [2.486, 113.662] },
  uranus: { pole: [257.311, -15.175], orbit: [0.773, 74.017] },
  neptune: { pole: [299.5, 42.96], orbit: [1.77, 131.784] },
  pluto: { pole: [132.993, -6.163], orbit: [17.142, 110.303] },
} as const;

// Posiciones de JPL Horizons (ICRF, km, desde el centro del planeta) el 29 de diciembre de 2026 a las 0 h.
const HORIZONS = [
  ['moon', 'earth', -360682, 96036, 26869],
  ['phobos', 'mars', 3174, -7148, -5234],
  ['deimos', 'mars', 18245, -7321, -12807],
  ['io', 'jupiter', -410682, -87772, -48443],
  ['callisto', 'jupiter', 1724227, -667042, -288744],
  ['mimas', 'saturn', -186146, -9970, 17917],
  ['titan', 'saturn', -784361, -948191, 133082],
  ['iapetus', 'saturn', 2355759, -2429209, -918940],
  ['miranda', 'uranus', 120935, -26680, -39376],
  ['titania', 'uranus', -206228, -59082, 380576],
  ['oberon', 'uranus', -96273, -132389, 560718],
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

describe.each(Object.keys(MOON_ORBITS) as MoonId[])('órbita de %s', (id) => {
  const orbit = MOON_ORBITS[id];
  const { properties } = satelliteData(id);

  it('tiene la distancia y el periodo de sus datos', () => {
    expect(Math.abs(orbit.semiMajorAxis / (properties.orbitalDistance.value ?? NaN) - 1)).toBeLessThan(0.01);
    expect(Math.abs(siderealPeriod(orbit) / (properties.orbitalPeriod.value ?? NaN) - 1)).toBeLessThan(1e-4);
  });

  it('la elipse que se dibuja pasa por el satélite', () => {
    for (const days of [0, 3.7, 500]) {
      const state = orbitState(orbit, days);
      const e = state.eccentricity;
      const drawn = new Vector3(Math.cos(state.anomaly) - e, Math.sqrt(1 - e * e) * Math.sin(state.anomaly), 0)
        .multiplyScalar(orbit.semiMajorAxis)
        .applyQuaternion(orbitOrientation(state));
      const distance = drawn.distanceTo(toSceneAxes(moonPosition(orbit, days)));
      expect(distance / orbit.semiMajorAxis).toBeLessThan(1e-9);
    }
  });
});

it('solo Tritón gira al revés que su planeta', () => {
  const retrograde = BODY_IDS.flatMap((planet) => {
    // El norte de los mapas de Urano es el polo opuesto al de giro.
    const flipped = planet === 'uranus';
    return moonsOf(planet).filter((id) => MOON_ORBITS[id].inclination > 90 !== flipped);
  });
  expect(retrograde).toEqual(['triton']);
});

it('las velocidades de los satélites de un planeta son proporcionales a las reales', () => {
  const orbits = moonsOf('jupiter').map((id) => MOON_ORBITS[id]);
  const speed = daysPerSecond(orbits);
  const seconds = orbits.map((orbit) => siderealPeriod(orbit) / speed);
  expect(seconds[0]).toBeCloseTo(20, 6);
  expect((seconds[3] ?? 0) / (seconds[0] ?? 1)).toBeCloseTo(16.689 / 1.7691, 2); // Calisto e Ío, NSSDCA
});

describe('toSceneMoon', () => {
  const names = { id: 'titan', name: 'Titán', url: null } as const;
  const { flattening = 0 } = PLANET_LOOKS.saturn;
  const titan = satelliteData('titan');

  it('parte del radio ecuatorial del planeta', () => {
    const moon = toSceneMoon(bodies.saturn.properties.meanRadius.value, flattening, titan, MOON_ORBITS.titan, names);
    expect(1 / (moon?.scale ?? 0)).toBeCloseTo(60268, -2); // NASA NSSDCA – Saturn Fact Sheet
  });

  it('no dibuja un satélite con datos pendientes', () => {
    const pending = { ...titan.properties.meanRadius, value: null };
    const incomplete = { ...titan, properties: { ...titan.properties, meanRadius: pending } };
    expect(toSceneMoon(58232, flattening, incomplete, MOON_ORBITS.titan, names)).toBeNull();
    const noShape = { ...titan, orbit: { ...titan.orbit, eccentricity: pending } };
    expect(toSceneMoon(58232, flattening, noShape, MOON_ORBITS.titan, names)).toBeNull();
  });
});

it('mide la distancia del puntero a un tramo de órbita', () => {
  const [from, to] = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
  expect(distanceToSegment(5, 3, from, to)).toBe(3);
  expect(distanceToSegment(13, 4, from, to)).toBe(5);
  expect(distanceToSegment(3, 4, from, from)).toBe(5);
});

it('el planeta solo tapa lo que está detrás de su disco', () => {
  const viewer = new Vector3(0, 0, 100);
  expect(isBehindPlanet(new Vector3(0, 0.5, -20), viewer)).toBe(true);
  expect(isBehindPlanet(new Vector3(0, 0.5, 20), viewer)).toBe(false);
  expect(isBehindPlanet(new Vector3(0, 5, -20), viewer)).toBe(false);
});
