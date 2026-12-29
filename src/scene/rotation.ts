import { MathUtils, Vector3, type Object3D, type PerspectiveCamera } from 'three';

/** Segundos sin tocar el planeta antes de que vuelva a girar solo. */
const IDLE_SECONDS = 3;
/** Con qué rapidez se frena el planeta al soltarlo (mayor = antes). */
const FRICTION = 4;
/** Si el puntero lleva más tiempo quieto (ms) al soltar, el planeta no sigue girando. */
const RELEASE_WINDOW = 60;

export interface FreeRotation {
  /** Avanza la inercia. Con `inertia` a false, el planeta se detiene al soltarlo. */
  update: (seconds: number, inertia: boolean) => void;
  /** Verdadero si nadie ha tocado el planeta hace un rato. */
  isIdle: () => boolean;
  /** Detiene la inercia. */
  stop: () => void;
}

/**
 * Gira `object` como si se arrastrara su superficie `x` píxeles a la derecha e `y` hacia abajo.
 * Usa los ejes de la pantalla, así que no hay tope en los polos.
 */
export function rotateByDrag(
  object: Object3D,
  camera: PerspectiveCamera,
  radius: number,
  viewportHeight: number,
  x: number,
  y: number,
): void {
  const surfaceDistance = camera.position.distanceTo(object.position) - radius;
  const visibleHeight = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * surfaceDistance;
  const radiansPerPixel = visibleHeight / viewportHeight / radius;

  const axis = new Vector3(y, x, 0);
  const pixels = axis.length();
  if (pixels === 0) return;
  axis.divideScalar(pixels).applyQuaternion(camera.quaternion);
  object.rotateOnWorldAxis(axis, pixels * radiansPerPixel);
}

/** Permite girar `object` en cualquier dirección con el ratón o un dedo. `radius` da el de lo que se arrastra. */
export function enableFreeRotation(
  element: HTMLElement,
  object: Object3D,
  camera: PerspectiveCamera,
  radius: () => number,
): FreeRotation {
  const pointers = new Map<number, { x: number; y: number }>();
  /** Píxeles por segundo. */
  let velocity = { x: 0, y: 0 };
  let lastMove = 0;
  let idleSeconds = Infinity;

  const rotate = (x: number, y: number): void =>
    rotateByDrag(object, camera, radius(), element.clientHeight, x, y);
  const stop = (): void => {
    velocity = { x: 0, y: 0 };
  };

  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    lastMove = event.timeStamp;
    stop();
  });

  element.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // Con dos dedos se acerca o se aleja, no se gira.
    if (pointers.size > 1) return;

    const x = event.clientX - previous.x;
    const y = event.clientY - previous.y;
    rotate(x, y);
    const seconds = Math.max(event.timeStamp - lastMove, 1) / 1000;
    lastMove = event.timeStamp;
    velocity = { x: (velocity.x + x / seconds) / 2, y: (velocity.y + y / seconds) / 2 };
  });

  const release = (event: PointerEvent): void => {
    const wasPinching = pointers.size > 1;
    if (!pointers.delete(event.pointerId)) return;
    // También aquí, por si se toca y se suelta entre dos fotogramas.
    idleSeconds = 0;
    if (wasPinching || event.timeStamp - lastMove > RELEASE_WINDOW) stop();
  };
  element.addEventListener('pointerup', release);
  element.addEventListener('pointercancel', release);

  return {
    stop,
    isIdle: () => idleSeconds >= IDLE_SECONDS,
    update: (seconds, inertia) => {
      if (pointers.size > 0) {
        idleSeconds = 0;
        return;
      }
      idleSeconds += seconds;
      if (!inertia) stop();
      rotate(velocity.x * seconds, velocity.y * seconds);
      const slowdown = Math.exp(-FRICTION * seconds);
      velocity = { x: velocity.x * slowdown, y: velocity.y * slowdown };
    },
  };
}
