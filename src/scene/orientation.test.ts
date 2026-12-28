import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS } from '../data';
import { distanceToFit, faceViewer, isRetrograde, tiltAxis } from './orientation';

const UP = new Vector3(0, 1, 0);
const VIEWER = new Vector3(0, 1, 4.2);
const degrees = (radians: number): number => (radians * 180) / Math.PI;

describe.each(BODY_IDS)('eje de %s', (bodyId) => {
  const axialTilt = bodies[bodyId].properties.axialTilt.value ?? NaN;
  const tilt = tiltAxis(axialTilt);

  it('tiene la inclinación de la ficha', () => {
    // El polo de rotación es aquel desde el que se ve girar en sentido contrario al reloj.
    const spinPole = new Vector3(0, isRetrograde(axialTilt) ? -1 : 1, 0).applyQuaternion(tilt);
    expect(degrees(spinPole.angleTo(UP))).toBeCloseTo(axialTilt, 6);
  });

  it('se puede orientar hacia la cámara sin mover el eje', () => {
    const orientation = faceViewer(tilt, 0, VIEWER);
    const north = UP.clone().applyQuaternion(orientation);
    expect(north.distanceTo(UP.clone().applyQuaternion(tilt))).toBeCloseTo(0, 10);
    // El punto del ecuador que mira a la cámara está en el plano que forman el eje y la cámara.
    const front = new Vector3(0, 0, 1).applyQuaternion(orientation);
    expect(front.dot(VIEWER)).toBeGreaterThan(0);
    expect(front.dot(new Vector3().crossVectors(north, VIEWER))).toBeCloseTo(0, 10);
  });
});

it('solo Venus y Urano giran al revés', () => {
  const retrograde = BODY_IDS.filter((id) => isRetrograde(bodies[id].properties.axialTilt.value ?? NaN));
  expect(retrograde).toEqual(['venus', 'uranus']);
});

it.each([
  ['ancha', 1.6],
  ['estrecha', 0.6],
])('los anillos caben enteros en una pantalla %s', (_name, aspect) => {
  for (const axialTilt of [0, 26.73, 28.32, 97.77]) {
    const tilt = tiltAxis(axialTilt);
    const camera = new PerspectiveCamera(35, aspect, 0.1, 100);
    const halfHeight = Math.tan((35 / 2) * (Math.PI / 180));
    const distance = distanceToFit(tilt, 2.3, VIEWER, halfHeight * aspect, halfHeight);
    camera.position.copy(VIEWER).setLength(distance);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    let furthest = 0;
    for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 60) {
      const point = new Vector3(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(2.3);
      point.applyQuaternion(tilt).project(camera);
      furthest = Math.max(furthest, Math.abs(point.x), Math.abs(point.y));
    }
    expect(furthest).toBeCloseTo(1, 6); // llegan justo al borde
  }
});
