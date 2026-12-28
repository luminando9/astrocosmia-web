import { describe, expect, it } from 'vitest';
import { bodies } from './index';

// Datos de partida, consultados el 2026-12-28.
// JPL Horizons, objeto 399: masas (kg), radios (km) y superficies (km²).
const MASS = { mantle: 4.043e24, outerCore: 1.835e24, innerCore: 9.675e22 };
const RADIUS = { earth: 6371.01, outerCore: 3480, innerCore: 1215 };
const AREA = { land: 1.48e8, sea: 3.62e8 };
// Espesor medio de la corteza (km): continentes, USGS (Christensen y Mooney, 1995);
// océanos, NASA Science ("Facts About Earth").
const CRUST_THICKNESS = { land: 41.1, sea: 5 };

const sphere = (radius: number): number => (4 / 3) * Math.PI * radius ** 3;
const crustVolume = AREA.land * CRUST_THICKNESS.land + AREA.sea * CRUST_THICKNESS.sea;

const VOLUME = {
  mantle: sphere(RADIUS.earth) - crustVolume - sphere(RADIUS.outerCore),
  outerCore: sphere(RADIUS.outerCore) - sphere(RADIUS.innerCore),
  innerCore: sphere(RADIUS.innerCore),
};

it.each(['mantle', 'outerCore', 'innerCore'] as const)(
  'la densidad de %s coincide con el cálculo y está marcada como calculada',
  (id) => {
    const density = bodies.earth.layers.find((layer) => layer.id === id)?.properties.meanDensity;
    const kgPerCubicMetre = MASS[id] / (VOLUME[id] * 1e9);
    expect(density?.value).toBe(Math.round(kgPerCubicMetre / 100) * 100);
    expect(density?.calculated).toBe(true);
  },
);

describe('Marte', () => {
  // Los estudios dan intervalos: se usa su punto medio, con la mitad del ancho como margen.
  // Consultados el 2026-12-28 en los resúmenes de los artículos citados en mars.json.
  const CRUST_THICKNESS = [42, 56] as const; // km, Kim et al. (2023)
  const CORE_RADIUS = [1780, 1810] as const; // km, Irving et al. (2023)
  const CORE_DENSITY = [6200, 6300] as const; // kg/m³, Irving et al. (2023)
  const MEAN_RADIUS = 3389.5; // km, JPL

  const middle = ([low, high]: readonly [number, number]): number => (low + high) / 2;
  const properties = (id: string) =>
    bodies.mars.layers.find((layer) => layer.id === id)?.properties;

  it.each([
    ['corteza', properties('crust')?.thickness, CRUST_THICKNESS],
    ['radio del núcleo', properties('core')?.thickness, CORE_RADIUS],
    ['densidad del núcleo', properties('core')?.meanDensity, CORE_DENSITY],
  ])('%s: coincide con el intervalo publicado', (_name, measurement, range) => {
    expect(measurement?.value).toBe(middle(range));
    expect(measurement?.uncertainty).toBe((range[1] - range[0]) / 2);
    expect(measurement?.calculated).toBe(true);
  });

  it('el manto ocupa lo que queda entre la corteza y el núcleo', () => {
    const thickness = MEAN_RADIUS - middle(CRUST_THICKNESS) - middle(CORE_RADIUS);
    expect(properties('mantle')?.thickness.value).toBe(Math.round(thickness / 10) * 10);
    expect(properties('mantle')?.thickness.calculated).toBe(true);
  });
});
