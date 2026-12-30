import { expect, it } from 'vitest';
import { joinElevation, localName, removeSpikes } from './earth-data';
import { daylight } from './earth';
import { areaOf, describeBuilding, facadeRuns, inset, isCentralParis, tidy } from './earth-shapes';
import { isGreen } from './earth-view';
import { place } from './places/earth';
import { positionTexts } from '../i18n/position';

const grid = (side: number, height: (x: number, y: number) => number): Float32Array =>
  Float32Array.from({ length: side * side }, (_, i) => height(i % side, Math.floor(i / side)));
const square = (side: number) => [{ x: 0, z: 0 }, { x: side, z: 0 }, { x: side, z: side }, { x: 0, z: side }];

it('quita los picos falsos y los puntos sin datos', () => {
  const ground = (x: number, y: number) => 40 + x / 4 + y / 8;
  const dirty = grid(20, ground);
  dirty[5 * 20 + 7] = 400;
  dirty[5 * 20 + 8] = 380;
  dirty[12 * 20 + 3] = -200;
  dirty[0] = -32768;
  const clean = removeSpikes(dirty, 20);
  for (const [i, value] of clean.entries()) expect(Math.abs(value - ground(i % 20, Math.floor(i / 20)))).toBeLessThan(2);
});

it('no aplana montañas, crestas ni acantilados', () => {
  // Con 50 m entre puntos: una cumbre de 60 grados, una cresta y un escalón de 300 m.
  const peak = grid(31, (x, y) => 3000 - 87 * Math.hypot(x - 15, y - 15));
  const ridge = grid(31, (x) => 2000 - 70 * Math.abs(x - 15));
  const cliff = grid(31, (x) => (x < 15 ? 0 : 300));
  for (const relief of [peak, ridge, cliff]) expect(removeSpikes(relief, 31)).toEqual(relief);
});

it('sigue con el relieve lejano en vez de estirar el borde del cercano', () => {
  const near = (x: number) => (Math.abs(x) > 600 ? 900 : 100);
  const join = joinElevation(near, (x) => 100 + x / 100);
  expect(join(500, 0)).toBe(100);
  expect(join(4000, 0)).toBe(140);
  expect(joinElevation(near, null)(8000, 0)).toBe(100);
});

it('usa el nombre en el idioma de la página', () => {
  const tokyo = { name: '渋谷区', 'name:latin': 'Shibuya', 'name:fr': 'Arrondissement de Shibuya' };
  expect(localName(tokyo, 'fr')).toBe('Arrondissement de Shibuya');
  expect(localName(tokyo, 'es')).toBe('Shibuya');
  expect(localName({ name: 'Paris, rives de la Seine' }, 'es')).toBe('París (orillas del Sena)');
  expect(localName({})).toBe('');
});

it('solo nombra NAVD88 donde está documentado', () => {
  for (const { from } of Object.values(positionTexts)) {
    expect(from.level).not.toContain('NAVD88');
    expect(from.sea).toContain('NAVD88');
  }
});

it('respeta la altura del mapa y estima la que falta', () => {
  const building = { base: 0, rings: [square(20)] };
  expect(describeBuilding({ ...building, height: 26, measured: true }, true)).toEqual({ height: 26, style: 'paris' });
  expect(describeBuilding({ ...building, height: 5, measured: false }, true).height).toBeGreaterThan(16);
  expect(describeBuilding({ ...building, height: 90, measured: true }, false).style).toBe('tower');
  expect(isCentralParis({ latitude: 48.8584, longitude: 2.2945 })).toBe(true);
  expect(isCentralParis({ latitude: -31.558553, longitude: 304.235843 })).toBe(false);
});

it('mueve los contornos hacia dentro solo si caben', () => {
  const ring = tidy([...square(10).reverse(), { x: 0, z: 10 }], true);
  expect(areaOf(ring)).toBeCloseTo(100);
  expect(areaOf(inset(ring, 1)!)).toBeCloseTo(64);
  expect(areaOf(inset(ring, -1)!)).toBeCloseTo(144);
  expect(inset(ring, 6)).toBeNull();
  expect(facadeRuns(ring)).toHaveLength(4);
});

it('pone el Sol hacia el ecuador y distingue lo verde de un desierto', () => {
  for (const azimuth of [60, 180, 300]) {
    const at = (latitude: number) => daylight({ ...place, light: { ...place.light, azimuth } }, { latitude, longitude: 0 }).light;
    expect(Math.cos((at(48).azimuth * Math.PI) / 180)).toBeLessThan(0);
    expect(Math.cos((at(-31).azimuth * Math.PI) / 180)).toBeGreaterThan(0);
    expect(at(85).height).toBeLessThan(30);
  }
  expect(isGreen([80, 84, 50])).toBe(true);
  expect(isGreen([214, 180, 130])).toBe(false);
});
