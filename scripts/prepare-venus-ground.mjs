// Crea las texturas del suelo cercano y de las piedras de Venus. Las fotos de las sondas Venera no se usan,
// porque su licencia no está clara: son inventadas, con la descripción del lugar. Suelo oscuro y fino,
// lascas sueltas y roca volcánica en láminas (ver `draw` en scripts/ground-textures.mjs).
// Uso: node scripts/prepare-venus-ground.mjs [fine|coarse|rock|all] [carpeta PNG]
import { makeGround } from './ground-textures.mjs';
import { cells, folder, noise } from './place-files.mjs';

const layers = (x, y, first, count, seed) => {
  let sum = 0;
  for (let k = 0; k < count; k++) sum += (noise(x * first * 2 ** k, y * first * 2 ** k, seed + k, first * 2 ** k) - 0.5) * 0.55 ** k;
  return sum;
};
/** Lascas: celdas con esquinas, cada una a su altura; las de menos de `least` son suelo. */
const chips = (x, y, across, least, seed) => {
  const { first, second, own } = cells(x * across, y * across, seed, across);
  return own < least ? 0 : Math.min(1, (second - first) / 0.12) * (own - least + 0.15);
};
const MATERIALS = {
  fine: {
    draw: (x, y) => 0.35 * layers(x, y, 10, 6, 1) + 0.5 * chips(x, y, 41, 0.72, 10) + 0.4 * chips(x, y, 90, 0.6, 20),
    grain: (x, y) => 0.2 * (noise(x * 512, y * 512, 30, 512) - 0.5),
    colour: [118, 82, 48], relief: 1.4,
  },
  coarse: {
    draw: (x, y) => 0.25 * layers(x, y, 8, 6, 40) + 1.1 * chips(x, y, 11, 0.45, 50) + 0.7 * chips(x, y, 26, 0.35, 60) + 0.35 * chips(x, y, 70, 0.4, 70),
    grain: (x, y) => 0.14 * (noise(x * 512, y * 512, 31, 512) - 0.5),
    colour: [140, 100, 60], relief: 1.7,
  },
  rock: {
    draw: (x, y) => {
      // Láminas: el ruido se corta en niveles y cada borde es un escalón de milímetros.
      const height = 5 * (layers(x, y, 3, 6, 80) + 0.5);
      const whole = Math.floor(height);
      const pores = cells(x * 90, y * 90, 90, 90);
      return 0.28 * (whole + Math.min(1, (height - whole) / 0.12)) + 0.35 * layers(x, y, 16, 6, 100) - (pores.own < 0.25 && pores.first < 0.25 ? 0.25 : 0);
    },
    grain: (x, y) => 0.1 * (noise(x * 512, y * 512, 32, 512) - 0.5) + 0.18 * layers(x, y, 5, 3, 110),
    colour: [158, 116, 72], relief: 1.3,
  },
};

const [only, preview] = process.argv.slice(2);
await makeGround(MATERIALS, folder('src/assets/venera'), { only, preview });
