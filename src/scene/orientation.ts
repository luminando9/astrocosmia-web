import { MathUtils, Quaternion, Vector3 } from 'three';

export const UP = new Vector3(0, 1, 0);
/**
 * Hacia dónde se inclina el polo norte: a la derecha y un poco hacia la cámara, para que los anillos
 * de Urano no se vean de canto. En la realidad depende del momento de la órbita.
 */
const LEAN_DIRECTION = new Vector3(1, 0, 0).applyAxisAngle(UP, MathUtils.degToRad(-20));
/** Línea donde se cortan el ecuador del planeta y el plano de su órbita. El eje se inclina girando sobre ella. */
export const EQUINOX_DIRECTION = new Vector3().crossVectors(UP, LEAN_DIRECTION).normalize();

/**
 * Verdadero si, visto desde el norte de sus mapas, el astro gira al revés que la Tierra. En los planetas
 * con más de 90° de inclinación, ese norte es el polo opuesto al de giro. En los planetas enanos, el
 * norte es siempre el polo de giro (`northIsSpinPole`). En las lunas que dan vueltas al revés que su
 * planeta (`retrogradeOrbit`), el giro acompaña a la órbita y también se ve invertido.
 */
export function spinsWestward(
  axialTilt: number,
  northIsSpinPole = false,
  retrogradeOrbit = false,
): boolean {
  return (axialTilt > 90 && !northIsSpinPole) !== retrogradeOrbit;
}

/**
 * Inclinación del norte de los mapas respecto a la vertical, que es perpendicular a la órbita.
 * `axialTilt` son los grados de la ficha, medidos hasta el polo de giro.
 */
export function tiltAxis(axialTilt: number, northIsSpinPole = false): Quaternion {
  const northTilt = spinsWestward(axialTilt, northIsSpinPole) ? 180 - axialTilt : axialTilt;
  return new Quaternion().setFromAxisAngle(EQUINOX_DIRECTION, MathUtils.degToRad(northTilt));
}

/** Añade a `tilt` el giro sobre el eje que pone de cara a `viewer` lo que con `turn` mira hacia +Z. */
export function faceViewer(tilt: Quaternion, turn: number, viewer: Vector3): Quaternion {
  const local = viewer.clone().applyQuaternion(tilt.clone().invert());
  const towardsViewer = Math.atan2(local.x, local.z);
  return tilt.clone().multiply(new Quaternion().setFromAxisAngle(UP, turn + towardsViewer));
}

/**
 * Distancia a la que una cámara situada hacia `viewer` ve entera una circunferencia en el plano del
 * ecuador. `halfWidth` y `halfHeight` son la mitad de lo que abarca la cámara a una unidad de distancia.
 */
export function distanceToFit(
  tilt: Quaternion,
  radius: number,
  viewer: Vector3,
  halfWidth: number,
  halfHeight: number,
): number {
  const points = Array.from({ length: 120 }, (_, i) => {
    const angle = MathUtils.degToRad(i * 3);
    return new Vector3(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(radius).applyQuaternion(tilt);
  });
  return distanceToFitPoints(points, viewer, halfWidth, halfHeight);
}

/** Como `distanceToFit`, para cualquier conjunto de puntos. */
export function distanceToFitPoints(
  points: readonly Vector3[],
  viewer: Vector3,
  halfWidth: number,
  halfHeight: number,
): number {
  const towards = viewer.clone().normalize();
  const right = new Vector3().crossVectors(UP, towards).normalize();
  const up = new Vector3().crossVectors(towards, right);
  let distance = 0;
  for (const point of points) {
    const sideways = Math.abs(point.dot(right)) / halfWidth;
    const vertical = Math.abs(point.dot(up)) / halfHeight;
    // Los puntos más cercanos a la cámara se ven más grandes.
    distance = Math.max(distance, Math.max(sideways, vertical) + point.dot(towards));
  }
  return distance;
}
