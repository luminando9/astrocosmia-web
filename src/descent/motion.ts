import type { Profile } from './profile';

/** Altitudes entre las que se puede estar, en kilómetros. */
export interface Limits {
  top: number;
  bottom: number;
}

export type Mode = 'explore' | 'realistic';

/** Lo que se mueve: altitud en metros sobre el nivel de 1 bar y velocidad vertical en m/s, positiva hacia arriba. */
export interface Falling {
  altitude: number;
  speed: number;
}

/** Velocidades del modo Exploración, en m/s. */
export const SLOWEST = 50;
export const FASTEST = 10000;
/** Cuántas veces más deprisa puede ir el tiempo en el modo Realista. */
export const TIME_RATES = [1, 10, 60] as const;

/** Segundos en los que se alcanza la velocidad pedida, para que no haya tirones. */
const EASE = 0.35;
/** Paso máximo del cálculo de la caída: con medio segundo ya se notaría la diferencia. */
const LONGEST_STEP = 0.05;

function keepInside(body: Falling, profile: Limits): void {
  const inside = Math.min(profile.top * 1000, Math.max(profile.bottom * 1000, body.altitude));
  if (inside === body.altitude) return;
  body.altitude = inside;
  body.speed = 0;
}

/** Modo Exploración: `direction` es 1 para subir, -1 para bajar y 0 para quedarse quieto. */
export function explore(body: Falling, direction: number, pace: number, seconds: number, profile: Limits): void {
  const wanted = direction * pace;
  const kept = Math.exp(-seconds / EASE);
  // La distancia exacta mientras la velocidad se acerca a la pedida.
  body.altitude += wanted * seconds + (body.speed - wanted) * EASE * (1 - kept);
  body.speed = wanted + (body.speed - wanted) * kept;
  keepInside(body, profile);
}

/**
 * Modo Realista: cae por su peso y el aire la frena más cuanto más denso es y más deprisa va. `dragLoad` es la masa
 * repartida entre la superficie de frenado, en kg/m².
 */
export function fall(body: Falling, gravity: number, dragLoad: number, seconds: number, profile: Limits & Pick<Profile, 'at'>): void {
  const steps = Math.max(1, Math.ceil(seconds / LONGEST_STEP));
  const step = seconds / steps;
  for (let i = 0; i < steps; i++) {
    const braking = (profile.at(body.altitude / 1000).density * Math.abs(body.speed)) / (2 * dragLoad);
    // Con la resistencia calculada al final del paso, nunca se pasa de frenada.
    body.speed = (body.speed - gravity * step) / (1 + braking * step);
    body.altitude += body.speed * step;
  }
  keepInside(body, profile);
}

export const atBottom = (body: Falling, profile: Limits): boolean => body.altitude <= profile.bottom * 1000 + 1;
