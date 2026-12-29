// Crea las texturas del suelo cercano y de las piedras de Mercurio. No hay ninguna foto a ras de suelo, así que
// son inventadas: polvo con granos, terrones y roca picada (ver `draw` en scripts/ground-textures.mjs).
// Uso: node scripts/prepare-mercury-ground.mjs [fine|coarse|rock|all] [carpeta PNG]
import { makeGround } from './ground-textures.mjs';
import { cells, folder, noise } from './place-files.mjs';

/** Ruido en varias escalas, desde `first` manchas por lado. */
const layers = (x, y, first, count, seed) => {
  let sum = 0;
  for (let k = 0; k < count; k++) sum += (noise(x * first * 2 ** k, y * first * 2 ** k, seed + k, first * 2 ** k) - 0.5) * 0.55 ** k;
  return sum;
};
/** Bultos irregulares: una parte `share` de las celdas lleva uno, que nunca toca al vecino. */
const lumps = (x, y, across, share, seed) => {
  const bend = (k) => 0.55 * (noise(x * across * 2, y * across * 2, seed + k, across * 2) - 0.5) + 0.25 * (noise(x * across * 5, y * across * 5, seed + k + 1, across * 5) - 0.5);
  const { first, second, own } = cells(x * across + bend(5), y * across + bend(7), seed, across);
  if (own > share) return 0;
  const inside = Math.min(1 - first / (0.2 + 0.32 * (own / share)), (second - first) / 0.35);
  return inside > 0 ? Math.min(1, 1.5 * Math.sqrt(inside)) * (0.2 + 0.25 * (own / share)) : 0;
};
const pits = (x, y, across, share, seed) => -lumps(x, y, across, share, seed);
const MATERIALS = {
  fine: {
    draw: (x, y) => 0.5 * layers(x, y, 6, 7, 1) + 0.5 * lumps(x, y, 60, 0.3, 20) + 0.9 * lumps(x, y, 23, 0.16, 30) + 0.7 * pits(x, y, 9, 0.35, 40),
    grain: (x, y) => 0.16 * (noise(x * 512, y * 512, 50, 512) - 0.5),
    colour: [104, 98, 92], relief: 1.6,
  },
  coarse: {
    draw: (x, y) => 0.5 * layers(x, y, 8, 6, 60) + 1.5 * lumps(x, y, 13, 0.6, 70) + 1.1 * lumps(x, y, 27, 0.6, 80) + 0.6 * lumps(x, y, 61, 0.5, 90),
    grain: (x, y) => 0.14 * (noise(x * 512, y * 512, 51, 512) - 0.5),
    colour: [116, 109, 101], relief: 1.7,
  },
  rock: {
    draw: (x, y) => {
      // Crestas: el ruido doblado por la mitad deja aristas, como en una roca rota.
      const ridge = (first, seed) => 0.5 - Math.abs(noise(x * first + layers(x, y, 8, 3, seed + 3), y * first + layers(x, y, 8, 3, seed + 6), seed, first) - 0.5) * 2;
      return 0.35 * ridge(4, 100) + 0.3 * ridge(9, 110) + 0.16 * ridge(21, 120) + 0.7 * layers(x, y, 6, 7, 130) + 0.35 * pits(x, y, 37, 0.25, 140);
    },
    grain: (x, y) => 0.12 * (noise(x * 512, y * 512, 52, 512) - 0.5),
    colour: [132, 125, 116], relief: 1.5,
  },
};

const [only, preview] = process.argv.slice(2);
await makeGround(MATERIALS, folder('src/assets/sholem-aleichem'), { only, preview });
