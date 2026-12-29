// Crea las texturas del suelo cercano y de las piedras de Meteor Crater a partir de fotos de Poly Haven (CC0),
// tomadas en otros lugares (ver scripts/ground-textures.mjs).
// Uso: node scripts/prepare-earth-ground.mjs [fine|coarse|rock|all] [carpeta PNG]
import { makeGround } from './ground-textures.mjs';
import { folder } from './place-files.mjs';

const photo = (name) => `${folder('data-originals/meteor-crater')}${name}.jpg`;
const whole = [[0, 0, 2048, 2048]];
const MATERIALS = {
  fine: { file: photo('dry_ground_rocks'), parts: whole, scale: 0.9, step: 256, overlap: 64, busy: 0, colour: [186, 158, 130], relief: 2.4, shadows: 0.8 },
  coarse: { file: photo('rocky_trail'), parts: whole, scale: 0.8, step: 256, overlap: 64, busy: 0.2, colour: [172, 152, 130], relief: 3, shadows: 0.8 },
  rock: { file: photo('rock_boulder_dry'), parts: whole, scale: 0.8, step: 256, overlap: 64, busy: 0.2, colour: [190, 172, 148], relief: 3, shadows: 0.8 },
};

const [only, preview] = process.argv.slice(2);
await makeGround(MATERIALS, folder('src/assets/meteor-crater'), { only, preview });
