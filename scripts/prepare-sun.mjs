import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Modelo solar B23 / SF-III con la composición MB22p (Herrera y Serenelli, 2023), CC BY 4.0: https://doi.org/10.5281/zenodo.10822316
// Es el archivo SolarModels/struct+nu_SF3_MB22p.dat de SolarModels_ICE2023_v1.2.zip.
const input = readFileSync(process.argv[2] ?? 'data-originals/sun-centre/struct+nu_SF3_MB22p.dat', 'utf8');
const sun = JSON.parse(readFileSync('src/data/sun.json', 'utf8'));
const radius = sun.properties.meanRadius.value;
// Del centro a la fotosfera: se da la vuelta. Radio en radios solares y logaritmos decimales en CGS.
const rows = input.split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#'))
  .map((line) => line.trim().split(/\s+/).map(Number)).reverse()
  .map(([fraction, , , , logT, logP, logDensity]) => ({ fraction, temperature: 10 ** logT, pressure: 10 ** logP / 1e6, density: 10 ** logDensity * 1000 }));
if (rows[0]?.fraction !== 1 || rows.at(-1)?.fraction !== 0) throw new Error('Modelo solar incompleto');

// Cerca de la fotosfera todo cambia deprisa: ahí se guardan todos los puntos, y más abajo, uno de cada cinco y el centro.
const sample = rows.filter(({ fraction }, i) => fraction > 0.96 || i % 5 === 0 || i === rows.length - 1);
const round = (value) => Number(value.toPrecision(7));
const table = {
  checked: '2026-12-30', radius,
  depth: sample.map(({ fraction }) => round((1 - fraction) * radius)),
  pressure: sample.map(({ pressure }) => round(pressure)),
  density: sample.map(({ density }) => round(density)),
  temperature: sample.map(({ temperature }) => round(temperature)),
};
mkdirSync('src/assets/sun-centre', { recursive: true });
writeFileSync('src/assets/sun-centre/interior.json', JSON.stringify(table) + '\n');
console.log(sample.length, 'puntos; centro:', table.temperature.at(-1), 'K,', table.density.at(-1), 'kg/m³ y', table.pressure.at(-1), 'bar');
