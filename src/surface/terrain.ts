// Este archivo no depende de Three.js. Unidades: metros. +X es el este, +Z el sur e Y la altura.

/** Descripción de los datos, generada por los scripts prepare-*-surface.mjs. */
export interface TerrainInfo {
  /** Puntos por lado de la cuadrícula de alturas. */
  points: number;
  /** Metros entre dos puntos. */
  spacing: number;
  /** Altura del valor 0 y metros por unidad de los enteros de 16 bits. */
  base: number;
  step: number;
}

export interface Terrain {
  /** Lado de la zona con datos, centrada en el origen. */
  size: number;
  spacing: number;
  points: number;
  /** Altura de un punto de la cuadrícula; fuera de ella, la del borde. */
  at: (column: number, row: number) => number;
  /** Altura del suelo dibujado. Con `step`, la del nivel de detalle que se salta esas celdas. */
  heightAt: (x: number, z: number, step?: number) => number;
  /** Cuánto sube el suelo por metro hacia el este y hacia el sur. */
  gradientAt: (x: number, z: number) => [number, number];
}

export function createTerrain({ points, spacing, base, step }: TerrainInfo, values: Uint16Array): Terrain {
  if (values.length !== points * points) throw new Error('Las alturas no tienen el tamaño esperado');
  const size = (points - 1) * spacing;
  const clamp = (value: number): number => Math.min(points - 1, Math.max(0, value));
  const at = (column: number, row: number): number =>
    base + (values[clamp(row) * points + clamp(column)] ?? 0) * step;

  const heightAt = (x: number, z: number, skip = 1): number => {
    const u = clamp((x + size / 2) / spacing) / skip;
    const v = clamp((z + size / 2) / spacing) / skip;
    const last = (points - 1) / skip - 1;
    const column = Math.min(Math.floor(u), last);
    const row = Math.min(Math.floor(v), last);
    const [s, t] = [u - column, v - row];
    const corner = (dx: number, dy: number): number => at((column + dx) * skip, (row + dy) * skip);
    // Cada celda se dibuja con dos triángulos (ver `chunkIndex`): se usa el que hay en ese punto.
    const [northEast, southWest] = [corner(1, 0), corner(0, 1)];
    if (s + t <= 1) {
      const northWest = corner(0, 0);
      return northWest + s * (northEast - northWest) + t * (southWest - northWest);
    }
    const southEast = corner(1, 1);
    return southEast + (1 - s) * (southWest - southEast) + (1 - t) * (northEast - southEast);
  };

  return {
    size,
    spacing,
    points,
    at,
    heightAt,
    gradientAt: (x, z) => [
      (heightAt(x + spacing, z) - heightAt(x - spacing, z)) / (2 * spacing),
      (heightAt(x, z + spacing) - heightAt(x, z - spacing)) / (2 * spacing),
    ],
  };
}

/** Celdas de 1 m por lado de cada bloque. */
export const CHUNK_CELLS = 64;
/** Celdas que se salta cada nivel de detalle, del más fino al más basto. */
export const LEVEL_STEPS = [1, 2, 4] as const;
/** Lo que baja el faldón que tapa las rendijas entre bloques de distinto nivel. */
const SKIRT = 3;

export interface ChunkData {
  positions: Float32Array;
  normals: Float32Array;
  /** Coordenadas en la foto, con el origen en su esquina inferior izquierda. */
  uvs: Float32Array;
}

/** Puntos de un bloque: la cuadrícula y, después, el borde repetido más abajo. */
export function buildChunk(terrain: Terrain, chunkX: number, chunkZ: number, step: number): ChunkData {
  const side = CHUNK_CELLS / step + 1;
  const edge = edgeVertices(side);
  const count = side * side + edge.length;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const { size, spacing, points, at } = terrain;
  for (let row = 0; row < side; row++) {
    for (let column = 0; column < side; column++) {
      const i = row * side + column;
      const [gridX, gridZ] = [chunkX * CHUNK_CELLS + column * step, chunkZ * CHUNK_CELLS + row * step];
      positions.set([gridX * spacing - size / 2, at(gridX, gridZ), gridZ * spacing - size / 2], i * 3);
      // Siempre la pendiente de los datos completos, para que la luz no cambie con el nivel.
      const slopeX = (at(gridX + 1, gridZ) - at(gridX - 1, gridZ)) / (2 * spacing);
      const slopeZ = (at(gridX, gridZ + 1) - at(gridX, gridZ - 1)) / (2 * spacing);
      const length = Math.hypot(slopeX, 1, slopeZ);
      normals.set([-slopeX / length, 1 / length, -slopeZ / length], i * 3);
      uvs.set([gridX / (points - 1), 1 - gridZ / (points - 1)], i * 2);
    }
  }
  edge.forEach((source, n) => {
    const i = side * side + n;
    positions.set(positions.subarray(source * 3, source * 3 + 3), i * 3);
    positions[i * 3 + 1] = (positions[i * 3 + 1] ?? 0) - SKIRT;
    normals.set(normals.subarray(source * 3, source * 3 + 3), i * 3);
    uvs.set(uvs.subarray(source * 2, source * 2 + 2), i * 2);
  });
  return { positions, normals, uvs };
}

/** Puntos del borde de un bloque, dando la vuelta: norte, este, sur y oeste. */
function edgeVertices(side: number): number[] {
  const last = side - 1;
  const steps = Array.from({ length: last }, (_, i) => i);
  return [
    ...steps.map((i) => i),
    ...steps.map((i) => i * side + last),
    ...steps.map((i) => last * side + last - i),
    ...steps.map((i) => (last - i) * side),
  ];
}

/** Triángulos de un bloque. Son los mismos en todos los del mismo nivel. */
export function chunkIndex(step: number): Uint16Array {
  const side = CHUNK_CELLS / step + 1;
  const triangles: number[] = [];
  for (let row = 0; row < side - 1; row++) {
    for (let column = 0; column < side - 1; column++) {
      const corner = row * side + column;
      triangles.push(corner, corner + side, corner + 1, corner + 1, corner + side, corner + side + 1);
    }
  }
  const edge = edgeVertices(side);
  edge.forEach((top, n) => {
    const next = (n + 1) % edge.length;
    const [below, belowNext] = [side * side + n, side * side + next];
    triangles.push(top, edge[next] ?? 0, below, below, edge[next] ?? 0, belowNext);
  });
  return new Uint16Array(triangles);
}

/** Nivel de detalle de un bloque según su distancia en metros. Con `current`, evita ir y venir en el límite. */
export function levelFor(distance: number, limits: readonly [number, number], current?: number): number {
  const level = distance < limits[0] ? 0 : distance < limits[1] ? 1 : 2;
  if (current === undefined || level <= current) return level;
  // Para perder detalle hay que alejarse un poco más.
  return distance < (limits[level - 1] ?? 0) * 1.15 ? Math.max(current, level - 1) : level;
}
