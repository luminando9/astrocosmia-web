// Crea las texturas del suelo cercano y de las piedras de Ío, Europa, Ganímedes, Calisto, Encélado y Titán.
// Son inventadas: solo hay fotos a ras de suelo de Titán, y su licencia no está clara. Los tonos son ilustrativos.
// Uso: node scripts/prepare-outer-moons-ground.mjs [luna|all] [fine|coarse|rock|all] [carpeta PNG]
import { makeGround } from './ground-textures.mjs';
import { blocks, layers, lumps, pebbles, pits, ridge } from './invented-ground.mjs';
import { folder, noise } from './place-files.mjs';

const speckle = (size, seed) => (x, y) => size * (noise(x * 512, y * 512, seed, 512) - 0.5);
const MOONS = {
  // Escarcha y polvo de azufre, costra rugosa y lava.
  io: ['io-plain', {
    fine: { draw: (x, y) => 0.7 * layers(x, y, 5, 7, 201) + 0.35 * lumps(x, y, 71, 0.3, 210), grain: speckle(0.14, 215), colour: [208, 190, 128], relief: 1.2 },
    coarse: { draw: (x, y) => 0.5 * ridge(x, y, 14, 220) + 0.35 * ridge(x, y, 31, 230) + 0.6 * layers(x, y, 9, 6, 240) + 0.8 * pits(x, y, 23, 0.5, 245), grain: speckle(0.14, 249), colour: [178, 156, 98], relief: 1.7 },
    rock: { draw: (x, y) => 0.6 * blocks(x, y, 7, 250) + 0.35 * ridge(x, y, 17, 260) + 0.6 * layers(x, y, 7, 7, 270) + 0.6 * pits(x, y, 41, 0.4, 280), grain: speckle(0.12, 289), colour: [112, 94, 66], relief: 1.6 },
  }],
  // Escarcha, trozos de hielo y hielo agrietado.
  europa: ['yelland', {
    fine: { draw: (x, y) => 0.45 * layers(x, y, 6, 7, 301) + 0.3 * lumps(x, y, 83, 0.4, 305) + 0.3 * lumps(x, y, 31, 0.2, 307), grain: speckle(0.12, 309), colour: [190, 194, 194], relief: 1.2 },
    coarse: { draw: (x, y) => 0.7 * blocks(x, y, 15, 310, 0.16) + 0.5 * blocks(x, y, 34, 320, 0.2) + 0.3 * layers(x, y, 8, 6, 330), grain: speckle(0.1, 339), colour: [178, 178, 174], relief: 1.6 },
    rock: { draw: (x, y) => 0.55 * blocks(x, y, 5, 340, 0.05) + 0.3 * ridge(x, y, 11, 350) + 0.35 * layers(x, y, 5, 7, 360), grain: speckle(0.07, 369), colour: [198, 204, 206], relief: 1.4 },
  }],
  // Polvo helado y sucio, terrones y hielo con polvo.
  ganymede: ['harpagia', {
    fine: { draw: (x, y) => 0.6 * layers(x, y, 7, 7, 401) + 0.6 * lumps(x, y, 49, 0.25, 410) + 0.5 * pits(x, y, 11, 0.3, 420), grain: speckle(0.16, 429), colour: [134, 126, 114], relief: 1.4 },
    coarse: { draw: (x, y) => 0.5 * layers(x, y, 8, 6, 430) + 1.2 * lumps(x, y, 17, 0.65, 440) + 0.9 * lumps(x, y, 39, 0.6, 450), grain: speckle(0.14, 459), colour: [148, 140, 128], relief: 1.6 },
    rock: { draw: (x, y) => 0.5 * blocks(x, y, 6, 460, 0.07) + 0.35 * ridge(x, y, 9, 470) + 0.6 * layers(x, y, 6, 7, 480), grain: speckle(0.12, 489), colour: [172, 166, 156], relief: 1.5 },
  }],
  // Polvo oscuro y muy suave, terrones blandos y hielo picado.
  callisto: ['asgard', {
    fine: { draw: (x, y) => 0.4 * layers(x, y, 5, 7, 501) + 0.3 * lumps(x, y, 67, 0.2, 510) + 0.35 * pits(x, y, 13, 0.25, 520), grain: speckle(0.18, 529), colour: [86, 76, 66], relief: 1.2 },
    coarse: { draw: (x, y) => 0.6 * layers(x, y, 7, 6, 530) + 0.9 * lumps(x, y, 21, 0.5, 540) + 0.7 * lumps(x, y, 47, 0.5, 550), grain: speckle(0.16, 559), colour: [98, 88, 77], relief: 1.4 },
    rock: { draw: (x, y) => 0.4 * ridge(x, y, 5, 560) + 0.35 * ridge(x, y, 13, 570) + 0.6 * layers(x, y, 6, 7, 580) + 0.8 * pits(x, y, 19, 0.45, 590), grain: speckle(0.1, 599), colour: [188, 182, 172], relief: 1.7 },
  }],
  // Nieve fina que cae de los chorros, nieve apelmazada y hielo.
  enceladus: ['south-valley', {
    fine: { draw: (x, y) => 0.4 * layers(x, y, 4, 7, 601) + 0.12 * ridge(x, y, 9, 605), grain: speckle(0.07, 609), colour: [212, 216, 220], relief: 1.1 },
    coarse: { draw: (x, y) => 0.45 * layers(x, y, 7, 6, 610) + 0.9 * lumps(x, y, 14, 0.6, 620) + 0.6 * lumps(x, y, 33, 0.5, 630), grain: speckle(0.07, 639), colour: [204, 209, 214], relief: 1.4 },
    rock: { draw: (x, y) => 0.6 * blocks(x, y, 6, 640, 0.06) + 0.25 * ridge(x, y, 15, 650) + 0.3 * layers(x, y, 5, 7, 660), grain: speckle(0.06, 669), colour: [196, 206, 214], relief: 1.4 },
  }],
  // Arena húmeda, cantos rodados de hielo y hielo gastado.
  titan: ['huygens', {
    fine: { draw: (x, y) => 0.45 * layers(x, y, 5, 7, 701) + 0.4 * lumps(x, y, 73, 0.2, 710), grain: speckle(0.16, 719), colour: [112, 74, 36], relief: 1.2 },
    coarse: { draw: (x, y) => 0.5 * pebbles(x, y, 13, 0.55, 720) + 0.28 * pebbles(x, y, 31, 0.6, 730) + 0.35 * layers(x, y, 6, 7, 740), grain: speckle(0.12, 749), colour: [134, 92, 48], relief: 1.8 },
    rock: { draw: (x, y) => 0.45 * ridge(x, y, 5, 750) + 0.6 * layers(x, y, 5, 7, 760) + 0.5 * pits(x, y, 17, 0.4, 770), grain: speckle(0.1, 779), colour: [158, 112, 62], relief: 1.4 },
  }],
};

const [moon = 'all', only = 'all', preview] = process.argv.slice(2);
for (const [id, [name, materials]] of Object.entries(MOONS)) {
  if (moon === 'all' || moon === id) await makeGround(materials, folder(`src/assets/${name}`), { only, preview: preview && `${preview}/${id}` });
}
