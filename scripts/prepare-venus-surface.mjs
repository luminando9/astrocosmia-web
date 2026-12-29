// Prepara los archivos de src/assets/venera a partir de la altimetría de scripts/download-venus.mjs.
// Uso: node scripts/prepare-venus-surface.mjs
//
// Solo es real la pendiente general: un punto cada 4,6 km. A esa escala no se ve ninguna forma por la que
// caminar, así que las ondulaciones, los escalones y los tonos se inventan aquí, con números al azar que
// siempre salen iguales. Imitan lo que se describe de Venera 14: placas planas en capas y poco suelo.
import { createGrid, folder, layersTo, noise, readNumbers, round, writePhoto, writeRelief, writeStones } from './place-files.mjs';

const output = folder('src/assets/venera');
/** Punto de aterrizaje de Venera 14, según la NASA. */
const CENTRE = { latitude: -13.25, longitude: 310 };
const METRES = (6051000 * Math.PI) / 180;
const [WIDTH, SIZE, WEST, NORTH] = [8192, 4641.0589, -19009777.2544, 9504888.6272];
const bytes = await readNumbers(`${folder('data-originals/venera')}topography.tif`, Uint8Array);
const all = createGrid(new Int16Array(bytes.buffer.slice(bytes.length - WIDTH * 4096 * 2)), WIDTH);
const measuredAt = (x, z) => all.cubic(
  ((CENTRE.longitude - 360) * METRES + x - WEST) / SIZE - 0.5, (NORTH - CENTRE.latitude * METRES + z) / SIZE - 0.5);

const swell = (x, z) => 8 * noise(x / 330, z / 330, 1) + 3 * noise(x / 130, z / 130, 2) + 1.1 * noise(x / 41, z / 41, 3);
/** Capas de roca: a ratos asoman escalones de entre 20 y 60 cm que siguen las ondulaciones. */
function layered(x, z) {
  const height = swell(x, z) + 0.35 * noise(x / 9, z / 9, 4) + 0.12 * noise(x / 3, z / 3, 5);
  const step = 0.35 + 0.45 * noise(x / 90, z / 90, 6);
  const part = height / step;
  const whole = Math.floor(part);
  const rise = Math.min(1, Math.max(0, (part - whole - 0.6) / 0.4));
  // Solo donde la roca está rota; en el resto, la cuesta es continua.
  const patch = Math.min(1, Math.max(0, (noise(x / 46, z / 46, 11) - 0.5) / 0.12));
  const stepped = (whole + rise * rise * (3 - 2 * rise)) * step;
  return { height: height + patch * 0.8 * (stepped - height), edge: patch * (rise > 0 && rise < 1 ? 1 : 0) };
}
const base = measuredAt(0, 0);
const heightAt = (x, z) => measuredAt(x, z) + layered(x, z).height;
console.log('Altura medida', base.toFixed(0), 'm sobre el radio medio; pendiente en 10 km:', (measuredAt(5000, 0) - measuredAt(-5000, 0)).toFixed(1), 'm');

function toneAt(x, z) {
  const { edge } = layered(x, z);
  return 0.42 + 0.3 * (noise(x / 24, z / 24, 7) - 0.5) + 0.22 * (noise(x / 7, z / 7, 8) - 0.5) + 0.12 * (noise(x / 2, z / 2, 9) - 0.5) + 0.12 * edge;
}
const CLOSER = { minX: -384, minZ: -384, size: 768 };
await writeRelief(output, {
  nearAt: heightAt, farAt: heightAt, layers: layersTo(240),
  info: {
    walkable: { minX: -240, maxX: 240, minZ: -240, maxZ: 240 }, closerPhoto: CLOSER, start: { x: 80, z: -60 },
    centre: { latitude: round(CENTRE.latitude, 5), longitude: CENTRE.longitude }, checked: '2026-12-29',
  },
});
await Promise.all([
  writePhoto(`${output}photo.ktx2`, { minX: -512, minZ: -512, width: 1024, pixel: 1 }, 1, toneAt, 200),
  writePhoto(`${output}photo-closer.ktx2`, { minX: CLOSER.minX, minZ: CLOSER.minZ, width: CLOSER.size, pixel: 0.75 }, 1, toneAt, 200),
  writeStones(output, (x, z) => noise(x / 30, z / 30, 10) + 0.4 * layered(x, z).edge, [0.4, 0.95]),
]);
