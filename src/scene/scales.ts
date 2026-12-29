// Este archivo no depende de Three.js. Todo se mide en radios ecuatoriales del planeta.

/** `visual` comprime las distancias y agranda los satélites; `real` conserva las proporciones. */
export type ScaleMode = 'visual' | 'real';

/** Hueco entre el planeta, o sus anillos, y la primera distancia posible. */
const VISUAL_GAP = 0.8;
const VISUAL_SPREAD = 1.5;
const VISUAL_SIZE = 0.55;
const VISUAL_SIZE_EXPONENT = 0.3;

/** Distancia al centro del planeta. `edge` es el radio de sus anillos, o 1 si no tiene. */
export function scaledDistance(distance: number, edge: number, mode: ScaleMode): number {
  if (mode === 'real') return distance;
  // El logaritmo siempre crece: acerca los satélites sin cambiar su orden.
  return edge + VISUAL_GAP + VISUAL_SPREAD * Math.log(1 + Math.max(distance - edge, 0));
}

export function scaledRadius(radius: number, mode: ScaleMode): number {
  if (mode === 'real') return radius;
  // Ningún satélite se dibuja menor de lo que es.
  return Math.max(radius, VISUAL_SIZE * radius ** VISUAL_SIZE_EXPONENT);
}

/** Paso gradual entre las dos escalas: con `blend` 0 es la visual y con 1, la real. */
export function blendScales(visual: number, real: number, blend: number): number {
  return visual ** (1 - blend) * real ** blend;
}
