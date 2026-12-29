// Crea las texturas repetibles del suelo cercano a partir de fotos de Curiosity.
// Uso: node scripts/prepare-mars-ground.mjs [sand|gravel|rock|all] [carpeta para ver el resultado en PNG]
//
// Las fotos están en data-originals/curiosity (ver scripts/download-curiosity.mjs). De cada una se toman
// trozos vistos casi desde arriba, y se recosen por donde menos se nota hasta llenar un cuadrado que se
// puede repetir sin bordes. No se dibuja nada que no salga de las fotos, pero el resultado es una
// recreación: ese suelo exacto no existe. El relieve también lo es: se estima con el brillo.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { compress } from './ktx2.mjs';

const source = fileURLToPath(new URL('../data-originals/curiosity/', import.meta.url));
const output = fileURLToPath(new URL('../src/assets/gale/', import.meta.url));
const [only = 'all', preview] = process.argv.slice(2);
const SIZE = 1024;

const SELFIE = 'PIA20844.jpg';
/**
 * `parts`: trozos de foto [izquierda, arriba, ancho, alto]. `step`: píxeles entre dos remiendos, un
 * divisor de SIZE; `overlap`: lo que se montan. `colour`: tono medio, tomado de la panorámica PIA20840.
 * `relief`: fuerza del relieve estimado. `busy`: cuánto se prefieren los trozos con más detalle.
 */
const MATERIALS = {
  sand: {
    parts: [[4230, 3930, 560, 370], [4330, 3870, 480, 240]],
    scale: 0.8, step: 128, overlap: 48, busy: 0, colour: [62, 48, 42], relief: 2.2,
  },
  gravel: {
    parts: [[2612, 3782, 104, 140], [3131, 3520, 165, 105], [3060, 3530, 230, 92]],
    scale: 1.25, step: 64, overlap: 32, busy: 0.8, colour: [80, 61, 52], relief: 3,
  },
  rock: {
    parts: [[2220, 2680, 980, 600], [3865, 3285, 375, 375], [5985, 3335, 375, 365]],
    scale: 0.9, step: 256, overlap: 40, busy: 0.6, colour: [139, 98, 82], relief: 3,
  },
};

/** Números al azar que siempre salen iguales, para obtener siempre las mismas texturas. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un trozo de foto con la luz igualada: sin las zonas claras y oscuras grandes, y con sombras más suaves. */
async function readPart([left, top, width, height], scale) {
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
  const piece = sharp(`${source}${SELFIE}`).extract({ left, top, width, height }).resize(w, h).removeAlpha();
  const png = await piece.png().toBuffer();
  const [data, light] = await Promise.all([
    sharp(png).raw().toBuffer(),
    sharp(png).greyscale().blur(45).toColourspace('b-w').raw().toBuffer(),
  ]);
  const pixels = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const own = Math.max(0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2], 1);
    const even = own / Math.max(light[i], 1);
    const softened = even < 1 ? even ** 0.75 : even ** 0.9;
    for (let c = 0; c < 3; c++) pixels[i * 3 + c] = (data[i * 3 + c] / own) * softened;
  }
  return { pixels, width: w, height: h };
}

const wrap = (value) => ((value % SIZE) + SIZE) % SIZE;

