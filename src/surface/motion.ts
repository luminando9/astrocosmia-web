// Este archivo no depende de Three.js. Movimiento de quien camina, con la gravedad de cada astro.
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
