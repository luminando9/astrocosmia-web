import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS, MOON_ORBITS, moonsOf, satelliteData } from '../data';
import { PLANET_LOOKS } from './looks';
import { toSceneMoon, type SceneMoon } from './orbits';
import { blendScales, scaledDistance, scaledRadius } from './scales';

const WITH_MOONS = BODY_IDS.filter((id) => moonsOf(id).length > 0);

describe.each(WITH_MOONS)('escalas de %s', (planet) => {
  const { rings, flattening = 0 } = PLANET_LOOKS[planet];
  const edge = rings?.outerRadius ?? 1;
  const moons = moonsOf(planet)
    .map((id) =>
      toSceneMoon(bodies[planet].properties.meanRadius.value, flattening, satelliteData(id), MOON_ORBITS[id], {
        id,
        name: id,
        url: null,
      }),
    )
    .filter((moon): moon is SceneMoon => moon !== null)
    .map(({ orbit, scale, radius }) => ({ distance: orbit.semiMajorAxis * scale, radius }));

  it('dibuja todos sus satélites', () => {
    expect(moons).toHaveLength(moonsOf(planet).length);
  });

  it('la real no cambia nada', () => {
    for (const { distance, radius } of moons) {
      expect(scaledDistance(distance, edge, 'real')).toBe(distance);
      expect(scaledRadius(radius, 'real')).toBe(radius);
    }
  });

  it('la visual conserva el orden de distancia y de tamaño', () => {
    const order = (values: number[]) => values.map((_, i) => i).sort((a, b) => (values[a] ?? 0) - (values[b] ?? 0));
    expect(order(moons.map(({ distance }) => scaledDistance(distance, edge, 'visual')))).toEqual(
      order(moons.map(({ distance }) => distance)),
    );
    expect(order(moons.map(({ radius }) => scaledRadius(radius, 'visual')))).toEqual(
      order(moons.map(({ radius }) => radius)),
    );
  });

  it('en la visual, los satélites ni se tocan entre sí ni tocan el planeta o sus anillos', () => {
    let inner = edge;
    for (const { distance, radius } of moons) {
      const centre = scaledDistance(distance, edge, 'visual');
      const size = scaledRadius(radius, 'visual');
      expect(centre - size).toBeGreaterThan(inner);
      expect(size).toBeGreaterThan(0.05);
      expect(size).toBeLessThan(1);
      inner = centre + size;
    }
  });
});

it('el paso entre escalas empieza en la visual, acaba en la real y no retrocede', () => {
  expect(blendScales(4, 60, 0)).toBe(4);
  expect(blendScales(4, 60, 1)).toBe(60);
  const steps = [0, 0.25, 0.5, 0.75, 1].map((blend) => blendScales(4, 60, blend));
  expect(steps).toEqual([...steps].sort((a, b) => a - b));
});