/** Recose trozos en un cuadrado que continúa por el lado contrario. */
function quilt(parts, step, overlap, busy, random) {
  const patch = step + overlap;
  const result = new Float32Array(SIZE * SIZE * 3);
  const filled = new Uint8Array(SIZE * SIZE);
  const usable = parts.filter(({ width, height }) => width > patch && height > patch);
  if (usable.length === 0) throw new Error('Los trozos de foto son más pequeños que un remiendo');
  const used = [];
  const area = usable.map(({ width, height }) => (width - patch) * (height - patch));
  const pick = () => {
    let at = random() * area.reduce((sum, value) => sum + value, 0);
    const index = Math.max(area.findIndex((value) => (at -= value) < 0), 0);
    const part = usable[index];
    const [x, y] = [Math.floor(random() * (part.width - patch)), Math.floor(random() * (part.height - patch))];
    // Repetir un trozo, o uno casi igual, cuesta caro.
    const repeated = used.filter((other) => other.part === part)
      .reduce((sum, other) => sum + Math.exp(-((other.x - x) ** 2 + (other.y - y) ** 2) / (patch * 0.3) ** 2), 0);
    let [sum, squares, count] = [0, 0, 0];
    for (let dy = 0; dy < patch; dy += 5) {
      for (let dx = 0; dx < patch; dx += 5) {
        const value = part.pixels[((y + dy) * part.width + x + dx) * 3];
        sum += value;
        squares += value * value;
        count++;
      }
    }
    const detail = Math.sqrt(Math.max(squares / count - (sum / count) ** 2, 1e-6));
    return { part, x, y, penalty: (1 + 1.5 * repeated) / detail ** busy };
  };
  const difference = ({ part, x, y }, left, top, dx, dy) => {
    const [to, from] = [(wrap(top + dy) * SIZE + wrap(left + dx)) * 3, ((y + dy) * part.width + x + dx) * 3];
    let sum = 0;
    for (let c = 0; c < 3; c++) sum += (result[to + c] - part.pixels[from + c]) ** 2;
    return sum;
  };
  const isFilled = (left, top, dx, dy) => filled[wrap(top + dy) * SIZE + wrap(left + dx)] === 1;

  for (let top = 0; top < SIZE; top += step) {
    for (let left = 0; left < SIZE; left += step) {
      let best = null;
      for (let attempt = 0; attempt < 240; attempt++) {
        const candidate = pick();
        let [cost, count] = [0, 0];
        for (let dy = 0; dy < patch; dy += 4) {
          for (let dx = 0; dx < patch; dx += 4) {
            if (!isFilled(left, top, dx, dy)) continue;
            cost += difference(candidate, left, top, dx, dy);
            count++;
          }
        }
        cost = (count === 0 ? 1 : cost / count + 0.002) * candidate.penalty;
        if (!best || cost < best.cost) best = { ...candidate, cost };
      }
      used.push(best);
      // Por cada lado con vecino se busca el corte menos visible; dentro de los cortes va lo nuevo.
      const middle = patch >> 1;
      const cutFrom = (cell, busy) => {
        if (!busy) return null;
        const cost = new Float32Array(patch * overlap);
        for (let along = 0; along < patch; along++) {
          for (let across = 0; across < overlap; across++) {
            const [dx, dy] = cell(along, across);
            const above = along === 0 ? 0 : Math.min(
              cost[(along - 1) * overlap + across],
              across > 0 ? cost[(along - 1) * overlap + across - 1] : Infinity,
              across < overlap - 1 ? cost[(along - 1) * overlap + across + 1] : Infinity,
            );
            cost[along * overlap + across] = above + difference(best, left, top, dx, dy);
          }
        }
        const cut = new Int16Array(patch);
        for (let along = patch - 1; along >= 0; along--) {
          const [low, high] = along === patch - 1 ? [0, overlap - 1] : [Math.max(cut[along + 1] - 1, 0), Math.min(cut[along + 1] + 1, overlap - 1)];
          let lowest = low;
          for (let across = low; across <= high; across++) {
            if (cost[along * overlap + across] < cost[along * overlap + lowest]) lowest = across;
          }
          cut[along] = lowest;
        }
        return cut;
      };
      const last = patch - 1;
      const cuts = [
        cutFrom((along, across) => [across, along], isFilled(left, top, 0, middle)),
        cutFrom((along, across) => [last - across, along], isFilled(left, top, last, middle)),
        cutFrom((along, across) => [along, across], isFilled(left, top, middle, 0)),
        cutFrom((along, across) => [along, last - across], isFilled(left, top, middle, last)),
      ];
      for (let dy = 0; dy < patch; dy++) {
        for (let dx = 0; dx < patch; dx++) {
          const inside = Math.min(
            cuts[0] ? dx - cuts[0][dy] : Infinity,
            cuts[1] ? last - dx - cuts[1][dy] : Infinity,
            cuts[2] ? dy - cuts[2][dx] : Infinity,
            cuts[3] ? last - dy - cuts[3][dx] : Infinity,
          );
          const to = wrap(top + dy) * SIZE + wrap(left + dx);
          const share = filled[to] ? Math.min(Math.max((inside + 3) / 6, 0), 1) : 1;
          const from = ((best.y + dy) * best.part.width + best.x + dx) * 3;
          for (let c = 0; c < 3; c++) {
            result[to * 3 + c] += (best.part.pixels[from + c] - result[to * 3 + c]) * share;
          }
          filled[to] = 1;
        }
      }
    }
  }
  return result;
}

