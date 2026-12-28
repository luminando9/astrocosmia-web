import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS } from '../data';
import { LAYER_IDS } from '../schema/body';
import { toSceneLayers } from './layers';

describe.each(BODY_IDS)('capas de %s', (bodyId) => {
  const body = bodies[bodyId];
  const layers = toSceneLayers(body.layers);
  const thicknesses = body.layers.map(({ properties }) => properties.thickness.value ?? NaN);
  const total = thicknesses.reduce((sum, value) => sum + value, 0);

  it('la ficha las ordena de fuera hacia dentro', () => {
    const ids = body.layers.map(({ id }) => id);
    expect(ids).toEqual(LAYER_IDS.filter((id) => ids.includes(id)));
  });

  it('se dibujan con la misma proporción que su espesor', () => {
    const drawn = layers.map(
      ({ outerRadius }, index) => outerRadius - (layers[index + 1]?.outerRadius ?? 0),
    );
    expect(layers[0]?.outerRadius).toBe(1);
    drawn.forEach((thickness, index) => {
      expect(thickness).toBeCloseTo((thicknesses[index] ?? NaN) / total, 10);
    });
  });

  it('sus espesores suman el radio medio, con menos de un 2 % de diferencia', () => {
    const radius = body.properties.meanRadius.value ?? NaN;
    expect(Math.abs(total / radius - 1)).toBeLessThan(0.02);
  });
});

it('no dibuja una capa cuyo espesor está pendiente', () => {
  const pending = bodies.earth.layers.map((layer) => ({
    ...layer,
    properties: {
      ...layer.properties,
      thickness: { ...layer.properties.thickness, value: null },
    },
  }));
  expect(() => toSceneLayers(pending)).toThrow(/crust/);
});
