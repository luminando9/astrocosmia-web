// Crea las texturas repetibles del suelo cercano de Marte a partir de una foto de Curiosity (ver
// scripts/ground-textures.mjs). El tono medio se toma de la panorámica PIA20840.
// Uso: node scripts/prepare-mars-ground.mjs [sand|gravel|rock|all] [carpeta para ver el resultado en PNG]
import { fileURLToPath } from 'node:url';
import { makeGround } from './ground-textures.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const SELFIE = path('../data-originals/curiosity/PIA20844.jpg');
const MATERIALS = {
  sand: {
    file: SELFIE,
    parts: [[4230, 3930, 560, 370], [4330, 3870, 480, 240]],
    scale: 0.8, step: 128, overlap: 48, busy: 0, colour: [62, 48, 42], relief: 2.2,
  },
  gravel: {
    file: SELFIE,
    parts: [[2612, 3782, 104, 140], [3131, 3520, 165, 105], [3060, 3530, 230, 92]],
    scale: 1.25, step: 64, overlap: 32, busy: 0.8, colour: [80, 61, 52], relief: 3,
  },
  rock: {
    file: SELFIE,
    parts: [[2220, 2680, 980, 600], [3865, 3285, 375, 375], [5985, 3335, 375, 365]],
    scale: 0.9, step: 256, overlap: 40, busy: 0.6, colour: [139, 98, 82], relief: 3,
  },
};

const [only, preview] = process.argv.slice(2);
await makeGround(MATERIALS, path('../src/assets/gale/'), { only, preview });
