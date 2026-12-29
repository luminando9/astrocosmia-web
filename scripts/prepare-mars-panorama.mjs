// Prepara la panorámica PIA20840 de Curiosity (ver scripts/download-curiosity.mjs) para src/assets/gale.
// Uso: node scripts/prepare-mars-panorama.mjs
//
// Solo se cambia el tamaño: no se rellena ni se retoca nada. La versión grande va en dos mitades, porque
// muchas gráficas de móvil no admiten imágenes de más de 4096 píxeles.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const source = path('../data-originals/curiosity/PIA20840.jpg');
const [WIDTH, HEIGHT] = [10000, 2848];
const save = async (name, left, width, size) => {
  const { size: bytes } = await sharp(source).extract({ left, top: 0, width, height: HEIGHT })
    .resize(size, Math.round((size * HEIGHT) / width)).webp({ quality: 78 }).toFile(path(`../src/assets/gale/${name}.webp`));
  console.log(`${name}: ${(bytes / 1024).toFixed(0)} kB`);
};
await save('panorama-first', 0, WIDTH / 2, 4096);
await save('panorama-second', WIDTH / 2, WIDTH / 2, 4096);
await save('panorama-small', 0, WIDTH, 4096);
