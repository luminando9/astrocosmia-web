// Este archivo no depende de Three.js. Reparte las piedras: son una recreación, no están en su sitio real.
import type { Terrain } from './terrain';

export interface Stone {
  x: number;
  z: number;
  /** Ancho en metros. */
  size: number;
  /** Alto respecto al ancho: las lajas son bajas y los bloques, altos. */
  flatness: number;
  yaw: number;
  /** Inclinación respecto al suelo, en radianes. */
  tilt: number;
  /** De 0, del color de la roca clara, a 1, de la roca oscura que cae de las colinas. */
  dark: number;
  shape: number;
}

/** Tres tamaños. Cada uno se ve hasta su distancia: las pequeñas desaparecen antes. */
export interface StoneClass {
  smallest: number;
  largest: number;
  /** Lado de las celdas en que se reparten y piedras por celda, como mucho. */
  cell: number;
  most: number;
  reach: number;
}

export const STONE_CLASSES: readonly StoneClass[] = [
  { smallest: 0.05, largest: 0.16, cell: 2, most: 11, reach: 17 },
  { smallest: 0.16, largest: 0.5, cell: 5, most: 11, reach: 55 },
  { smallest: 0.5, largest: 1.9, cell: 14, most: 7, reach: 260 },
];
export const STONE_SHAPES = 4;
/** Desde este ancho, una piedra cierra el paso. */
export const SOLID_SIZE = 0.5;
const BODY_RADIUS = 0.3;
/** Celdas que se guardan de cada tamaño antes de empezar de nuevo. */
const MOST_CELLS = 6000;

/** Número de 0 a 1 que siempre es el mismo para los mismos datos. */
export function hash(...values: number[]): number {
  let state = 2166136261;
  for (const value of values) {
    state = Math.imul(state ^ value, 16777619);
    state = Math.imul(state ^ (state >>> 15), 0x85ebca6b);
  }
  return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
}

export interface Tones {
  /** Brillo de la foto orbital, de 0 a 1, en cuadros de `spacing` metros con el mismo centro que el terreno. */
  values: Uint8Array;
  points: number;
  spacing: number;
}

export interface Stones {
  /** Piedras de un tamaño a menos de `reach` metros. */
  around: (kind: number, x: number, z: number, reach: number) => Stone[];
  /** Si alguien de pie en ese punto tocaría una piedra grande, esa piedra. */
  touching: (x: number, z: number) => Stone | null;
}

/** `clear`: punto alrededor del cual no se ponen piedras grandes. */
export function createStones(terrain: Terrain, tones: Tones, clear: { x: number; z: number }): Stones {
  const half = terrain.size / 2;
  const toneAt = (x: number, z: number): number => {
    const [column, row] = [x, z].map((value) => Math.min(tones.points - 1, Math.max(0, Math.floor((value + half) / tones.spacing))));
    return (tones.values[(row ?? 0) * tones.points + (column ?? 0)] ?? 0) / 255;
  };
  const steepness = (x: number, z: number): number => Math.hypot(...terrain.gradientAt(x, z));

  const cells = STONE_CLASSES.map(() => new Map<string, Stone[]>());
  const fill = (kind: number, column: number, row: number): Stone[] => {
    const { smallest, largest, cell, most } = STONE_CLASSES[kind] as StoneClass;
    const stones: Stone[] = [];
    for (let i = 0; i < most; i++) {
      const random = (n: number): number => hash(kind, column, row, i, n);
      const [x, z] = [(column + random(0)) * cell, (row + random(1)) * cell];
      if (Math.max(Math.abs(x), Math.abs(z)) > half - 2) continue;
      const steep = steepness(x, z);
      // En las paredes no se sujetan.
      if (steep > 0.9) continue;
      // Al pie de las colinas se acumulan los bloques que caen; en la arena hay pocas piedras.
      const foot = Math.min(1, Math.max(0, (steep - 0.18) / 0.3));
      const bare = Math.min(1, Math.max(0, (toneAt(x, z) - 0.32) / 0.25));
      if (random(2) > Math.max(0.12 + 0.55 * bare, 0.95 * foot)) continue;
      // Muchas pequeñas y pocas grandes, como en las fotos.
      const size = smallest / (1 - random(3) * (1 - (smallest / largest) ** 1.8)) ** (1 / 1.8);
      if (size >= SOLID_SIZE && Math.hypot(x - clear.x, z - clear.z) < 4) continue;
      const block = random(4) < 0.35 + 0.4 * foot;
      stones.push({
        x,
        z,
        size,
        flatness: block ? 0.6 + 0.4 * random(5) : 0.3 + 0.22 * random(5),
        yaw: random(6) * 2 * Math.PI,
        tilt: (random(7) - 0.5) * (block ? 0.7 : 0.45),
        dark: random(8) < 0.1 + 0.75 * foot ? 0.6 + 0.4 * random(9) : 0.25 * random(9),
        shape: Math.floor(random(10) * STONE_SHAPES),
      });
    }
    return stones;
  };
  const around = (kind: number, x: number, z: number, reach: number): Stone[] => {
    const { cell } = STONE_CLASSES[kind] as StoneClass;
    const known = cells[kind] as Map<string, Stone[]>;
    if (known.size > MOST_CELLS) known.clear();
    const found: Stone[] = [];
    for (let row = Math.floor((z - reach) / cell); row <= Math.floor((z + reach) / cell); row++) {
      for (let column = Math.floor((x - reach) / cell); column <= Math.floor((x + reach) / cell); column++) {
        const key = `${column},${row}`;
        let stones = known.get(key);
        if (!stones) known.set(key, (stones = fill(kind, column, row)));
        for (const stone of stones) if (Math.hypot(stone.x - x, stone.z - z) < reach) found.push(stone);
      }
    }
    return found;
  };

  return {
    around,
    touching: (x, z) => {
      for (let kind = 0; kind < STONE_CLASSES.length; kind++) {
        const { largest } = STONE_CLASSES[kind] as StoneClass;
        if (largest <= SOLID_SIZE) continue;
        for (const stone of around(kind, x, z, largest / 2 + BODY_RADIUS)) {
          if (stone.size >= SOLID_SIZE && Math.hypot(stone.x - x, stone.z - z) < 0.42 * stone.size + BODY_RADIUS) return stone;
        }
      }
      return null;
    },
  };
}
