// Este archivo no depende de Three.js. Forma de las piedras: bloques gastados, sin caras planas.

export type Point = [number, number, number];

/** Número de 0 a 1 que siempre es el mismo para los mismos datos. */
export function hash(...values: number[]): number {
  let state = 2166136261;
  for (const value of values) {
    state = Math.imul(state ^ value, 16777619);
    state = Math.imul(state ^ (state >>> 15), 0x85ebca6b);
  }
  return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
}

export const STONE_MODELS = 6;
/**
 * De la mitad para abajo, la piedra baja recta y se ensancha un poco, como si estuviera clavada: así no hay
 * nada que ver por debajo. Hasta dónde baja y cuánto se ensancha,
 * que cambia alrededor para que su contorno no sea recto.
 */
const BASE_DEPTH = 0.3;
const BASE_FLARE = { least: 0.03, most: 0.42 };
/** Altura de una dirección en la que acaba el lado de la base y empieza su fondo, plano. */
const BASE_EDGE = -0.75;

/** Ruido suave de -1 a 1. */
function noise(seed: number, [x, y, z]: Point): number {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const ease = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
  const [s, t, u] = [ease(x - i), ease(y - j), ease(z - k)];
  let sum = 0;
  for (let corner = 0; corner < 8; corner++) {
    const [a, b, c] = [corner & 1, (corner >> 1) & 1, corner >> 2];
    const weight = (a ? s : 1 - s) * (b ? t : 1 - t) * (c ? u : 1 - u);
    sum += weight * hash(seed, i + a, j + b, k + c);
  }
  return 2 * sum - 1;
}

const softMin = (a: number, b: number, softness: number): number => {
  const share = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - a)) / softness));
  return b + (a - b) * share - softness * share * (1 - share);
};

interface Model {
  roundness: number;
  half: Point;
  cuts: { normal: Point; at: number }[];
}

const models = Array.from({ length: STONE_MODELS }, (_, seed): Model => ({
  roundness: 2.1 + 0.9 * hash(seed, 1),
  half: [0.5, 0.5, 0.34 + 0.13 * hash(seed, 2)],
  // Trozos que se rompieron hace mucho: el borde ya está gastado. Miran
  // hacia arriba, para no dejar huecos por debajo.
  cuts: Array.from({ length: 4 }, (_, i) => {
    const [angle, y] = [2 * Math.PI * hash(seed, i, 3), 0.05 + 0.9 * hash(seed, i, 4)];
    const flat = Math.sqrt(Math.max(0, 1 - y * y));
    return { normal: [flat * Math.cos(angle), y, flat * Math.sin(angle)], at: 0.3 + 0.13 * hash(seed, i, 5) };
  }),
}));

/** Punto de la piedra en una dirección (de longitud 1). Mide alrededor de 1 de ancho y de alto. */
export function stonePoint(model: number, direction: Readonly<Point>): Point {
  const [x, y, z] = direction;
  if (y >= 0) return upperPoint(model, direction);
  const flat = Math.hypot(x, z);
  const [side, low, front] = upperPoint(model, flat ? [x / flat, 0, z / flat] : [1, 0, 0]);
  const depth = Math.min(1, y / BASE_EDGE);
  const uneven = flat ? 0.5 + 0.7 * noise(model + 90, [(x / flat) * 2.3 + 9, 9, (z / flat) * 2.3 + 9]) + 0.4 * noise(model + 70, [(x / flat) * 5 + 9, 9, (z / flat) * 5 + 9]) : 0.5;
  const flare = BASE_FLARE.least + (BASE_FLARE.most - BASE_FLARE.least) * Math.min(1, Math.max(0, uneven));
  const wide = (1 + flare * depth ** 1.6) * (y < BASE_EDGE ? Math.min(1, flat / Math.sqrt(1 - BASE_EDGE ** 2)) : 1);
  return [side * wide, low - BASE_DEPTH * depth, front * wide];
}

/** Contorno del fondo de la piedra: si queda bajo el suelo, no se ve nada por debajo. */
export const stoneRim = (model: number, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const [angle, flat] = [(2 * Math.PI * i) / count, Math.sqrt(1 - BASE_EDGE ** 2)];
    return stonePoint(model, [flat * Math.cos(angle), BASE_EDGE, flat * Math.sin(angle)]);
  });

function upperPoint(model: number, [x, y, z]: Readonly<Point>): Point {
  const { roundness, half, cuts } = models[model] as Model;
  let radius = (Math.abs(x / half[0]) ** roundness + Math.abs(y / half[1]) ** roundness + Math.abs(z / half[2]) ** roundness) ** (-1 / roundness);
  for (const { normal, at } of cuts) {
    const facing = x * normal[0] + y * normal[1] + z * normal[2];
    if (facing > 0.15) radius = softMin(radius, at / facing, 0.09);
  }
  const rough = (scale: number, n: number): number => noise(model * 8 + n, [x * scale + 9, y * scale + 9, z * scale + 9]);
  // Cerca de la base, menos: si no, quedarían huecos junto al suelo.
  const free = Math.min(1, 0.3 + 1.6 * y);
  radius *= 1 + free * (0.15 * rough(1.7, 0) + 0.08 * rough(3.7, 1) + 0.04 * rough(8, 2) - 0.05 * (1 - Math.abs(rough(3, 3))) ** 6);
  return [x * radius, y * radius, z * radius];
}

/** Hacia fuera, perpendicular a la superficie en esa dirección. */
export function stoneNormal(model: number, direction: Readonly<Point>): Point {
  const [x, y, z] = direction;
  // Dos direcciones cercanas, perpendiculares entre sí.
  const side: Point = Math.abs(y) < 0.9 ? unit([z, 0, -x]) : unit([0, -z, y]);
  const up = cross(direction, side);
  const step = 0.04;
  const near = (towards: Point, amount: number): Point =>
    stonePoint(model, unit([x + towards[0] * amount, y + towards[1] * amount, z + towards[2] * amount]));
  const along = (towards: Point): Point => {
    const [a, b] = [near(towards, step), near(towards, -step)];
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  };
  return unit(cross(along(side), along(up)));
}

export const cross = (a: Readonly<Point>, b: Readonly<Point>): Point =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const unit = ([x, y, z]: Readonly<Point>): Point => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
