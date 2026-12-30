import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// https://users-phys.au.dk/jcd/solar_models/cptrho.l5bi.d.15c
const input = readFileSync(process.argv[2] ?? 'data-originals/cptrho.l5bi.d.15c', 'utf8');
const sun = JSON.parse(readFileSync('src/data/sun.json', 'utf8'));
const radius = sun.properties.meanRadius.value;
const rows = input.split(/\r?\n/).filter(line => line.trim() && !line.startsWith('#'))
  .map(line => line.trim().split(/\s+/).map(Number))
  .filter(([r]) => r <= 1); // La fotosfera, sin la atmósfera superior.
if (rows[0]?.[0] !== 1 || rows.at(-1)?.[0] !== 0) throw new Error('Modelo solar incompleto');

// Una muestra de cada seis y el centro. Unidades de la tabla original en CGS.
const sample = rows.filter((_, i) => i % 6 === 0 || i === rows.length - 1);
const round = value => Number(value.toPrecision(7));
const table = {
  checked: '2026-12-30', radius,
  depth: sample.map(([r]) => round((1 - r) * radius)),
  pressure: sample.map(row => round(row[3] / 1e6)),
  density: sample.map(row => round(row[2] * 1000)),
  temperature: sample.map(row => round(row[5])),
};
mkdirSync('src/assets/sun-centre', { recursive: true });
writeFileSync('src/assets/sun-centre/interior.json', JSON.stringify(table) + '\n');
