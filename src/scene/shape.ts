import { BufferAttribute, Vector3, type BufferGeometry } from 'three';

/** Forma de un astro irregular: distancia al centro en una cuadrícula, en radios de su esfera media. */
export interface ShapeGrid {
  /** Puntos de oeste a este, a partir del meridiano 0. */
  columns: number;
  /** Puntos de norte a sur, con los dos polos. */
  rows: number;
  radii: number[];
}

export interface Shape {
  /** Distancia al centro en esa dirección. El norte es +Y y el meridiano 0 está en +X. */
  radiusAt: (direction: Vector3) => number;
  maxRadius: number;
}

/** Curva suave por los dos valores del centro (Catmull-Rom): sin ella se verían las caras del modelo. */
function curve(a: number, b: number, c: number, d: number, t: number): number {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

export function createShape({ columns, rows, radii }: ShapeGrid): Shape {
  const at = (row: number, column: number): number => {
    // Al otro lado de un polo se sigue por el meridiano opuesto.
    const beyond = row < 0 || row > rows - 1;
    const inside = row < 0 ? -row : row > rows - 1 ? 2 * (rows - 1) - row : row;
    const turned = column + (beyond ? columns / 2 : 0);
    return radii[inside * columns + ((turned % columns) + columns) % columns] ?? 1;
  };
  return {
    radiusAt: ({ x, y, z }) => {
      const length = Math.hypot(x, y, z);
      if (length === 0) return 1;
      const down = (Math.acos(Math.min(1, Math.max(-1, y / length))) / Math.PI) * (rows - 1);
      const east = (Math.atan2(-z, x) / (2 * Math.PI)) * columns;
      const [row, column] = [Math.floor(down), Math.floor(east)];
      const across = (offset: number): number =>
        curve(
          at(row + offset, column - 1),
          at(row + offset, column),
          at(row + offset, column + 1),
          at(row + offset, column + 2),
          east - column,
        );
      return curve(across(-1), across(0), across(1), across(2), down - row);
    },
    maxRadius: Math.max(...radii),
  };
}

/**
 * Lleva cada punto de una geometría de radio 1 a la superficie del astro. Con `curved`, recalcula
 * hacia dónde mira la superficie: no hace falta en las paredes del corte, que son planas.
 */
export function applyShape(geometry: BufferGeometry, shape: Shape, curved: boolean): void {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const point = new Vector3();
  const placed = (direction: Vector3): Vector3 => direction.multiplyScalar(shape.radiusAt(direction));
  const [side, up, right, left, above, below] = Array.from({ length: 6 }, () => new Vector3()) as [
    Vector3, Vector3, Vector3, Vector3, Vector3, Vector3,
  ];
  const STEP = 0.02;
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    if (curved) {
      // Dos direcciones a lo largo de la superficie, con puntos cercanos a cada lado.
      const direction = point.clone().normalize();
      side.set(Math.abs(direction.y) < 0.9 ? 0 : 1, Math.abs(direction.y) < 0.9 ? 1 : 0, 0).cross(direction).normalize();
      up.crossVectors(direction, side);
      placed(right.copy(direction).addScaledVector(side, STEP));
      placed(left.copy(direction).addScaledVector(side, -STEP));
      placed(above.copy(direction).addScaledVector(up, STEP));
      placed(below.copy(direction).addScaledVector(up, -STEP));
      right.sub(left).cross(above.sub(below)).normalize();
      normal.setXYZ(i, right.x, right.y, right.z);
    }
    const radius = shape.radiusAt(point);
    position.setXYZ(i, point.x * radius, point.y * radius, point.z * radius);
  }
  position.needsUpdate = true;
  (normal as BufferAttribute).needsUpdate = true;
  geometry.computeBoundingSphere();
}

export async function loadShape(url: string): Promise<Shape> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se ha podido cargar ${url}: ${response.status}`);
  return createShape((await response.json()) as ShapeGrid);
}
