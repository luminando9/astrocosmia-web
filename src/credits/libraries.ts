import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Library {
  name: string;
  author: string;
  url: string;
}

const github = (name: string, author: string, path: string): Library => ({ name, author, url: `https://github.com/${path}` });

/** Bibliotecas que llegan al navegador. */
const SHIPPED: readonly Library[] = [
  github('three', 'three.js authors', 'mrdoob/three.js'),
  github('maplibre-gl', 'MapLibre contributors', 'maplibre/maplibre-gl-js'),
  github('@mapbox/vector-tile', 'Mapbox', 'mapbox/vector-tile-js'),
  github('@mapbox/point-geometry', 'Mapbox', 'mapbox/point-geometry'),
  github('pbf', 'Mapbox', 'mapbox/pbf'),
];

/** Las que MapLibre lleva dentro, según los mapas de fuentes de su paquete. */
const IN_MAPLIBRE: readonly Library[] = [
  github('@mapbox/tiny-sdf', 'Mapbox', 'mapbox/tiny-sdf'),
  github('@mapbox/unitbezier', 'Apple Inc.', 'mapbox/unitbezier'),
  github('@maplibre/geojson-vt', 'MapLibre contributors', 'maplibre/geojson-vt'),
  github('@maplibre/maplibre-gl-style-spec', 'MapLibre contributors', 'maplibre/maplibre-style-spec'),
  github('@maplibre/mlt', 'MapLibre contributors', 'maplibre/maplibre-tile-spec'),
  github('@maplibre/vt-pbf', 'MapLibre contributors, Anand Thakker', 'maplibre/vt-pbf'),
  github('bidi-js', 'Jason Johnston', 'lojjic/bidi-js'),
  github('earcut', 'Mapbox', 'mapbox/earcut'),
  github('gl-matrix', 'Brandon Jones, Colin MacKenzie IV', 'toji/gl-matrix'),
  github('kdbush', 'Vladimir Agafonkin', 'mourner/kdbush'),
  github('murmurhash-js', 'Gary Court', 'mikolalysenko/murmurhash-js'),
  github('potpack', 'Mapbox', 'mapbox/potpack'),
  github('quickselect', 'Vladimir Agafonkin', 'mourner/quickselect'),
  github('tinyqueue', 'Vladimir Agafonkin', 'mourner/tinyqueue'),
  github('zustand', 'Paul Henschel', 'pmndrs/zustand'),
];

/** Las que solo se usan para preparar la web. */
const TOOLS: readonly Library[] = [
  github('astro', 'Fred K. Schott, Astro contributors', 'withastro/astro'),
  github('ktx2-encoder', 'Hu Song', 'gz65555/ktx2-encoder'),
];

const folder = (name: string): string => join(process.cwd(), 'node_modules', name);

/** La versión y la licencia salen del paquete instalado, para que no se queden atrás. */
function described(library: Library) {
  const { version, license } = JSON.parse(readFileSync(join(folder(library.name), 'package.json'), 'utf8')) as {
    version: string;
    license: string;
  };
  return { ...library, version, license };
}

/** Three.js lo incluye para leer las texturas KTX2, pero no es un paquete propio. */
const BASIS = {
  ...github('Basis Universal', 'Binomial LLC', 'BinomialLLC/basis_universal'), version: '', license: 'Apache-2.0',
};

export const libraries = () => ({
  shipped: [...SHIPPED.map(described), BASIS],
  inMapLibre: IN_MAPLIBRE.map(described),
  tools: TOOLS.map(described),
});

function licenceText(name: string): string {
  const files = readdirSync(folder(name));
  const file = files.find((entry) => /^licen[cs]e/i.test(entry));
  if (file) return readFileSync(join(folder(name), file), 'utf8').trim();
  // murmurhash-js solo la tiene al final de su README.
  const readme = join(folder(name), 'README.md');
  const text = existsSync(readme) ? readFileSync(readme, 'utf8').split(/^## License.*$/m)[1] : undefined;
  if (!text) throw new Error(`Falta la licencia de ${name}`);
  return text.trim();
}

/** Los textos que las licencias piden repartir con el código. */
export function licenceTexts(): string {
  const basis = readFileSync(join(folder('ktx2-encoder'), 'THIRD_PARTY_NOTICES.md'), 'utf8').match(/```\n([\s\S]*?)```/)?.[1];
  if (!basis) throw new Error('Falta el aviso de Basis Universal');
  // Es el texto de la licencia Apache 2.0, igual para todos los proyectos.
  const apache = licenceText('typescript');
  return [
    ...[...SHIPPED, ...IN_MAPLIBRE].map(described).map(({ name, version, license, url }) => `${name} ${version} (${license})\n${url}\n\n${licenceText(name)}`),
    `${BASIS.name} (${BASIS.license})\n${BASIS.url}\n\n${basis.trim()}\n\n${apache}`,
  ].join(`\n\n${'-'.repeat(80)}\n\n`) + '\n';
}
