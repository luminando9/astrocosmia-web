/** Lado de la textura, en píxeles. */
export const NOISE_SIZE = 512;

/** Azar repetible entre 0 y 1 para una casilla. */
function random(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Dibujo de las nubes, inventado, que se repite sin costuras. Rojo: altura de los bultos. Verde: detalle fino.
 * Azul: jirones. Alfa: dónde hay nubes y dónde claros.
 */
export function createCloudNoise(size = NOISE_SIZE): Uint8Array {
  const smooth = (t: number): number => t * t * (3 - 2 * t);
  const wrap = (i: number, cells: number): number => ((i % cells) + cells) % cells;
  const value = (u: number, v: number, cells: number, seed: number): number => {
    const [x, y] = [u * cells, v * cells];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [s, t] = [smooth(x - i), smooth(y - j)];
    const corner = (a: number, b: number): number => random(wrap(i + a, cells), wrap(j + b, cells), seed);
    const [top, bottom] = [corner(0, 0) + (corner(1, 0) - corner(0, 0)) * s, corner(0, 1) + (corner(1, 1) - corner(0, 1)) * s];
    return top + (bottom - top) * t;
  };
  /** Bultos redondos: 1 en el centro de cada uno y 0 lejos. */
  const bumps = (u: number, v: number, cells: number, seed: number): number => {
    const [x, y] = [u * cells, v * cells];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    let nearest = 2;
    for (let a = i - 1; a <= i + 1; a++) {
      for (let b = j - 1; b <= j + 1; b++) {
        const [cx, cy] = [wrap(a, cells), wrap(b, cells)];
        nearest = Math.min(nearest, (a + random(cx, cy, seed) - x) ** 2 + (b + random(cx, cy, seed + 1) - y) ** 2);
      }
    }
    return 1 - Math.min(1, Math.sqrt(nearest));
  };
  const layered = (u: number, v: number, cells: number, octaves: number, seed: number): number => {
    let [sum, share, total] = [0, 1, 0];
    for (let k = 0; k < octaves; k++) {
      sum += share * value(u, v, cells * 2 ** k, seed + k);
      total += share;
      share *= 0.5;
    }
    return sum / total;
  };

  const channels = [0, 1, 2, 3].map(() => new Float32Array(size * size));
  const [red, green, blue, alpha] = channels as [Float32Array, Float32Array, Float32Array, Float32Array];
  for (let i = 0; i < size * size; i++) {
    let [u, v] = [(i % size) / size, Math.floor(i / size) / size];
    alpha[i] = layered(u, v, 4, 5, 40);
    // Se tuerce un poco el dibujo, para que no se note la cuadrícula.
    const [turnU, turnV] = [value(u, v, 6, 50) - 0.5, value(u, v, 6, 51) - 0.5];
    u += 0.07 * turnU;
    v += 0.07 * turnV;
    red[i] = 0.55 * bumps(u, v, 7, 10) + 0.25 * bumps(u, v, 17, 12) + 0.12 * bumps(u, v, 41, 14) + 0.25 * layered(u, v, 5, 4, 20);
    green[i] = 0.6 * layered(u, v, 16, 4, 30) + 0.4 * bumps(u, v, 32, 16);
    blue[i] = 1 - Math.abs(layered(u + 0.1 * turnV, v, 8, 5, 60) * 2 - 1);
  }
  const data = new Uint8Array(size * size * 4);
  channels.forEach((channel, c) => {
    let [low, high] = [Infinity, -Infinity];
    for (const x of channel) [low, high] = [Math.min(low, x), Math.max(high, x)];
    for (const [i, x] of channel.entries()) data[4 * i + c] = Math.round((255 * (x - low)) / (high - low));
  });
  return data;
}
