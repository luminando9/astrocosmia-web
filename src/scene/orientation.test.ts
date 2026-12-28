import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies, BODY_IDS, type BodyId } from '../data';
import { PLANET_LOOKS } from './looks';
import { distanceToFit, faceViewer, spinsWestward, tiltAxis } from './orientation';

const UP = new Vector3(0, 1, 0);
const VIEWER = new Vector3(0, 1, 4.2);
const degrees = (radians: number): number => (radians * 180) / Math.PI;

const tiltOf = (id: BodyId): number | null => bodies[id].properties.axialTilt.value;
/** Los que tienen la inclinación pendiente de verificar se dibujan con el eje recto. */
const WITH_TILT = BODY_IDS.filter((id) => tiltOf(id) !== null);

describe.each(WITH_TILT)('eje de %s', (bodyId) => {
  const axialTilt = tiltOf(bodyId) ?? NaN;
  const { northIsSpinPole } = PLANET_LOOKS[bodyId];
  const tilt = tiltAxis(axialTilt, northIsSpinPole);

  it('tiene la inclinación de la ficha', () => {
    // El polo de rotación es aquel desde el que se ve girar en sentido contrario al reloj.
    const spinPole = new Vector3(0, spinsWestward(axialTilt, northIsSpinPole) ? -1 : 1, 0);
    spinPole.applyQuaternion(tilt);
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

it('vistos desde el norte de sus mapas, solo Venus, Urano y Tritón giran al revés', () => {
  // Coincide con el signo de la rotación en los archivos de JPL/NAIF (pck00011), donde Tritón es negativo.
  const westward = BODY_IDS.filter((id) => {
    const { northIsSpinPole, retrogradeOrbit } = PLANET_LOOKS[id];
    return spinsWestward(tiltOf(id) ?? 0, northIsSpinPole, retrogradeOrbit);
  });
  expect(westward).toEqual(['venus', 'uranus', 'triton']);
});

it('el norte de los mapas de Plutón es su polo de giro', () => {
  // Polo positivo de Plutón (ascensión recta y declinación), inclinación y nodo de su órbita: NASA NSSDCA.
  const radians = (value: number): number => (value * Math.PI) / 180;
  const [ra, dec, inclination, node] = [132.99, -6.16, 17.14175, 110.30347].map(radians) as [
    number, number, number, number,
  ];
  const pole = new Vector3(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec));
  pole.applyAxisAngle(new Vector3(1, 0, 0), -radians(23.4393)); // del ecuador terrestre a la eclíptica
  const orbit = new Vector3(
    Math.sin(inclination) * Math.sin(node),
    -Math.sin(inclination) * Math.cos(node),
    Math.cos(inclination),
  );
  const tilt = bodies.pluto.properties.axialTilt.value ?? NaN;
  expect(Math.abs(degrees(pole.angleTo(orbit)) - tilt)).toBeLessThan(0.2);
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
