import type { Terrain } from './terrain';

export const EYE_HEIGHT = 1.7;
/** Metros por segundo. */
export const WALK_SPEED = 1.8;
export const RUN_SPEED = 6;
/** Pendiente máxima por la que se puede caminar. */
export const MAX_SLOPE = Math.tan((35 * Math.PI) / 180);
/** Tramo más largo de un paso, para no saltarse una pendiente si un fotograma tarda mucho. */
const LONGEST_STEP = 0.25;

export type Obstacle = 'edge' | 'steep';

/** Límites de la zona transitable. */
export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Walker {
  x: number;
  z: number;
}

/**
 * Avanza `distance` metros hacia `direction` (este y sur, de longitud 1) sin salir de la zona ni subir
 * a pendientes extremas. Devuelve lo que lo ha frenado.
 */
export function walk(
  terrain: Terrain,
  walker: Walker,
  direction: readonly [number, number],
  distance: number,
  bounds: Bounds,
): Obstacle | null {
  let obstacle: Obstacle | null = null;
  const steps = Math.ceil(distance / LONGEST_STEP);
  for (let i = 0; i < steps; i++) {
    const [slopeX, slopeZ] = terrain.gradientAt(walker.x, walker.z);
    // La distancia se mide sobre el suelo: cuesta arriba se avanza menos en el mapa.
    const climb = slopeX * direction[0] + slopeZ * direction[1];
    const length = distance / steps / Math.hypot(1, climb);
    obstacle = step(terrain, walker, direction[0] * length, direction[1] * length, bounds) ?? obstacle;
  }
  return obstacle;
}

function step(terrain: Terrain, walker: Walker, dx: number, dz: number, bounds: Bounds): Obstacle | null {
  const clampX = (value: number): number => Math.min(bounds.maxX, Math.max(bounds.minX, value));
  const clampZ = (value: number): number => Math.min(bounds.maxZ, Math.max(bounds.minZ, value));
  const [x, z] = [clampX(walker.x + dx), clampZ(walker.z + dz)];
  const edge = x !== walker.x + dx || z !== walker.z + dz;
  if (canStand(terrain, walker, x, z)) {
    Object.assign(walker, { x, z });
    return edge ? 'edge' : null;
  }
  // Se intenta rodear la pendiente: solo cuenta la parte del paso que no sube ni baja.
  const [slopeX, slopeZ] = terrain.gradientAt(x, z);
  const steepness = Math.hypot(slopeX, slopeZ);
  const [levelX, levelZ] = [-slopeZ / steepness, slopeX / steepness];
  const along = dx * levelX + dz * levelZ;
  const [sideX, sideZ] = [clampX(walker.x + along * levelX), clampZ(walker.z + along * levelZ)];
  if (canStand(terrain, walker, sideX, sideZ)) Object.assign(walker, { x: sideX, z: sideZ });
  return 'steep';
}

/** Desde una pendiente extrema siempre se puede bajar, para no quedarse atrapado. */
function canStand(terrain: Terrain, from: Walker, x: number, z: number): boolean {
  const steep = (px: number, pz: number): boolean => Math.hypot(...terrain.gradientAt(px, pz)) > MAX_SLOPE;
  if (!steep(x, z)) return true;
  return steep(from.x, from.z) && terrain.heightAt(x, z) <= terrain.heightAt(from.x, from.z);
}

/** Dirección del paso según las teclas (adelante y derecha, de -1 a 1) y hacia dónde se mira; null si no hay. */
export function heading(forward: number, right: number, yaw: number): [number, number] | null {
  const length = Math.hypot(forward, right);
  if (length === 0) return null;
  // Con yaw 0 se mira al norte (-Z); aumenta al girar a la izquierda.
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  return [(right * cos - forward * sin) / length, (-right * sin - forward * cos) / length];
}
