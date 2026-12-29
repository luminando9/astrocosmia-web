// Descarga en data-originals/venera, que git ignora, la altimetría de la sonda Magellan (67 MB).
// Uso: node scripts/download-venus.mjs
//
// Venus_Magellan_Topography_Global_4641m_v02, USGS Astrogeology. Dominio público; se pide citar a sus autores.
// A la escala del paseo no hay ningún relieve medido: el que se recorre se recrea en prepare-venus-surface.mjs.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://planetarymaps.usgs.gov/mosaic/Venus_Magellan_Topography_Global_4641m_v02.tif';
const output = fileURLToPath(new URL('../data-originals/venera/', import.meta.url));
const response = await fetch(SOURCE, { signal: AbortSignal.timeout(300_000) });
if (!response.ok) throw new Error(`El servidor ha respondido ${response.status}`);
await mkdir(output, { recursive: true });
const data = Buffer.from(await response.arrayBuffer());
await writeFile(`${output}topography.tif`, data);
console.log(`topography.tif: ${(data.length / 1e6).toFixed(1)} MB`);
