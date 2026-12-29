// Descarga las fotos de Curiosity que usa el paseo por Marte en data-originals/curiosity, que
// git ignora. Uso: node scripts/download-curiosity.mjs
//
// - PIA20844: autorretrato en Murray Buttes. De su suelo salen las texturas de scripts/prepare-mars-ground.mjs.
// - PIA20840: panorámica de Murray Buttes. De ella se toman los tonos de la arena y de la roca.
// Crédito: NASA/JPL-Caltech/MSSS. Condiciones: https://www.jpl.nasa.gov/jpl-image-use-policy/ y
// https://www.msss.com/policies/index.html (el uso comercial necesita permiso escrito de MSSS).
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SERVER = 'https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia20';
const output = fileURLToPath(new URL('../data-originals/curiosity/', import.meta.url));
await mkdir(output, { recursive: true });
for (const name of ['PIA20844', 'PIA20840']) {
  const response = await fetch(`${SERVER}/${name.toLowerCase()}/${name}.jpg`, { signal: AbortSignal.timeout(300_000) });
  if (!response.ok) throw new Error(`${name}: el servidor ha respondido ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  await writeFile(`${output}${name}.jpg`, data);
  console.log(`${name}.jpg: ${(data.length / 1e6).toFixed(1)} MB`);
}
