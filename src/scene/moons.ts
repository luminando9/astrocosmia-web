import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Quaternion,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type PerspectiveCamera,
} from 'three';
import type { MoonId } from '../data';
import { PLANET_LOOKS } from './looks';
import { createOrbitGeometry, createOrbitLine } from './orbit-line';
import { orbitState, type OrbitState, type Point, type SceneMoon } from './orbits';
import { EQUINOX_DIRECTION, UP } from './orientation';
import { applyShape, loadShape } from './shape';
import { blendScales, scaledDistance, scaledRadius, type ScaleMode } from './scales';

/** Por debajo de este radio en píxeles, un satélite se señala con un punto. */
const DOT_BELOW_PIXELS = 1.5;
const DOT_SIZE = 6;
/** Píxeles entre un satélite y su nombre, y entre el nombre y el borde. */
const LABEL_GAP = 8;
/** Puntos de cada órbita que se comprueban al buscar la que hay bajo el puntero. */
const PICK_SEGMENTS = 96;

export interface Picked {
  id: MoonId;
  /** Falso si lo que hay bajo el puntero es la órbita. */
  onMoon: boolean;
}

export interface Moons {
  /** Hay que darle la orientación del ecuador del planeta. */
  object: Group;
  /** Coloca los satélites donde están esos días después de `ORBITS_EPOCH`. */
  setDays: (days: number) => void;
  /** 0 es la escala visual y 1, la real. */
  setBlend: (blend: number) => void;
  /** Muestra u oculta el conjunto. La primera vez, carga las imágenes. */
  setVisible: (visible: boolean) => void;
  /** Muestra u oculta un satélite con su órbita y su nombre. */
  setMoonVisible: (id: MoonId, visible: boolean) => void;
  /** Resalta una órbita y escribe el nombre de su satélite. */
  setHighlighted: (id: MoonId | null) => void;
  /** Puntos de todas las órbitas en la escena, para encuadrarlas en una escala. */
  orbitPoints: (mode: ScaleMode) => Vector3[];
  /** Satélite u órbita a menos de esos píxeles de un punto de la pantalla. */
  pick: (x: number, y: number, moonReach: number, orbitReach: number) => Picked | null;
  /** Ajusta los puntos y el nombre. Se llama antes de dibujar cada fotograma. */
  update: (camera: PerspectiveCamera, width: number, height: number) => void;
}

/** Ejes de los datos (X, origen de longitudes; Z, norte) en los de la escena, donde el norte es +Y. */
const TO_SCENE = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(
    EQUINOX_DIRECTION,
    new Vector3().crossVectors(UP, EQUINOX_DIRECTION),
    UP,
  ),
);
const X_AXIS = new Vector3(1, 0, 0);
const Z_AXIS = new Vector3(0, 0, 1);

export function toSceneAxes([x, y, z]: Point): Vector3 {
  return new Vector3(x, y, z).applyQuaternion(TO_SCENE);
}

/** Orientación de una elipse dibujada en el plano XY con el periapsis hacia +X. */
export function orbitOrientation({ node, inclination, periapsisFromNode }: OrbitState): Quaternion {
  return TO_SCENE.clone()
    .multiply(new Quaternion().setFromAxisAngle(Z_AXIS, node))
    .multiply(new Quaternion().setFromAxisAngle(X_AXIS, inclination))
    .multiply(new Quaternion().setFromAxisAngle(Z_AXIS, periapsisFromNode));
}

/** Orientación de un satélite que mira siempre a su planeta: el meridiano 0 de sus mapas está en +X. */
function facePlanet(position: Vector3, inclination: number): Quaternion {
  const front = position.clone().negate().normalize();
  // El norte de los mapas está del lado norte del planeta, también en las órbitas retrógradas.
  const north = new Vector3(0, 0, inclination <= Math.PI / 2 ? 1 : -1);
  const side = new Vector3().crossVectors(front, north);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(front, north, side));
}

/**
 * Satélites alrededor de un planeta de radio 1. `tilt` es la inclinación de su eje y `edge`, el radio
 * de sus anillos, o 1 si no tiene.
 */
