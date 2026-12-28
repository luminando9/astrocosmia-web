import { Object3D, PerspectiveCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { rotateByDrag } from './rotation';

const HEIGHT = 500;

function setup() {
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 4);
  camera.lookAt(0, 0, 0);
  return { camera, planet: new Object3D() };
}

/** Dónde está ahora el punto que al principio miraba a la cámara. */
const frontPoint = (planet: Object3D) => new Vector3(0, 0, 1).applyQuaternion(planet.quaternion);

it.each([
  ['derecha', 50, 0, 'x', 1],
  ['izquierda', -50, 0, 'x', -1],
  ['abajo', 0, 50, 'y', -1],
  ['arriba', 0, -50, 'y', 1],
] as const)('la superficie sigue al puntero hacia la %s', (_name, x, y, axis, sign) => {
  const { camera, planet } = setup();
  rotateByDrag(planet, camera, 1, HEIGHT, x, y);
  expect(Math.sign(frontPoint(planet)[axis])).toBe(sign);
});

it('se puede dar la vuelta completa pasando por los polos', () => {
  const { camera, planet } = setup();
  let sawBack = false;
  let turned = 0;
  let previous = frontPoint(planet);
  while (turned < 2 * Math.PI) {
    rotateByDrag(planet, camera, 1, HEIGHT, 0, 20);
    const current = frontPoint(planet);
    const step = current.angleTo(previous);
    expect(step).toBeGreaterThan(0.01); // nunca se bloquea
    turned += step;
    previous = current;
    if (current.z < -0.9) sawBack = true;
  }
  expect(sawBack).toBe(true);
});

it('de cerca gira menos por píxel, para seguir al puntero', () => {
  const far = setup();
  const near = setup();
  near.camera.position.set(0, 0, 2);
  rotateByDrag(far.planet, far.camera, 1, HEIGHT, 30, 0);
  rotateByDrag(near.planet, near.camera, 1, HEIGHT, 30, 0);
  expect(frontPoint(near.planet).x).toBeLessThan(frontPoint(far.planet).x);
});
