// Este archivo no depende de Three.js. Mismas unidades y ejes que terrain.ts.

export interface DistanceInfo {
  base: number;
  step: number;
  /** Cuadrículas de más fina a más basta, con el mismo origen que el terreno cercano. */
  layers: { spacing: number; west: number; north: number; width: number; height: number }[];
}

export interface DistanceLayer {
  positions: Float32Array;
  normals: Float32Array;
  index: Uint32Array;
}

/**
 * Relieve lejano en capas, sin lo que ya cubre la capa más fina ni el terreno cercano, de lado `inner`.
 * Lo baja según la curvatura del astro, de radio `radius`: en Marte, 13 m a 10 km y 160 m a 33 km.
 */
export function buildDistance(
  { base, step, layers }: DistanceInfo, values: Uint16Array, inner: number, radius: number,
): DistanceLayer[] {
  let first = 0;
  let hole = { west: -inner / 2, north: -inner / 2, east: inner / 2, south: inner / 2 };
  const built = layers.map(({ spacing, west, north, width, height }) => {
    const heights = values.subarray(first, (first += width * height));
    if (heights.length !== width * height) throw new Error('El relieve lejano no tiene el tamaño esperado');
    const valueAt = (column: number, row: number): number =>
      heights[Math.min(height - 1, Math.max(0, row)) * width + Math.min(width - 1, Math.max(0, column))] ?? 0;
    const positions = new Float32Array(width * height * 3);
    const normals = new Float32Array(width * height * 3);
    const index: number[] = [];
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const i = row * width + column;
        const own = valueAt(column, row);
        const [x, z] = [west + column * spacing, north + row * spacing];
        positions.set([x, base + own * step - (x * x + z * z) / (2 * radius), z], i * 3);
        // Junto a los huecos sin datos no se inventa una pendiente.
        const slope = (before: number, after: number): number =>
          before && after ? ((after - before) * step) / (2 * spacing) : 0;
        const slopeX = slope(valueAt(column - 1, row), valueAt(column + 1, row));
        const slopeZ = slope(valueAt(column, row - 1), valueAt(column, row + 1));
        const length = Math.hypot(slopeX, 1, slopeZ);
        normals.set([-slopeX / length, 1 / length, -slopeZ / length], i * 3);
        if (row === height - 1 || column === width - 1) continue;
        // Se deja una fila de solape con la capa de dentro, para que no queden rendijas.
        const covered =
          x >= hole.west + spacing && x + spacing <= hole.east - spacing &&
          z >= hole.north + spacing && z + spacing <= hole.south - spacing;
        if (covered || !own || !valueAt(column + 1, row) || !valueAt(column, row + 1) || !valueAt(column + 1, row + 1)) continue;
        index.push(i, i + width, i + 1, i + 1, i + width, i + width + 1);
      }
    }
    hole = { west, north, east: west + (width - 1) * spacing, south: north + (height - 1) * spacing };
    return { positions, normals, index: new Uint32Array(index) };
  });
  return built;
}
