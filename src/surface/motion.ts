// Este archivo no depende de Three.js. Movimiento de quien camina o vuela despacio, con la gravedad de cada astro.
import type { Terrain } from './terrain';
import { walk, type Blocker, type Bounds, type Obstacle } from './walk';

/** Impulso del salto en m/s, elegido e igual en todos los astros: la altura la decide la gravedad. */
export const JUMP_SPEED = 2.2;
/** Agarre elegido: lo que se puede acelerar o frenar, en veces la gravedad. Con poca, se resbala más. */
const GRIP = 1.5;
/** Más cerca del suelo que esto, en metros, se sigue pisando: si no, cada bache dejaría sin control. */
const CONTACT = 0.12;
const LONGEST_STEP = 1 / 60;

export interface Motion {
  x: number;
  z: number;
  /** Altura de los pies. */
  y: number;
  speedX: number;
  speedY: number;
  speedZ: number;
}

export const startMotion = (terrain: Terrain, { x, z }: { x: number; z: number }): Motion =>
  ({ x, z, y: terrain.heightAt(x, z), speedX: 0, speedY: 0, speedZ: 0 });

export interface Surroundings {
  terrain: Terrain;
  gravity: number;
  bounds: Bounds;
  blocker?: Blocker | undefined;
}

/**
 * Avanza `seconds`. `wanted` es la velocidad que se pide, en m/s hacia el este y el sur. En el aire no se
 * puede cambiar de rumbo. Devuelve lo que ha frenado el paso.
 */
export function move(
  motion: Motion, wanted: readonly [number, number], jump: boolean, seconds: number,
  { terrain, gravity, bounds, blocker }: Surroundings,
): Obstacle | null {
  let obstacle: Obstacle | null = null;
  const steps = Math.ceil(seconds / LONGEST_STEP);
  for (let i = 0; i < steps; i++) {
    const time = seconds / steps;
    const before = terrain.heightAt(motion.x, motion.z);
    if (motion.y - before < CONTACT) {
      const [dx, dz] = [wanted[0] - motion.speedX, wanted[1] - motion.speedZ];
      const change = Math.hypot(dx, dz);
      const share = change === 0 ? 0 : Math.min(1, (GRIP * gravity * time) / change);
      motion.speedX += dx * share;
      motion.speedZ += dz * share;
      if (jump && motion.speedY < JUMP_SPEED / 2) {
        motion.speedY = JUMP_SPEED;
        motion.y = Math.max(motion.y, before);
      }
    }
    const speed = Math.hypot(motion.speedX, motion.speedZ);
    if (speed > 1e-6) {
      const { x, z } = motion;
      const met = walk(terrain, motion, [motion.speedX / speed, motion.speedZ / speed], speed * time, bounds, blocker);
      if (met) {
        obstacle = met;
        // Tras un choque solo queda la velocidad con la que se ha avanzado de verdad.
        [motion.speedX, motion.speedZ] = [(motion.x - x) / time, (motion.z - z) / time];
      }
    }
    const ground = terrain.heightAt(motion.x, motion.z);
    const flying = motion.y + motion.speedY * time - (gravity * time * time) / 2;
    if (flying > ground) {
      motion.y = flying;
      motion.speedY -= gravity * time;
    } else {
      // En el suelo se sube y se baja con él.
      motion.speedY = Math.min(JUMP_SPEED / 2, (ground - before) / time);
      motion.y = ground;
    }
  }
  return obstacle;
}

/** Vuelo lento con propulsores: velocidad normal y rápida, en m/s, y lo que aceleran. Valores elegidos. */
export const FLY_SPEED = 2.5;
export const FAST_FLY_SPEED = 10;
export const THRUST = 2.5;
/** Hasta dónde se puede subir sobre el suelo que se tiene debajo, en metros. */
export const CEILING = 150;

/**
 * Como `move`, pero volando: se puede cambiar de rumbo en el aire y `rise`, de -1 a 1, sube o baja a `pace` m/s.
 * Los propulsores solo frenan la subida: sin pedir nada, se cae con la gravedad del astro.
 */
export function fly(
  motion: Motion, wanted: readonly [number, number], rise: number, pace: number, seconds: number,
  { terrain, gravity, bounds, blocker }: Surroundings,
): Obstacle | null {
  let obstacle: Obstacle | null = null;
  const steps = Math.ceil(seconds / LONGEST_STEP);
  for (let i = 0; i < steps; i++) {
    const time = seconds / steps;
    const towards = (from: number, to: number): number => from + Math.min(THRUST * time, Math.max(-THRUST * time, to - from));
    motion.speedX = towards(motion.speedX, wanted[0]);
    motion.speedZ = towards(motion.speedZ, wanted[1]);
    if (rise !== 0) motion.speedY = towards(motion.speedY, rise * pace);
    else motion.speedY = (motion.speedY > 0 ? towards(motion.speedY, 0) : motion.speedY) - gravity * time;

    const [x, z] = [motion.x + motion.speedX * time, motion.z + motion.speedZ * time];
    const [insideX, insideZ] = [Math.min(bounds.maxX, Math.max(bounds.minX, x)), Math.min(bounds.maxZ, Math.max(bounds.minZ, z))];
    if (insideX !== x || insideZ !== z) {
      obstacle = 'edge';
      if (insideX !== x) motion.speedX = 0;
      if (insideZ !== z) motion.speedZ = 0;
    }
    const stone = blocker?.(insideX, insideZ);
    const leaving = stone && Math.hypot(insideX - stone.x, insideZ - stone.z) > Math.hypot(motion.x - stone.x, motion.z - stone.z);
    if (stone && !leaving && motion.y < terrain.heightAt(stone.x, stone.z) + (stone.visible ?? 0)) {
      obstacle = 'stone';
      motion.speedX = motion.speedZ = 0;
    } else {
      [motion.x, motion.z] = [insideX, insideZ];
    }

    const ground = terrain.heightAt(motion.x, motion.z);
    motion.y += motion.speedY * time;
    if (motion.y > ground + CEILING) {
      motion.y = ground + CEILING;
      motion.speedY = Math.min(0, motion.speedY);
      if (rise > 0) obstacle = 'ceiling';
    }
    if (motion.y <= ground) {
      // Se desliza sobre el suelo, suba o baje.
      motion.y = ground;
      motion.speedY = Math.max(0, motion.speedY);
    }
  }
  return obstacle;
}