/** Desenfoque que continúa por el lado contrario. */
function blur(values, radius) {
  const kernel = Array.from({ length: radius * 6 + 1 }, (_, i) => Math.exp(-((i - radius * 3) ** 2) / (2 * radius ** 2)));
  const total = kernel.reduce((sum, value) => sum + value, 0);
  const pass = (input, at) => {
    const blurred = new Float32Array(input.length);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let sum = 0;
        for (let k = 0; k < kernel.length; k++) sum += kernel[k] * input[at(x, y, k - radius * 3)];
        blurred[y * SIZE + x] = sum / total;
      }
    }
    return blurred;
  };
  return pass(pass(values, (x, y, d) => y * SIZE + wrap(x + d)), (x, y, d) => wrap(y + d) * SIZE + x);
}

/** Pone el tono medio pedido y calcula el relieve: lo oscuro, como las grietas, queda más hondo. */
function finish(pixels, colour, relief) {
  const count = SIZE * SIZE;
  const mean = [0, 1, 2].map((c) => pixels.reduce((sum, value, i) => (i % 3 === c ? sum + value : sum), 0) / count);
  const light = Float32Array.from({ length: count }, (_, i) => (pixels[i * 3] + pixels[i * 3 + 1] + pixels[i * 3 + 2]) / 3);
  const wide = blur(light, 24);
  const fine = blur(light, 1);
  const medium = blur(light, 5);
  const height = Float32Array.from(light, (_, i) => 0.55 * (fine[i] - medium[i]) + 1.6 * (medium[i] - wide[i]));
  const image = Buffer.alloc(count * 3);
  const normal = Buffer.alloc(count * 3);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      // Sin las manchas grandes, que delatarían la repetición.
      const even = 1 + 0.75 * (light[i] / wide[i] - 1);
      for (let c = 0; c < 3; c++) {
        const own = pixels[i * 3 + c] / light[i] / (mean[c] / ((mean[0] + mean[1] + mean[2]) / 3));
        image[i * 3 + c] = Math.min(255, Math.max(0, Math.round(colour[c] * even * (0.4 + 0.6 * own))));
      }
      const at = (dx, dy) => height[wrap(y + dy) * SIZE + wrap(x + dx)];
      // Verde hacia arriba de la imagen, como en las demás texturas de relieve.
      const [nx, ny] = [(at(-1, 0) - at(1, 0)) * relief * 4, (at(0, 1) - at(0, -1)) * relief * 4];
      const length = Math.hypot(nx, ny, 1);
      normal.set([nx, ny, 1].map((value) => Math.round((value / length) * 127.5 + 127.5)), i * 3);
    }
  }
  return { image, normal };
}

async function save(name, pixels, isNormal) {
  const image = sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 3 } });
  const png = await image.png().toBuffer();
  if (preview) await writeFile(`${preview}/${name}.png`, png);
  const file = await compress(png, isNormal ? 'normal' : 'colour', isNormal ? 200 : 180);
  await writeFile(`${output}${name}.ktx2`, file);
  console.log(`${name}: ${(file.length / 1024).toFixed(0)} kB`);
}

await mkdir(output, { recursive: true });
for (const [name, { parts, scale, step, overlap, busy, colour, relief }] of Object.entries(MATERIALS)) {
  if (only !== 'all' && only !== name) continue;
  const pieces = await Promise.all(parts.map((part) => readPart(part, scale)));
  const { image, normal } = finish(quilt(pieces, step, overlap, busy, createRandom(7)), colour, relief);
  await save(name, image, false);
  await save(`${name}-normal`, normal, true);
}
