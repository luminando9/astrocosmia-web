import { describe, expect, it } from 'vitest';
import { LOCALES, translations } from '../i18n';
import { bodies, BODY_IDS } from './index';

const DETAILED = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
const interiors = (id: (typeof DETAILED)[number]) =>
  bodies[id].layers.map(({ id: layerId, interior }) => {
    if (!interior) throw new Error(`Falta el corte detallado de ${layerId}`);
    return { layerId, ...interior };
  });

it('solo el Sol y los planetas tienen el corte detallado', () => {
  const detailed = BODY_IDS.filter((id) => bodies[id].layers.some(({ interior }) => interior));
  expect([...detailed].sort()).toEqual([...DETAILED].sort());
});

describe.each(DETAILED)('interior de %s', (id) => {
  const pascals = ({ value, unit }: { value: number | null; unit: string }): number =>
    (value ?? NaN) * (unit === 'GPa' ? 1e9 : 1);

  it('la presión aumenta hacia dentro y coincide a los dos lados de cada límite', () => {
    const layers = interiors(id);
    const known = layers
      .flatMap(({ pressure }) => [pressure.top, pressure.bottom])
      .filter(({ value }) => value !== null)
      .map(pascals);
    expect(known).toEqual([...known].sort((a, b) => a - b));
    layers.forEach(({ pressure }, index) => {
      if (pressure.top.value !== null) expect(pascals(pressure.bottom)).not.toBe(pascals(pressure.top));
      const next = layers[index + 1];
      if (next) expect(next.pressure.top).toEqual(pressure.bottom);
    });
  });

  it('la temperatura no baja hacia dentro', () => {
    const known = interiors(id)
      .flatMap(({ temperature }) => [temperature.top, temperature.bottom])
      .flatMap(({ value, unit }) => (value === null ? [] : [{ value, unit }]));
    expect(known.every(({ unit }) => unit === 'K')).toBe(true);
    const values = known.map(({ value }) => value);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it('los porcentajes de cada capa suman 100, salvo por el redondeo', () => {
    for (const { composition } of interiors(id)) {
      const shares = composition?.parts.flatMap(({ share }) => (share ? [share] : [])) ?? [];
      if (shares.length === 0) continue;
      for (const end of [0, 1] as const) {
        const total = shares.reduce((sum, share) => sum + share[end], 0);
        expect(Math.abs(total - 100)).toBeLessThan(1);
      }
    }
  });

  it.each(LOCALES)('las aclaraciones en %s son las mismas que en español', (locale) => {
    const notes = (language: typeof locale) =>
      Object.keys(translations[language].bodies[id].interiorNotes ?? {}).sort();
    expect(notes(locale)).toEqual(notes('es'));
  });
});

it('en la Tierra solo fluye el núcleo externo, y sus límites son nítidos', () => {
  const layers = interiors('earth');
  expect(layers.filter(({ flows }) => flows).map(({ layerId }) => layerId)).toEqual(['outerCore']);
  expect(layers.map(({ material }) => material)).toEqual(['rock', 'rock', 'liquidMetal', 'solidMetal']);
  expect(layers.every(({ outerEdge }) => outerEdge.kind === 'sharp')).toBe(true);
});

it('en Júpiter todos los límites son graduales y la transición al núcleo no se mueve', () => {
  const layers = interiors('jupiter');
  expect(layers.every(({ outerEdge }) => outerEdge.kind === 'gradual')).toBe(true);
  expect(layers.filter(({ flows }) => !flows).map(({ layerId }) => layerId)).toEqual(['coreTransition']);
});

it.each([
  ['mercury', ['core']],
  ['venus', []],
  ['mars', []],
  ['saturn', ['envelope']],
  ['uranus', ['envelope', 'waterLayer']],
  ['neptune', ['envelope', 'waterLayer']],
] as const)('en %s solo se mueven las capas con convección', (id, expected) => {
  const flowing = interiors(id).filter(({ flows }) => flows);
  expect(flowing.map(({ layerId }) => layerId)).toEqual(expected);
});

it('los mantos son de roca sólida y el estado del núcleo de Venus queda pendiente', () => {
  for (const id of ['mercury', 'venus', 'earth', 'mars'] as const) {
    const mantle = interiors(id).find(({ layerId }) => layerId === 'mantle');
    expect(mantle?.material).toBe('rock');
    expect(mantle?.state?.id).toMatch(/solid$/i);
  }
  expect(interiors('venus').at(-1)?.state).toBeNull();
});

it('las capas de agua de Urano y Neptuno no se dibujan como hielo', () => {
  for (const id of ['uranus', 'neptune'] as const) {
    expect(interiors(id).map(({ material }) => material)).toEqual(['gas', 'denseFluid', 'denseFluid', 'rock']);
  }
});

it('la presión del centro de Marte se calcula con la densidad y el radio del núcleo', () => {
  const core = bodies.mars.layers.find(({ id }) => id === 'core');
  const density = core?.properties.meanDensity?.value ?? NaN;
  const radius = (core?.properties.thickness?.value ?? NaN) * 1e3;
  const added = ((2 / 3) * Math.PI * 6.674e-11 * density ** 2 * radius ** 2) / 1e9;
  const { top, bottom } = core?.interior?.pressure ?? {};
  expect(bottom?.value).toBe(Math.round((top?.value ?? NaN) + added));
});

it('en el Sol solo fluye la zona convectiva', () => {
  const flowing = interiors('sun').filter(({ flows }) => flows);
  expect(flowing.map(({ layerId }) => layerId)).toEqual(['convectionZone']);
});

it('la presión bajo la corteza terrestre es la que ejerce su peso', () => {
  const { thickness, meanDensity } = bodies.earth.layers[0]?.properties ?? {};
  const gravity = bodies.earth.properties.surfaceGravity.value ?? NaN;
  const pressure = ((thickness?.value ?? NaN) * 1e3 * (meanDensity?.value ?? NaN) * gravity) / 1e9;
  expect(interiors('earth')[0]?.pressure.bottom.value).toBe(Number(pressure.toPrecision(2)));
});

it('las temperaturas del núcleo son los puntos medios publicados', () => {
  // Fischer (2016): límite con el manto, 3850–4600 K; límite del núcleo interno, 5150–6200 K.
  const outerCore = interiors('earth').find(({ layerId }) => layerId === 'outerCore');
  expect(outerCore?.temperature.top).toMatchObject({ value: 4225, uncertainty: 375, calculated: true });
  expect(outerCore?.temperature.bottom).toMatchObject({ value: 5675, uncertainty: 525, calculated: true });
});

it('la anchura de la tacoclina es la publicada, en kilómetros', () => {
  const RADII = { value: 0.039, uncertainty: 0.013 }; // radios solares, Charbonneau et al. (1999)
  const radius = bodies.sun.properties.meanRadius.value ?? NaN;
  const { width } = interiors('sun')[1]?.outerEdge ?? {};
  expect(width?.value).toBe(Number((RADII.value * radius).toPrecision(2)));
  expect(width?.uncertainty).toBe(Number((RADII.uncertainty * radius).toPrecision(1)));
});
