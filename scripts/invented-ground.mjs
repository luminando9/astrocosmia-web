// Formas con las que se dibujan los suelos que nadie ha fotografiado de cerca. Las usan prepare-mercury-ground.mjs
// y prepare-outer-moons-ground.mjs. `x` e `y` van de 0 a 1 y todo se repite sin bordes; `across`: cuántas por lado.
import { cells, noise } from './place-files.mjs';

/** Ruido en varias escalas, desde `first` manchas por lado. */
export const layers = (x, y, first, count, seed) => {
  let sum = 0;
  for (let k = 0; k < count; k++) sum += (noise(x * first * 2 ** k, y * first * 2 ** k, seed + k, first * 2 ** k) - 0.5) * 0.55 ** k;
  return sum;
};
/** Bultos irregulares: una parte `share` de las celdas lleva uno, que nunca toca al vecino. */
export const lumps = (x, y, across, share, seed) => {
  const bend = (k) => 0.55 * (noise(x * across * 2, y * across * 2, seed + k, across * 2) - 0.5) + 0.25 * (noise(x * across * 5, y * across * 5, seed + k + 1, across * 5) - 0.5);
  const { first, second, own } = cells(x * across + bend(5), y * across + bend(7), seed, across);
  if (own > share) return 0;
  const inside = Math.min(1 - first / (0.2 + 0.32 * (own / share)), (second - first) / 0.35);
  return inside > 0 ? Math.min(1, 1.5 * Math.sqrt(inside)) * (0.2 + 0.25 * (own / share)) : 0;
};
export const pits = (x, y, across, share, seed) => -lumps(x, y, across, share, seed);
/** Crestas: el ruido doblado por la mitad deja aristas, como en una roca rota. */
export const ridge = (x, y, first, seed) =>
  0.5 - Math.abs(noise(x * first + layers(x, y, 8, 3, seed + 3), y * first + layers(x, y, 8, 3, seed + 6), seed, first) - 0.5) * 2;
/** Trozos con caras planas e inclinadas, separados por grietas. */
export const blocks = (x, y, across, seed, crack = 0.09) => {
  const [a, b] = [x * across + 0.9 * layers(x, y, across, 3, seed + 3), y * across + 0.9 * layers(x, y, across, 3, seed + 7)];
  const { first, second, own } = cells(a, b, seed, across);
  const tilt = 0.5 * (own - 0.5) + 0.35 * first * Math.cos(own * 40);
  return tilt - 0.7 * Math.max(0, 1 - (second - first) / crack);
};
/** Cantos redondeados y sueltos. */
export const pebbles = (x, y, across, share, seed) => {
  const { first, second, own } = cells(x * across + 0.12 * layers(x, y, across, 2, seed + 3), y * across + 0.12 * layers(x, y, across, 2, seed + 5), seed, across);
  if (own > share) return 0;
  const size = 0.26 + 0.24 * (own / share);
  return Math.sqrt(Math.max(0, Math.min(1 - (first / size) ** 2, 4 * (second - first))));
};
