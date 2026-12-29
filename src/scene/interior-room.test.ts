import { expect, it } from 'vitest';
import { shiftBeside } from './interior-room';

it('si sobra sitio, el astro se aparta lo mínimo', () => {
  expect(shiftBeside(1400, 500)).toBe(72);
});

it('si falta sitio, se aparta lo justo para que no lo tapen los datos', () => {
  const shift = shiftBeside(930, 700) ?? 0;
  expect(shift).toBeGreaterThan(72);
  expect(930 / 2 + shift - 0.39 * 700).toBeCloseTo(276);
  expect(930 / 2 + shift + 0.39 * 700).toBeLessThanOrEqual(930);
});

it('si no caben al lado, van debajo', () => {
  expect(shiftBeside(672, 600)).toBeNull();
  expect(shiftBeside(390, 380)).toBeNull();
});