export function createMoons(
  container: HTMLElement,
  moons: readonly SceneMoon[],
  tilt: Quaternion,
  edge: number,
): Moons {
  const object = new Group();
  object.visible = false;
  const label = document.createElement('div');
  label.className = 'moon-label';
  label.hidden = true;
  container.append(label);

  // Las geometrías y el punto son comunes a todos los satélites.
  const sphere = new SphereGeometry(1, 48, 24);
  const orbitGeometry = createOrbitGeometry();
  const dotGeometry = new BufferGeometry().setAttribute(
    'position',
    new Float32BufferAttribute([0, 0, 0], 3),
  );
  const dotMaterial = new PointsMaterial({
    size: DOT_SIZE,
    sizeAttenuation: false,
    map: createDotTexture(),
    transparent: true,
    depthWrite: false,
  });

  const items = moons.map((moon) => {
    const plane = new Group();
    // `object` sigue al ecuador: se deshace la inclinación para volver al plano de la órbita del planeta.
    if (moon.orbit.plane === 'planetOrbit') plane.quaternion.copy(tilt).invert();
    const ellipse = new Group();
    const material = new MeshStandardMaterial({ color: PLANET_LOOKS[moon.id].baseColor, roughness: 0.9 });
    const mesh = new Mesh(sphere, material);
    const dot = new Points(dotGeometry, dotMaterial);
    dot.renderOrder = 4;
    const line = createOrbitLine(orbitGeometry);
    ellipse.add(line.object, mesh, dot);
    plane.add(ellipse);
    object.add(plane);
    const distance = moon.orbit.semiMajorAxis * moon.scale;
    return {
      moon,
      plane,
      ellipse,
      material,
      mesh,
      dot,
      line,
      state: orbitState(moon.orbit, 0),
      distance: { visual: scaledDistance(distance, edge, 'visual'), real: distance },
      radius: { visual: scaledRadius(moon.radius, 'visual'), real: moon.radius },
      /** Posición en la pantalla, en píxeles. */
      screen: { x: 0, y: 0, radius: 0, hidden: true },
    };
  });
  type Item = (typeof items)[number];

  let blend = 0;
  let loaded = false;
  let highlighted: MoonId | null = null;
  let view: { camera: PerspectiveCamera; width: number; height: number } | null = null;

  const place = (item: Item): void => {
    const { state, ellipse, mesh, dot, line } = item;
    const size = blendScales(item.distance.visual, item.distance.real, blend);
    const e = state.eccentricity;
    const minor = Math.sqrt(1 - e * e);
    ellipse.quaternion.copy(orbitOrientation(state));
    line.object.scale.set(size, size * minor, 1);
    line.object.position.x = -size * e;
    line.setHead(state.anomaly);
    mesh.position.set(
      size * (Math.cos(state.anomaly) - e),
      size * minor * Math.sin(state.anomaly),
      0,
    );
    mesh.quaternion.copy(facePlanet(mesh.position, state.inclination));
    mesh.scale.setScalar(blendScales(item.radius.visual, item.radius.real, blend));
    dot.position.copy(mesh.position);
  };

  const loadSurfaces = (): void => {
    const loader = new TextureLoader();
    for (const { moon, material, mesh } of items) {
      const { shape: url } = PLANET_LOOKS[moon.id];
      if (url) {
        loadShape(url).then(
          (shape) => {
            const irregular = sphere.clone();
            applyShape(irregular, shape, true);
            mesh.geometry = irregular;
          },
          (error) => console.warn(`No se ha podido cargar la forma de ${moon.id}`, error),
        );
      }
      loader.loadAsync(PLANET_LOOKS[moon.id].images.surfaceSmall).then(
        (texture) => {
          texture.colorSpace = SRGBColorSpace;
          material.map = texture;
          material.color.set(0xffffff);
          material.needsUpdate = true;
        },
        (error) => console.warn(`No se ha podido cargar la imagen de ${moon.id}`, error),
      );
    }
  };

  const project = (point: Vector3, camera: PerspectiveCamera, width: number, height: number) => {
    const depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const { x, y } = point.clone().project(camera);
    return {
      x: ((x + 1) / 2) * width,
      y: ((1 - y) / 2) * height,
      depth,
      hidden: depth <= camera.near || isBehindPlanet(point, camera.position),
    };
  };

  /** Puntos de una órbita en la escena, si midiera `size`. */
  const ellipsePoints = ({ state, ellipse }: Item, size: number, count: number): Vector3[] => {
    const e = state.eccentricity;
    return Array.from({ length: count + 1 }, (_, i) => {
      const angle = (2 * Math.PI * i) / count;
      return new Vector3(size * (Math.cos(angle) - e), size * Math.sqrt(1 - e * e) * Math.sin(angle), 0)
        .applyMatrix4(ellipse.matrixWorld);
    });
  };

  return {
    object,
    setDays: (days) => {
      for (const item of items) {
        item.state = orbitState(item.moon.orbit, days);
        place(item);
      }
    },
    setBlend: (value) => {
      blend = value;
      items.forEach(place);
    },
    setVisible: (visible) => {
      object.visible = visible;
      if (visible && !loaded) {
        loaded = true;
        loadSurfaces();
      }
    },
    setMoonVisible: (id, visible) => {
      for (const { moon, plane } of items) if (moon.id === id) plane.visible = visible;
    },
    setHighlighted: (id) => {
      if (id === highlighted) return;
      highlighted = id;
      for (const { moon, line } of items) line.setHighlighted(moon.id === id);
      label.textContent = items.find(({ moon }) => moon.id === id)?.moon.name ?? '';
    },
    orbitPoints: (mode) => {
      object.updateMatrixWorld(true);
      return items.flatMap((item) => ellipsePoints(item, item.distance[mode], 90));
    },
    pick: (x, y, moonReach, orbitReach) => {
      if (!object.visible || !view) return null;
      const { camera, width, height } = view;
      const shown = items.filter(({ plane }) => plane.visible);
      let best: Picked | null = null;
      let nearest = moonReach;
      for (const { moon, screen } of shown) {
        if (screen.hidden) continue;
        const distance = Math.hypot(screen.x - x, screen.y - y) - screen.radius;
        if (distance < nearest) [best, nearest] = [{ id: moon.id, onMoon: true }, distance];
      }
      if (best) return best;

      nearest = orbitReach;
      for (const item of shown) {
        const size = blendScales(item.distance.visual, item.distance.real, blend);
        const points = ellipsePoints(item, size, PICK_SEGMENTS).map((point) =>
          project(point, camera, width, height),
        );
        for (let i = 1; i < points.length; i++) {
          const [from, to] = [points[i - 1], points[i]];
          if (!from || !to || from.hidden || to.hidden) continue;
          const distance = distanceToSegment(x, y, from, to);
          if (distance < nearest) [best, nearest] = [{ id: item.moon.id, onMoon: false }, distance];
        }
      }
      return best;
    },
    update: (camera, width, height) => {
      view = { camera, width, height };
      label.hidden = true;
      if (!object.visible) return;
      object.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      const pixelsPerUnit = height / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
      for (const { moon, plane, mesh, dot, screen } of items) {
        const { x, y, depth, hidden } = project(mesh.getWorldPosition(new Vector3()), camera, width, height);
        const radius = depth > 0 ? (mesh.scale.x * pixelsPerUnit) / depth : 0;
        dot.visible = radius < DOT_BELOW_PIXELS;
        Object.assign(screen, { x, y, radius: Math.max(radius, dot.visible ? DOT_SIZE / 2 : 0), hidden });

        if (moon.id !== highlighted || !plane.visible || hidden) continue;
        label.hidden = false;
        const right = x + screen.radius + LABEL_GAP;
        // Si no cabe a la derecha, el nombre se escribe a la izquierda.
        const left =
          right + label.offsetWidth + LABEL_GAP <= width
            ? right
            : x - screen.radius - LABEL_GAP - label.offsetWidth;
        label.style.transform = `translate(${left}px, ${y - label.offsetHeight / 2}px)`;
      }
    },
  };
}

/** Punto redondo y de borde suave para señalar los satélites demasiado pequeños. */
function createDotTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#eef2f8';
    context.arc(16, 16, 14, 0, 2 * Math.PI);
    context.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

interface ScreenPoint {
  x: number;
  y: number;
}

/** Distancia de un punto al segmento que une otros dos. */
export function distanceToSegment(x: number, y: number, from: ScreenPoint, to: ScreenPoint): number {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : ((x - from.x) * dx + (y - from.y) * dy) / lengthSquared;
  const t = Math.min(Math.max(along, 0), 1);
  return Math.hypot(x - from.x - t * dx, y - from.y - t * dy);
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
