// Prepara public/earth-data/cities.json, la lista de ciudades del mapa para elegir un lugar de la Tierra.
// Uso: node scripts/prepare-earth-cities.mjs [archivo.geojson]   (sin archivo, lo descarga: unos 40 MB)
//
// Fuente: Natural Earth, «Populated Places» 1:10m, dominio público.
// https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/
//
// - Cada fila: [nombre, nombre en español, nombre en francés, latitud, longitud, país, región].
//   Los nombres van vacíos si son iguales al primero, y la región solo está si hay dos ciudades iguales en el país.
// - NAME_EN no se usa: llama «Rivera» a Tacuarembó. Por lo mismo se descarta la traducción que coincide con otra
//   ciudad del mismo país.
// - De mayor a menor población, que es el orden en que se muestran los resultados.
// - Fuera quedan las bases científicas y los lugares históricos.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SOURCE =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places.geojson';
const output = fileURLToPath(new URL('../public/earth-data/cities.json', import.meta.url));

const file = process.argv[2];
let text;
if (file) text = await readFile(file, 'utf8');
else {
  const response = await fetch(SOURCE, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`Natural Earth ha respondido ${response.status}`);
  text = await response.text();
}
const plain = (name) => (name ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const places = JSON.parse(text).features
  .map(({ properties, geometry }) => ({ ...properties, point: geometry.coordinates }))
  .filter(({ FEATURECLA }) => !/station|historic/i.test(FEATURECLA))
  .sort((a, b) => b.POP_MAX - a.POP_MAX || a.NE_ID - b.NE_ID);

const count = new Map();
const key = (place, name) => `${place.ADM0_A3}/${plain(name)}`;
for (const place of places) count.set(key(place, place.NAME), (count.get(key(place, place.NAME)) ?? 0) + 1);

const rows = places.map((place) => {
  const translated = (name) => (!name || name === place.NAME || (plain(name) !== plain(place.NAME) && count.has(key(place, name))) ? '' : name);
  // Kosovo no tiene código ISO, pero los navegadores conocen XK. Los otros sin código van con su nombre.
  const country = place.ADM0_A3 === 'KOS' ? 'XK' : /^[A-Z]{2}$/.test(place.ISO_A2) ? place.ISO_A2 : place.ADM0NAME;
  const [longitude, latitude] = place.point.map((degrees) => Number(degrees.toFixed(5)));
  const region = count.get(key(place, place.NAME)) > 1 ? (place.ADM1NAME ?? '') : '';
  return [place.NAME, translated(place.NAME_ES), translated(place.NAME_FR), latitude, longitude, country, region];
});
await writeFile(output, `[\n${rows.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`);
console.log(`${rows.length} ciudades`);
