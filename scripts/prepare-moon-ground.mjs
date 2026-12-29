// Crea las texturas repetibles del suelo cercano y de las piedras de la Luna a partir de fotos de las
// misiones Apolo (ver scripts/ground-textures.mjs). Uso: node scripts/prepare-moon-ground.mjs [fine|coarse|rock|all] [carpeta PNG]
//
// - fine: regolito fino, AS11-40-5878 (Apolo 11), sin la huella.
// - coarse: terrones de regolito, AS15-88-11894 (Apolo 15, Hadley).
// - rock: un bloque, AS17-137-20910 (Apolo 17).
// Los trozos evitan las cruces de la cámara. El tono medio es neutro: el brillo se ajusta al dibujar.
import { fileURLToPath } from 'node:url';
import { makeGround } from './ground-textures.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const photo = (name) => path(`../data-originals/hadley/${name}.jpg`);
const MATERIALS = {
  fine: {
    file: photo('as11-40-5878'),
    parts: [[480, 2030, 680, 440], [1500, 2790, 420, 540], [480, 2790, 680, 640], [1240, 2030, 560, 660]],
    scale: 0.5, step: 128, overlap: 48, busy: 0, colour: [112, 109, 104], relief: 2.2, shadows: 0.4, neutral: true,
  },
  coarse: {
    file: photo('as15-88-11894'),
    parts: [[490, 2760, 670, 670], [20, 2760, 400, 670], [1240, 2760, 400, 670]],
    scale: 0.8, step: 128, overlap: 48, busy: 0.5, colour: [120, 117, 112], relief: 3, shadows: 0.5, neutral: true,
  },
  rock: {
    file: photo('as17-137-20910'),
    parts: [[1240, 2760, 670, 660], [1980, 2760, 660, 660]],
    scale: 0.9, step: 256, overlap: 64, busy: 0.4, colour: [140, 137, 131], relief: 3, shadows: 0.6, neutral: true,
  },
};

const [only, preview] = process.argv.slice(2);
await makeGround(MATERIALS, path('../src/assets/hadley/'), { only, preview });
