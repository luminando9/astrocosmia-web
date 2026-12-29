import {
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type PerspectiveCamera,
  type Quaternion,
} from 'three';
import { PLANET_LOOKS } from './looks';
import { daysSinceEpoch, moonPosition, type Point, type SceneMoon } from './orbits';
import { EQUINOX_DIRECTION, UP } from './orientation';

/** Radio mínimo en píxeles, para que las lunas pequeñas no desaparezcan. */
const MIN_PIXELS = 3;
const ORBIT_SEGMENTS = 256;
/** Píxeles entre una luna y su nombre. */
const LABEL_GAP = 6;

export interface Moons {
  /** Hay que darle la orientación del ecuador del planeta. */
  object: Group;
  /** Coloca las lunas donde están en `time` (milisegundos, como `Date.now()`). */
  setTime: (time: number) => void;
  setVisible: (visible: boolean) => void;
  /** Puntos de las órbitas en la escena, para encuadrarlas. */
  orbitPoints: () => Vector3[];
  /** Ajusta el tamaño aparente y los nombres. Se llama antes de dibujar cada fotograma. */
  update: (camera: PerspectiveCamera, width: number, height: number) => void;
}

/** Pasa una posición a los ejes de la escena, donde el norte del plano de referencia es +Y. */
export function toSceneAxes([x, y, z]: Point): Vector3 {
  const quarterAhead = new Vector3().crossVectors(UP, EQUINOX_DIRECTION);
  return new Vector3()
    .addScaledVector(EQUINOX_DIRECTION, x)
    .addScaledVector(quarterAhead, y)
    .addScaledVector(UP, z);
}

/** Lunas en su posición y a escala alrededor de un planeta de radio 1. `tilt` es la inclinación de su eje. */
export function createMoons(
  container: HTMLElement,
  moons: readonly SceneMoon[],
  tilt: Quaternion,
): Moons {
  const object = new Group();
  object.visible = false;
  const labels = document.createElement('div');
  labels.className = 'moon-labels';
  labels.hidden = true;
  container.append(labels);

  const sphere = new SphereGeometry(1, 32, 16);
  const lineMaterial = new LineBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.4 });

  const items = moons.map((moon) => {
    const plane = new Group();
    // `object` sigue al ecuador: se deshace la inclinación para volver al plano de la órbita del planeta.
    if (moon.orbit.plane === 'planetOrbit') plane.quaternion.copy(tilt).invert();
    const color = PLANET_LOOKS[moon.id].baseColor;
    const mesh = new Mesh(sphere, new MeshStandardMaterial({ color, roughness: 0.9 }));
    const line = new LineLoop(new BufferGeometry(), lineMaterial);
    plane.add(mesh, line);
    object.add(plane);

    const label = document.createElement('span');
    label.textContent = moon.name;
    labels.append(label);
    return { moon, plane, mesh, line, label, points: [] as Vector3[], size: { width: 0, height: 0 } };
  });

  return {
    object,
    setTime: (time) => {
      const days = daysSinceEpoch(time);
      for (const item of items) {
        const { orbit, scale } = item.moon;
        const at = (ahead: number): Vector3 =>
          toSceneAxes(moonPosition(orbit, days, ahead)).multiplyScalar(scale);
        item.mesh.position.copy(at(0));
        item.points = Array.from({ length: ORBIT_SEGMENTS }, (_, i) => at((360 * i) / ORBIT_SEGMENTS));
        item.line.geometry.setFromPoints(item.points);
        item.line.geometry.computeBoundingSphere();
      }
    },
    setVisible: (visible) => {
      object.visible = visible;
      labels.hidden = !visible;
      if (!visible) return;
      for (const { label, size } of items) {
        size.width = label.offsetWidth;
        size.height = label.offsetHeight;
      }
    },
    orbitPoints: () => {
      object.updateMatrixWorld(true);
      return items.flatMap(({ plane, points }) =>
        points.map((point) => point.clone().applyMatrix4(plane.matrixWorld)),
      );
    },
    update: (camera, width, height) => {
      if (!object.visible) return;
      object.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      const pixelsPerUnit = height / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
      const placed: { left: number; top: number; right: number; bottom: number }[] = [];
      // De fuera hacia dentro: si dos nombres chocan, se queda el de la luna más lejana al planeta.
      for (const { moon, mesh, label, size } of [...items].reverse()) {
        const world = mesh.getWorldPosition(new Vector3());
        const screen = world.clone().project(camera);
        const depth = -world.clone().applyMatrix4(camera.matrixWorldInverse).z;
        const radius = Math.max(moon.radius, (MIN_PIXELS * Math.max(depth, 0)) / pixelsPerUnit);
        mesh.scale.setScalar(radius);

        const left = ((screen.x + 1) / 2) * width + (radius * pixelsPerUnit) / depth + LABEL_GAP;
        const top = ((1 - screen.y) / 2) * height - size.height / 2;
        const box = { left, top, right: left + size.width, bottom: top + size.height };
        const visible =
          depth > camera.near &&
          !isBehindPlanet(world, camera.position) &&
          placed.every(
            (other) =>
              box.right < other.left ||
              box.left > other.right ||
              box.bottom < other.top ||
              box.top > other.bottom,
          );
        label.style.visibility = visible ? 'visible' : 'hidden';
        label.style.transform = `translate(${left}px, ${top}px)`;
        if (visible) placed.push(box);
      }
    },
  };
}

/** Verdadero si el planeta, de radio 1 y en el origen, tapa `point` a quien mira desde `viewer`. */
export function isBehindPlanet(point: Vector3, viewer: Vector3): boolean {
  const ray = point.clone().sub(viewer);
  const distance = ray.length();
  ray.divideScalar(distance);
  const alongRay = -viewer.dot(ray);
  if (alongRay <= 0 || alongRay >= distance) return false;
  return ray.multiplyScalar(alongRay).add(viewer).length() < 1;
}
