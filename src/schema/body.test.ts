import { describe, expect, it } from 'vitest';
import {
  LAYER_PROPERTY_KEYS,
  measurementSchema,
  parseBody,
  PROPERTY_KEYS,
} from './body';

const pending = {
  value: null,
  unit: 'km',
  uncertainty: null,
  source: null,
  url: null,
  date: null,
  confidence: null,
};

// Cifras inventadas para las pruebas.
const verified = {
  value: 123,
  unit: 'km',
  uncertainty: 4,
  source: 'Fuente de prueba',
  url: 'https://example.org/datos',
  date: '2024-02-29',
  confidence: 'high',
};

const layer = {
  id: 'mantle',
  properties: Object.fromEntries(LAYER_PROPERTY_KEYS.map((key) => [key, pending])),
};

const body = {
  id: 'test',
  properties: Object.fromEntries(PROPERTY_KEYS.map((key) => [key, pending])),
  layers: [layer],
};

const isValid = (data: unknown): boolean => measurementSchema.safeParse(data).success;

describe('measurementSchema', () => {
  it('acepta un valor pendiente', () => {
    expect(isValid(pending)).toBe(true);
  });

  it('acepta un valor verificado, con margen de error o sin él', () => {
    expect(isValid(verified)).toBe(true);
    expect(isValid({ ...verified, uncertainty: null })).toBe(true);
  });

  it('admite marcar como calculado un valor, pero no uno pendiente', () => {
    expect(isValid({ ...verified, calculated: true })).toBe(true);
    expect(isValid({ ...pending, calculated: true })).toBe(false);
  });

  it.each(['source', 'url', 'date', 'confidence'])('rechaza un valor sin %s', (field) => {
    expect(isValid({ ...verified, [field]: null })).toBe(false);
  });

  it.each(['uncertainty', 'source', 'url', 'date', 'confidence'] as const)(
    'rechaza %s si el valor está pendiente',
    (field) => {
      expect(isValid({ ...pending, [field]: verified[field] })).toBe(false);
    },
  );

  it.each([
    ['valor en texto', { value: '123' }],
    ['valor no finito', { value: Infinity }],
    ['margen negativo', { uncertainty: -1 }],
    ['unidad vacía', { unit: ' ' }],
    ['URL no válida', { url: 'example.org' }],
    ['URL que no es web', { url: 'javascript:alert(1)' }],
    ['fecha inexistente', { date: '2023-02-29' }],
    ['fecha en otro formato', { date: '29/02/2024' }],
    ['confianza desconocida', { confidence: 'total' }],
    ['campo desconocido', { note: 'x' }],
  ])('rechaza %s', (_name, change) => {
    expect(isValid({ ...verified, ...change })).toBe(false);
  });

  it.each(Object.keys(pending))('rechaza que falte el campo %s', (field) => {
    const incomplete = Object.fromEntries(Object.entries(pending).filter(([key]) => key !== field));
    expect(isValid(incomplete)).toBe(false);
  });
});

describe('parseBody', () => {
  it('devuelve un astro válido', () => {
    expect(parseBody(body, 'test')).toEqual(body);
  });

  it('indica el astro y el campo incorrecto', () => {
    const wrong = { ...body, properties: { ...body.properties, mass: { ...pending, unit: '' } } };
    expect(() => parseBody(wrong, 'test')).toThrow(/"test"[\s\S]*mass\.unit/);
  });

  it('rechaza propiedades que faltan o desconocidas', () => {
    const { mass: _mass, ...withoutMass } = body.properties;
    expect(() => parseBody({ ...body, properties: withoutMass }, 'test')).toThrow(/mass/);
    const extra = { ...body.properties, color: pending };
    expect(() => parseBody({ ...body, properties: extra }, 'test')).toThrow(/color/);
  });

  it('acepta un astro sin capas', () => {
    expect(parseBody({ ...body, layers: [] }, 'test').layers).toEqual([]);
  });

  it.each([
    ['repetidas', [layer, layer]],
    ['desconocidas', [{ ...layer, id: 'cheese' }]],
    ['sin propiedades', [{ id: 'mantle', properties: {} }]],
    ['con un valor sin fuente', [
      { ...layer, properties: { ...layer.properties, thickness: { ...verified, source: null } } },
    ]],
  ])('rechaza capas %s', (_name, layers) => {
    expect(() => parseBody({ ...body, layers }, 'test')).toThrow(/layers/);
  });
});

describe('corte detallado de una capa', () => {
  const reference = { source: 'NASA', url: 'https://science.nasa.gov/', date: '2026-12-29', confidence: 'high' };
  const limits = { top: verified, bottom: pending };
  const interior = {
    material: 'rock',
    flows: false,
    state: { id: 'solid', ...reference },
    composition: { parts: [{ substance: 'silicates', share: null }], ...reference },
    temperature: limits,
    pressure: limits,
    outerEdge: { kind: 'sharp', width: pending, ...reference },
  };
  const parse = (change: object) =>
    parseBody({ ...body, layers: [{ ...layer, interior: { ...interior, ...change } }] }, 'test');

  it('acepta datos completos o pendientes', () => {
    expect(parse({}).layers[0]?.interior?.material).toBe('rock');
    expect(() => parse({ state: null, composition: null })).not.toThrow();
  });

  it.each([
    ['un material sólido que fluye', { flows: true, state: null }],
    ['un estado sólido que fluye', { flows: true, material: 'gas' }],
    ['un material desconocido', { material: 'lava' }],
    ['un estado sin fuente', { state: { id: 'solid' } }],
    ['un límite nítido con anchura', { outerEdge: { ...interior.outerEdge, width: verified } }],
    ['un porcentaje imposible', { composition: { parts: [{ substance: 'iron', share: [101, 90] }], ...reference } }],
  ])('rechaza %s', (_name, change) => {
    expect(() => parse(change)).toThrow(/interior/);
  });
});

describe('órbita de un satélite', () => {
  const orbit = {
    referencePlane: 'laplace',
    eccentricity: { ...verified, value: 0.1, unit: '1' },
    inclination: { ...verified, value: 157, unit: '°' },
  };

  it('acepta una órbita completa o con datos pendientes', () => {
    expect(parseBody({ ...body, orbit }, 'test').orbit).toEqual(orbit);
    expect(() => parseBody({ ...body, orbit: { ...orbit, inclination: pending } }, 'test')).not.toThrow();
  });

  it.each([
    ['una excentricidad de 1 o más', { eccentricity: { ...orbit.eccentricity, value: 1 } }],
    ['una excentricidad negativa', { eccentricity: { ...orbit.eccentricity, value: -0.1 } }],
    ['una inclinación de más de 180°', { inclination: { ...orbit.inclination, value: 181 } }],
    ['un valor sin fuente', { inclination: { ...orbit.inclination, source: null } }],
    ['un plano de referencia desconocido', { referencePlane: 'otro' }],
  ])('rechaza %s', (_name, change) => {
    expect(() => parseBody({ ...body, orbit: { ...orbit, ...change } }, 'test')).toThrow(/orbit/);
  });
});
