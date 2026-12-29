import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS, moonsOf, type BodyId } from '../data';
import { MATERIALS } from '../schema/body';
import { createInterior } from './interior';
import { layerFragmentShader, MATERIAL_INDEX, MAX_LAYERS } from './layer-shader';
import { PLANET_LOOKS } from './looks';
import { heatOf, layerDepths, thinLayer, toSceneLayers } from './layers';

const SUN = new Vector3(-3, 2, 4);
const create = (id: BodyId) =>
  createInterior(toSceneLayers(bodies[id].layers), SUN, Math.PI / 2);

it('un astro sin datos detallados tendría el corte de colores lisos', () => {
  const plain = toSceneLayers(bodies.moon.layers.map(({ id, properties }) => ({ id, properties })));
  expect(plain.every((layer) => !('detail' in layer))).toBe(true);
  expect(createInterior(plain, SUN, Math.PI / 2)).toBeNull();
});

it('cada material tiene su parte en el shader', () => {
  expect(new Set(Object.values(MATERIAL_INDEX)).size).toBe(MATERIALS.length);
  for (const material of MATERIALS) expect(layerFragmentShader).toContain(` ${material}(`);
});

describe.each(BODY_IDS)('corte detallado de %s', (id) => {
  const layers = toSceneLayers(bodies[id].layers);

  it('cabe en el shader y sabe qué capa hay a cada distancia del centro', () => {
    expect(layers.length).toBeLessThanOrEqual(MAX_LAYERS);
    const interior = create(id);
    layers.forEach(({ outerRadius }, index) => {
      const inner = layers[index + 1]?.outerRadius ?? 0;
      expect(interior?.layerAt((outerRadius + inner) / 2)).toBe(index);
    });
  });

  it('los pasos graduales no se pisan', () => {
    layers.forEach(({ outerRadius, detail }, index) => {
      const next = layers[index + 1];
      const thickness = outerRadius - (next?.outerRadius ?? 0);
      const used = (index > 0 ? (detail?.edgeWidth ?? 0) : 0) / 2 + (next?.detail?.edgeWidth ?? 0) / 2;
      expect(used).toBeLessThan(thickness);
    });
  });

  it('las profundidades van de 0 al radio medio sin huecos', () => {
    const depths = layerDepths(bodies[id]);
    expect(depths[0]?.[0]).toBeCloseTo(0, 6);
    depths.forEach(([, bottom], index) => {
      expect(bottom).toBeCloseTo(depths[index + 1]?.[0] ?? bodies[id].properties.meanRadius.value ?? NaN, 6);
    });
  });
});

it('el brillo crece con la temperatura y no se sale de la escala', () => {
  const heat = [10, 288, 5700, 9.43e6, 1.57e7, 1e9].map(heatOf);
  expect(heat).toEqual([...heat].sort((a, b) => a - b));
  expect(heat[0]).toBe(0);
  expect(heat.at(-1)).toBe(1);
});

it('si falta una temperatura, el brillo queda entre las conocidas más cercanas', () => {
  for (const id of BODY_IDS) {
    const heats = toSceneLayers(bodies[id].layers).flatMap(({ detail }) => detail?.heat ?? []);
    expect(heats).toEqual([...heats].sort((a, b) => a - b));
  }
  const [, mantle, core] = toSceneLayers(bodies.venus.layers);
  expect(mantle?.detail?.heat[1]).toBeGreaterThan(heatOf(1700));
  expect(core?.detail?.heat[0]).toBeLessThan(heatOf(4500));
});

describe('vista ampliada', () => {
  it('solo hace falta en la corteza de los planetas rocosos', () => {
    for (const id of ['mercury', 'venus', 'earth', 'mars'] as const) {
      expect(thinLayer(toSceneLayers(bodies[id].layers))).toBe(0);
    }
    expect(create('uranus')?.lens).toBeNull();
    expect(thinLayer(toSceneLayers(bodies.sun.layers))).toBeNull();
    expect(create('jupiter')?.lens).toBeNull();
  });

  it('enseña el exterior, la corteza y el manto, de arriba abajo', () => {
    const lens = create('earth')?.lens;
    expect([0.02, 0.3, 0.9].map((height) => lens?.layerAt(height))).toEqual([null, 0, 1]);
  });

  it('señala un punto de la corteza en la pared derecha', () => {
    const target = create('earth')?.lens?.target;
    expect(target?.x).toBeCloseTo(0, 10);
    expect(target?.z).toBeGreaterThan(0);
    const crust = toSceneLayers(bodies.earth.layers)[1]?.outerRadius ?? NaN;
    expect(target?.length()).toBeGreaterThan(crust);
    expect(target?.length()).toBeLessThan(1);
  });
});

it('todos los satélites, y solo ellos, usan los materiales y mapas mejorados, cada uno con su dibujo', () => {
  const refined = BODY_IDS.filter((id) => PLANET_LOOKS[id].refined);
  expect([...refined].sort()).toEqual(BODY_IDS.flatMap(moonsOf).sort());
  expect(new Set(refined.map((id) => PLANET_LOOKS[id].refined?.seed)).size).toBe(refined.length);
});
