// Crea las texturas del suelo cercano y de las piedras de Fobos, Deimos, Mimas, Tetis, Dione, Rea, Jápeto, Miranda,
// Ariel, Umbriel, Titania, Oberón, Tritón, Plutón y Caronte. Son inventadas: nadie ha fotografiado esos suelos de
// cerca. Los tonos son ilustrativos.
// Uso: node scripts/prepare-small-worlds-ground.mjs [astro|all] [fine|coarse|rock|all] [carpeta PNG]
import { makeGround } from './ground-textures.mjs';
import { blocks, layers, lumps, pebbles, pits, ridge } from './invented-ground.mjs';
import { folder, noise } from './place-files.mjs';

const speckle = (size, seed) => (x, y) => size * (noise(x * 512, y * 512, seed, 512) - 0.5);
const WORLDS = {
  // Polvo casi negro y rojizo, terrones y bloques de roca oscura.
  phobos: {
    fine: { draw: (x, y) => 0.55 * layers(x, y, 6, 7, 4000) + 0.7 * lumps(x, y, 43, 0.3, 4010) + 0.5 * pits(x, y, 17, 0.35, 4020), grain: speckle(0.17, 4030), colour: [92, 84, 76], relief: 1.4 },
    coarse: { draw: (x, y) => 0.5 * layers(x, y, 8, 6, 4040) + 1.2 * lumps(x, y, 15, 0.6, 4050) + 0.9 * lumps(x, y, 37, 0.6, 4060), grain: speckle(0.15, 4070), colour: [84, 76, 69], relief: 1.7 },
    rock: { draw: (x, y) => 0.5 * ridge(x, y, 6, 4080) + 0.4 * ridge(x, y, 15, 4090) + 0.6 * layers(x, y, 6, 7, 4100), grain: speckle(0.12, 4110), colour: [104, 95, 86], relief: 1.6 },
  },
  // Polvo fino y liso que lo cubre casi todo, algo más claro que en Fobos.
  deimos: {
    fine: { draw: (x, y) => 0.35 * layers(x, y, 5, 7, 4120) + 0.25 * lumps(x, y, 81, 0.25, 4130), grain: speckle(0.16, 4140), colour: [118, 106, 93], relief: 1.1 },
    coarse: { draw: (x, y) => 0.45 * layers(x, y, 6, 6, 4150) + 0.8 * lumps(x, y, 25, 0.35, 4160) + 0.5 * lumps(x, y, 57, 0.4, 4170), grain: speckle(0.15, 4180), colour: [110, 98, 86], relief: 1.3 },
    rock: { draw: (x, y) => 0.35 * ridge(x, y, 5, 4190) + 0.7 * layers(x, y, 5, 7, 4200) + 0.5 * pits(x, y, 27, 0.4, 4210), grain: speckle(0.12, 4220), colour: [126, 115, 102], relief: 1.4 },
  },
  // Hielo molido por los impactos, terrones de hielo y bloques.
  mimas: {
    fine: { draw: (x, y) => 0.5 * layers(x, y, 7, 7, 4230) + 0.45 * pits(x, y, 19, 0.45, 4240) + 0.3 * lumps(x, y, 63, 0.3, 4250), grain: speckle(0.1, 4260), colour: [186, 187, 188], relief: 1.3 },
    coarse: { draw: (x, y) => 0.4 * layers(x, y, 9, 6, 4270) + 1.0 * lumps(x, y, 19, 0.6, 4280) + 0.6 * blocks(x, y, 41, 4290, 0.2), grain: speckle(0.1, 4300), colour: [176, 178, 180], relief: 1.6 },
    rock: { draw: (x, y) => 0.6 * blocks(x, y, 7, 4310, 0.07) + 0.3 * ridge(x, y, 19, 4320) + 0.4 * layers(x, y, 6, 7, 4330), grain: speckle(0.08, 4340), colour: [194, 197, 200], relief: 1.5 },
  },
  // Escarcha muy clara y lisa, costra de hielo y hielo gastado.
  tethys: {
    fine: { draw: (x, y) => 0.4 * layers(x, y, 5, 7, 4350) + 0.25 * pits(x, y, 29, 0.3, 4360), grain: speckle(0.08, 4370), colour: [206, 206, 202], relief: 1.1 },
    coarse: { draw: (x, y) => 0.5 * layers(x, y, 8, 6, 4380) + 0.6 * blocks(x, y, 21, 4390, 0.22) + 0.5 * lumps(x, y, 45, 0.4, 4400), grain: speckle(0.08, 4410), colour: [198, 199, 196], relief: 1.4 },
    rock: { draw: (x, y) => 0.45 * ridge(x, y, 7, 4420) + 0.5 * layers(x, y, 5, 7, 4430) + 0.5 * pits(x, y, 23, 0.35, 4440), grain: speckle(0.07, 4450), colour: [190, 195, 197], relief: 1.4 },
  },
  // Hielo cubierto de polvo gris, terrones y hielo limpio y rayado de los acantilados.
  dione: {
    fine: { draw: (x, y) => 0.5 * layers(x, y, 6, 7, 4460) + 0.45 * lumps(x, y, 53, 0.3, 4470) + 0.35 * pits(x, y, 15, 0.3, 4480), grain: speckle(0.13, 4490), colour: [150, 148, 144], relief: 1.3 },
    coarse: { draw: (x, y) => 0.5 * layers(x, y, 7, 6, 4500) + 1.0 * lumps(x, y, 21, 0.55, 4510) + 0.6 * lumps(x, y, 49, 0.5, 4520), grain: speckle(0.12, 4530), colour: [142, 140, 136], relief: 1.5 },
    rock: { draw: (x, y) => 0.7 * ridge(x, y, 4, 4540) * (1 + ridge(x, y, 27, 4550)) + 0.35 * layers(x, y, 5, 7, 4560), grain: speckle(0.07, 4570), colour: [208, 212, 215], relief: 1.4 },
  },
  // Hielo viejo y machacado, cascotes y bloques de aristas gastadas.
  rhea: {
    fine: { draw: (x, y) => 0.6 * layers(x, y, 8, 7, 4580) + 0.55 * lumps(x, y, 37, 0.35, 4590) + 0.5 * pits(x, y, 13, 0.4, 4600), grain: speckle(0.13, 4610), colour: [168, 164, 157], relief: 1.4 },
    coarse: { draw: (x, y) => 0.7 * blocks(x, y, 17, 4620, 0.18) + 0.8 * lumps(x, y, 35, 0.55, 4630) + 0.35 * layers(x, y, 8, 6, 4640), grain: speckle(0.11, 4650), colour: [158, 155, 149], relief: 1.7 },
    rock: { draw: (x, y) => 0.55 * blocks(x, y, 4, 4660, 0.05) + 0.4 * ridge(x, y, 13, 4670) + 0.5 * layers(x, y, 7, 7, 4680), grain: speckle(0.09, 4690), colour: [178, 175, 169], relief: 1.6 },
  },
  // Capa de polvo pardo y muy oscuro, grumos y costra con hielo debajo.
  iapetus: {
    fine: { draw: (x, y) => 0.4 * layers(x, y, 5, 7, 4700) + 0.35 * lumps(x, y, 59, 0.25, 4710) + 0.3 * pits(x, y, 21, 0.25, 4720), grain: speckle(0.2, 4730), colour: [74, 60, 48], relief: 1.2 },
    coarse: { draw: (x, y) => 0.55 * layers(x, y, 7, 6, 4740) + 0.9 * lumps(x, y, 23, 0.5, 4750) + 0.5 * pits(x, y, 47, 0.4, 4760), grain: speckle(0.18, 4770), colour: [82, 67, 54], relief: 1.5 },
    rock: { draw: (x, y) => 0.5 * blocks(x, y, 6, 4780, 0.08) + 0.6 * layers(x, y, 6, 7, 4790) + 0.4 * pits(x, y, 31, 0.4, 4800), grain: speckle(0.13, 4810), colour: [96, 80, 66], relief: 1.5 },
  },
  // Escarcha gris, hielo roto en trozos y placas con surcos.
  miranda: {
    fine: { draw: (x, y) => 0.5 * layers(x, y, 6, 7, 4820) + 0.35 * lumps(x, y, 47, 0.3, 4830), grain: speckle(0.12, 4840), colour: [146, 148, 150], relief: 1.2 },
    coarse: { draw: (x, y) => 0.8 * blocks(x, y, 13, 4850, 0.17) + 0.6 * blocks(x, y, 29, 4860, 0.2) + 0.3 * layers(x, y, 8, 6, 4870), grain: speckle(0.1, 4880), colour: [138, 141, 144], relief: 1.7 },
    rock: { draw: (x, y) => 0.6 * ridge(x, y, 3, 4890) + 0.45 * ridge(x, y, 8, 4900) + 0.4 * layers(x, y, 5, 7, 4910), grain: speckle(0.09, 4920), colour: [160, 163, 166], relief: 1.6 },
  },
  // Hielo claro y liso, costra agrietada y hielo que fluyó.
  ariel: {
    fine: { draw: (x, y) => 0.45 * layers(x, y, 4, 7, 4930) + 0.2 * ridge(x, y, 11, 4940), grain: speckle(0.1, 4950), colour: [172, 168, 162], relief: 1.1 },
    coarse: { draw: (x, y) => 0.6 * blocks(x, y, 11, 4960, 0.1) + 0.4 * layers(x, y, 9, 6, 4970) + 0.5 * lumps(x, y, 43, 0.4, 4980), grain: speckle(0.1, 4990), colour: [164, 160, 155], relief: 1.4 },
    rock: { draw: (x, y) => 0.4 * ridge(x, y, 4, 5000) + 0.35 * layers(x, y, 4, 7, 5010) + 0.3 * blocks(x, y, 9, 5020, 0.05), grain: speckle(0.08, 5030), colour: [182, 179, 174], relief: 1.4 },
  },
  // Polvo oscuro y mate, terrones y bloques cubiertos de polvo.
  umbriel: {
    fine: { draw: (x, y) => 0.55 * layers(x, y, 7, 7, 5040) + 0.5 * lumps(x, y, 41, 0.3, 5050) + 0.45 * pits(x, y, 12, 0.35, 5060), grain: speckle(0.17, 5070), colour: [88, 88, 91], relief: 1.3 },
    coarse: { draw: (x, y) => 0.5 * layers(x, y, 7, 6, 5080) + 1.1 * lumps(x, y, 18, 0.6, 5090) + 0.7 * pits(x, y, 33, 0.5, 5100), grain: speckle(0.15, 5110), colour: [80, 80, 84], relief: 1.6 },
    rock: { draw: (x, y) => 0.5 * blocks(x, y, 5, 5120, 0.07) + 0.4 * ridge(x, y, 21, 5130) + 0.6 * layers(x, y, 7, 7, 5140), grain: speckle(0.12, 5150), colour: [102, 102, 106], relief: 1.6 },
  },
  // Escarcha gris rosada, gravilla de hielo y roca helada con fracturas.
  titania: {
    fine: { draw: (x, y) => 0.5 * layers(x, y, 6, 7, 5160) + 0.4 * lumps(x, y, 69, 0.35, 5170) + 0.3 * pits(x, y, 18, 0.3, 5180), grain: speckle(0.13, 5190), colour: [140, 132, 126], relief: 1.3 },
    coarse: { draw: (x, y) => 0.45 * pebbles(x, y, 19, 0.5, 5200) + 0.4 * lumps(x, y, 41, 0.6, 5210) + 0.45 * layers(x, y, 7, 6, 5220), grain: speckle(0.12, 5230), colour: [132, 124, 118], relief: 1.6 },
    rock: { draw: (x, y) => 0.65 * blocks(x, y, 8, 5240, 0.09) + 0.35 * ridge(x, y, 12, 5250) + 0.45 * layers(x, y, 5, 7, 5260), grain: speckle(0.1, 5270), colour: [154, 146, 140], relief: 1.6 },
  },
  // Polvo rojizo y oscuro, terrones y hielo sucio y picado.
  oberon: {
    fine: { draw: (x, y) => 0.55 * layers(x, y, 5, 7, 5280) + 0.6 * pits(x, y, 16, 0.4, 5290) + 0.3 * lumps(x, y, 61, 0.3, 5300), grain: speckle(0.16, 5310), colour: [114, 100, 92], relief: 1.4 },
    coarse: { draw: (x, y) => 0.55 * layers(x, y, 8, 6, 5320) + 1.0 * lumps(x, y, 16, 0.5, 5330) + 0.6 * lumps(x, y, 51, 0.6, 5340), grain: speckle(0.15, 5350), colour: [106, 93, 85], relief: 1.6 },
    rock: { draw: (x, y) => 0.4 * ridge(x, y, 6, 5360) + 0.65 * layers(x, y, 5, 7, 5370) + 0.75 * pits(x, y, 21, 0.5, 5380), grain: speckle(0.11, 5390), colour: [130, 117, 108], relief: 1.7 },
  },
  // Escarcha de nitrógeno algo rosada, costra picada y hielo liso con surcos.
  triton: {
    fine: { draw: (x, y) => 0.4 * layers(x, y, 4, 7, 5400) + 0.2 * ridge(x, y, 8, 5410) + 0.2 * pits(x, y, 35, 0.3, 5420), grain: speckle(0.08, 5430), colour: [198, 184, 176], relief: 1.1 },
    coarse: { draw: (x, y) => 0.45 * layers(x, y, 7, 6, 5440) + 0.9 * pits(x, y, 18, 0.6, 5450) + 0.5 * pits(x, y, 39, 0.5, 5460), grain: speckle(0.09, 5470), colour: [188, 174, 166], relief: 1.5 },
    rock: { draw: (x, y) => 0.5 * ridge(x, y, 5, 5480) + 0.3 * blocks(x, y, 7, 5490, 0.04) + 0.35 * layers(x, y, 4, 7, 5500), grain: speckle(0.07, 5510), colour: [204, 193, 187], relief: 1.4 },
  },
  // Hielo de nitrógeno en granos, hoyos de sublimación y crestas afiladas.
  pluto: {
    fine: { draw: (x, y) => 0.45 * layers(x, y, 5, 7, 5520) + 0.3 * pebbles(x, y, 57, 0.6, 5530), grain: speckle(0.07, 5540), colour: [214, 200, 180], relief: 1.2 },
    coarse: { draw: (x, y) => 0.4 * layers(x, y, 6, 6, 5550) + 1.0 * pits(x, y, 13, 0.7, 5560) + 0.6 * pits(x, y, 29, 0.6, 5570), grain: speckle(0.08, 5580), colour: [204, 189, 168], relief: 1.7 },
    rock: { draw: (x, y) => 0.6 * ridge(x, y, 7, 5590) + 0.35 * ridge(x, y, 17, 5600) + 0.4 * layers(x, y, 5, 7, 5610), grain: speckle(0.07, 5620), colour: [222, 211, 194], relief: 1.6 },
  },
  // Hielo de agua gris, trozos sueltos y placas agrietadas.
  charon: {
    fine: { draw: (x, y) => 0.5 * layers(x, y, 7, 7, 5630) + 0.4 * lumps(x, y, 45, 0.3, 5640) + 0.35 * pits(x, y, 14, 0.25, 5650), grain: speckle(0.12, 5660), colour: [136, 136, 134], relief: 1.3 },
    coarse: { draw: (x, y) => 0.7 * blocks(x, y, 19, 5670, 0.2) + 0.7 * lumps(x, y, 31, 0.5, 5680) + 0.35 * layers(x, y, 8, 6, 5690), grain: speckle(0.11, 5700), colour: [128, 128, 127], relief: 1.6 },
    rock: { draw: (x, y) => 0.6 * blocks(x, y, 5, 5710, 0.06) + 0.25 * blocks(x, y, 14, 5720, 0.08) + 0.45 * layers(x, y, 6, 7, 5730), grain: speckle(0.09, 5740), colour: [150, 150, 149], relief: 1.5 },
  },
};

const [world = 'all', only = 'all', preview] = process.argv.slice(2);
for (const [id, materials] of Object.entries(WORLDS)) {
  if (world === 'all' || world === id) await makeGround(materials, folder(`src/assets/${id}-ground`), { only, preview: preview && `${preview}/${id}` });
}
