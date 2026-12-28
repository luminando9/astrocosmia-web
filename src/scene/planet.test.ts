import { expect, it } from 'vitest';
import { createSphere, CUT_ANGLE } from './planet';

it.each([0, CUT_ANGLE])('coloca cada punto del mapa en su longitud (corte de %f rad)', (cutAngle) => {
  const geometry = createSphere(1, cutAngle);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');

  let checked = 0;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    if (Math.abs(y) > 0.99) continue; // en los polos la longitud no está definida
    // Se comparan senos y cosenos porque el meridiano 180° está en los dos bordes del mapa.
    const longitude = uv.getX(i) * 2 * Math.PI;
    const horizontal = Math.hypot(x, z);
    expect(-x / horizontal).toBeCloseTo(Math.cos(longitude), 4);
    expect(z / horizontal).toBeCloseTo(Math.sin(longitude), 4);
    expect(uv.getX(i)).toBeGreaterThanOrEqual(cutAngle / (2 * Math.PI) - 1e-6);
    checked++;
  }
  expect(checked).toBeGreaterThan(1000);
});
