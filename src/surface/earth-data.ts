import { classifyRings, VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import type { Locale } from '../i18n';
import { siteUrl } from '../url';
import type { SurfacePoint } from './places/sky-position';

// Los recortes de ejemplo proceden de OpenFreeMap (20261227_080001_pt) y Mapzen.
// Para cualquier otra tesela usamos el catálogo vigente del proveedor.
const local = new Set([
  'ofm-14-5327-9664',
  'ofm-14-5328-9664',
  'ofm-14-5327-9665',
  'ofm-14-5328-9665',
  'ofm-14-5324-9671',
  'ofm-14-5325-9671',
  'ofm-12-1331-2416',
  'ofm-12-1331-2417',
  'dem-12-1331-2416',
  'dem-12-1332-2416',
  'dem-12-1331-2417',
]);
export interface XY {
  x: number;
  z: number;
}
export interface Feature {
  layer: string;
  kind: string;
  rings: XY[][];
  height: number;
  /** Metros del suelo a los que empieza: más de 0 en las partes altas de un edificio. */
  base: number;
  /** Con false, el mapa no da la altura y `height` es el valor que pone OpenMapTiles. */
  measured: boolean;
  /** Color de la fachada según el mapa, o vacío. */
  colour: string;
  /** En el idioma pedido, si el mapa lo traduce. */
  name: string;
}
interface Tile {
  zoom: number;
  x: number;
  y: number;
  left: number;
  top: number;
  size: number;
}

const rad = Math.PI / 180;
export function tiles(centre: SurfacePoint, zoom: number, reach: number): Tile[] {
  if (Math.abs(centre.latitude) > 85.05) return [];
  const n = 2 ** zoom;
  const lat = centre.latitude * rad;
  const size = (2 * Math.PI * 6378137 * Math.cos(lat)) / n;
  const u = (((centre.longitude + 180) % 360) / 360) * n;
  const v = ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * n;
  const result: Tile[] = [];
  for (let x = Math.floor(u - reach / size); x <= Math.floor(u + reach / size); x++) {
    for (let y = Math.floor(v - reach / size); y <= Math.floor(v + reach / size); y++) {
      if (y >= 0 && y < n) result.push({ zoom, x: (x + n) % n, y, left: (x - u) * size, top: (y - v) * size, size });
    }
  }
  return result;
}

/** Altura que pone OpenMapTiles a los edificios de los que no sabe ni la altura ni las plantas. */
const UNKNOWN_HEIGHT = 5;

/** Nombres protegidos que el mapa no traduce a todos los idiomas del sitio. */
const KNOWN_NAMES: Record<string, Partial<Record<Locale, string>>> = {
  // Patrimonio mundial. En las teselas de otros barrios sí viene traducido.
  'Paris, rives de la Seine': { es: 'París (orillas del Sena)', en: 'Paris, Banks of the Seine' },
};

/** El nombre en el idioma de la página; si el mapa no lo tiene, en alfabeto latino. */
export function localName(properties: Record<string, unknown>, locale?: Locale): string {
  const original = String(properties.name ?? '');
  const translated = locale
    && (properties[`name:${locale}`] ?? properties[`name_${locale}`] ?? KNOWN_NAMES[original]?.[locale]);
  return String(translated || (locale && properties['name:latin']) || original);
}

export function features(bytes: ArrayBuffer, tile: Tile, locale?: Locale): Feature[] {
  const { layers } = new VectorTile(new PbfReader(bytes));
  const result: Feature[] = [];
  const names =
    tile.zoom === 12
      ? ['place']
      : ['landuse', 'landcover', 'park', 'water', 'waterway', 'transportation', 'building', 'place'];
  for (const layer of names) {
    const group = layers[layer];
    if (!group) continue;
    for (let i = 0; i < group.length; i++) {
      const item = group.feature(i);
      const properties = item.properties;
      if (properties.brunnel === 'tunnel') continue;
      // El contorno de un edificio que el mapa ya describe por partes.
      if (layer === 'building' && properties.hide_3d) continue;
      const scale = tile.size / item.extent;
      const [x0, y0, x1, y1] = item.bbox() as [number, number, number, number];
      if (
        layer !== 'place' &&
        (tile.left + x0 * scale > 512 ||
          tile.top + y0 * scale > 512 ||
          tile.left + x1 * scale < -512 ||
          tile.top + y1 * scale < -512)
      )
        continue;
      const geometry = item.loadGeometry();
      const groups = item.type === 3 ? classifyRings(geometry) : [geometry];
      for (const polygon of groups) {
        const rings = polygon.map((ring) =>
          ring.map((p) => ({ x: tile.left + p.x * scale, z: tile.top + p.y * scale })),
        );
        const first = rings[0]?.[0];
        if (!first) continue;
        // Las teselas se solapan unos metros en sus bordes.
        if (layer === 'building') {
          const outer = rings[0]!;
          const x = outer.reduce((total, p) => total + p.x, 0) / outer.length;
          const z = outer.reduce((total, p) => total + p.z, 0) / outer.length;
          if (
            x < tile.left ||
            x >= tile.left + tile.size ||
            z < tile.top ||
            z >= tile.top + tile.size ||
            Math.abs(x) > 540 ||
            Math.abs(z) > 540
          )
            continue;
        }
        result.push({
          layer,
          kind: String(properties.class ?? ''),
          rings,
          height: Math.max(3, Math.min(850, Number(properties.render_height) || 6)),
          base: Math.max(0, Number(properties.render_min_height) || 0),
          measured: Number(properties.render_height) > 0 && Number(properties.render_height) !== UNKNOWN_HEIGHT,
          colour: String(properties.colour ?? ''),
          name: localName(properties, locale),
        });
      }
    }
  }
  return result;
}

async function request(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
  if (!response.ok) throw new Error(String(response.status));
  return response;
}
async function elevationTile(tile: Tile, signal: AbortSignal) {
  const { zoom, x, y } = tile;
  const key = `dem-${zoom}-${x}-${y}`;
  const url = local.has(key)
    ? siteUrl(`/earth-data/${key}.png`)
    : `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${x}/${y}.png`;
  const image = await createImageBitmap(await (await request(url, signal)).blob(), { colorSpaceConversion: 'none' });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0);
  image.close();
  const { data } = ctx.getImageData(0, 0, 256, 256);
  const values = new Float32Array(65536);
  for (let i = 0; i < values.length; i++)
    values[i] = data[i * 4]! * 256 + data[i * 4 + 1]! + data[i * 4 + 2]! / 256 - 32768;
  return { tile, values };
}

/** Lo que puede destacar un punto suelto, en metros, además de tres veces el desnivel de su alrededor. */
const SPIKE = 8;

/**
 * Quita del modelo de elevación los puntos sin datos y los picos o pozos de uno o dos puntos. Una montaña de verdad
 * también sube a su alrededor: solo se corrige lo que no encaja con los 24 vecinos, y todo lo demás no cambia.
 */
export function removeSpikes(values: Float32Array, width: number): Float32Array {
  const height = values.length / width;
  const valid = (value: number): boolean => value > -11500 && value < 9000;
  const clean = values.slice();
  const around: number[] = [];
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const i = row * width + column;
      const own = values[i]!;
      // Casi siempre basta con mirar los dos puntos de los lados.
      const [left, right] = [values[column ? i - 1 : i + 1]!, values[column < width - 1 ? i + 1 : i - 1]!];
      if (valid(own) && Math.abs(own - left) < SPIKE && Math.abs(own - right) < SPIKE) continue;
      around.length = 0;
      for (let y = Math.max(0, row - 2); y <= Math.min(height - 1, row + 2); y++) {
        for (let x = Math.max(0, column - 2); x <= Math.min(width - 1, column + 2); x++) {
          const value = values[y * width + x]!;
          if ((x !== column || y !== row) && valid(value)) around.push(value);
        }
      }
      if (!around.length) {
        clean[i] = valid(own) ? own : 0;
        continue;
      }
      around.sort((a, b) => a - b);
      // Sin los tres extremos de cada lado, por si el pico ocupa más de un punto.
      const trim = around.length > 12 ? 3 : 0;
      const [low, high] = [around[trim]!, around[around.length - 1 - trim]!];
      const margin = SPIKE + 3 * (high - low);
      if (!valid(own) || own > high + margin || own < low - margin) clean[i] = around[around.length >> 1]!;
    }
  }
  return clean;
}

/** Si falla, se pide otra vez. Null si tampoco. */
const twice = <T>(load: () => Promise<T>, signal: AbortSignal): Promise<T | null> =>
  load().catch(() => (signal.aborted ? null : load().catch(() => null)));

/** Une las teselas en una sola cuadrícula, para interpolar sin saltos entre ellas. Null si falta alguna. */
async function mosaic(wanted: Tile[], signal: AbortSignal, onTile: () => void) {
  // Sin una sola tesela no hay relieve.
  const loaded = await Promise.all(wanted.map((tile) => twice(() => elevationTile(tile, signal), signal).finally(onTile)));
  const available = loaded.filter((item) => item !== null);
  const first = available[0];
  if (!first || available.length !== wanted.length) return null;
  const { size } = first.tile;
  const left = Math.min(...available.map((d) => d.tile.left)),
    top = Math.min(...available.map((d) => d.tile.top));
  const width = 256 * (1 + Math.round((Math.max(...available.map((d) => d.tile.left)) - left) / size));
  const rows = 256 * (1 + Math.round((Math.max(...available.map((d) => d.tile.top)) - top) / size));
  const raw = new Float32Array(width * rows);
  for (const { tile, values } of available) {
    const x = Math.round((tile.left - left) / size) * 256,
      y = Math.round((tile.top - top) / size) * 256;
    for (let i = 0; i < 256; i++) raw.set(values.subarray(i * 256, (i + 1) * 256), x + (y + i) * width);
  }
  const grid = removeSpikes(raw, width);
  return (x: number, z: number): number => {
    const u = Math.min(width - 1.001, Math.max(0, ((x - left) * 256) / size - 0.5));
    const v = Math.min(rows - 1.001, Math.max(0, ((z - top) * 256) / size - 0.5));
    const i = Math.floor(u),
      j = Math.floor(v);
    const row = (k: number) => grid[k * width + i]! * (1 - u + i) + grid[k * width + i + 1]! * (u - i);
    return row(j) * (1 - v + j) + row(j + 1) * (v - j);
  };
}

/** Hasta dónde llega el horizonte dibujado (ver `recreate`), y dónde se pasa del relieve cercano al lejano. */
const HORIZON = 8200;
const JOIN: readonly [number, number] = [520, 600];

/**
 * El relieve cercano y, más allá de sus teselas, el lejano. Antes se repetía el borde del cercano hasta el horizonte,
 * y cada desnivel se estiraba en una cresta. Sin el lejano, se va igualando a la altura del centro.
 */
export function joinElevation(
  near: (x: number, z: number) => number, far: ((x: number, z: number) => number) | null,
): (x: number, z: number) => number {
  const origin = near(0, 0);
  const [start, end] = far ? JOIN : [JOIN[0], 2000];
  return (x, z) => {
    const away = Math.max(Math.abs(x), Math.abs(z));
    if (away <= start) return near(x, z);
    const t = Math.min(1, (away - start) / (end - start));
    const share = t * t * (3 - 2 * t);
    const beyond = far ? far(x, z) : origin;
    if (share === 1) return beyond;
    return near(x, z) * (1 - share) + beyond * share;
  };
}

/** Lee teselas de OpenFreeMap. El catálogo vigente se pide una sola vez. */
function vectorReader(signal: AbortSignal) {
  const locale = document.documentElement.lang as Locale;
  let template: Promise<string> | undefined;
  return async (tile: Tile) => {
    const { zoom, x, y } = tile;
    const key = `ofm-${zoom}-${x}-${y}`;
    let url = siteUrl(`/earth-data/${key}.pbf`);
    if (!local.has(key)) {
      template ??= request('https://tiles.openfreemap.org/planet', signal)
        .then((r) => r.json())
        .then((data) => String(data.tiles[0]))
        .catch((error) => {
          // Si falla, el siguiente intento lo pide otra vez.
          template = undefined;
          throw error;
        });
      const pattern = await template;
      if (!pattern.startsWith('https://tiles.openfreemap.org/planet/')) throw new Error('OpenFreeMap');
      url = pattern.replace('{z}', String(zoom)).replace('{x}', String(x)).replace('{y}', String(y));
    }
    return features(await (await request(url, signal)).arrayBuffer(), tile, locale);
  };
}

/** Lo que verá la visita alrededor de un punto, sin el relieve: para saber antes de ir si hay edificios. */
export async function nearbyMap(centre: SurfacePoint, signal: AbortSignal) {
  const vector = vectorReader(signal);
  const maps = tiles(centre, 14, 512);
  const batches = await Promise.all([...maps, ...tiles(centre, 12, 0)].map((tile) => vector(tile).catch(() => null)));
  return {
    data: batches.flatMap((batch) => batch ?? []),
    coverage: maps.length > 0 && batches.slice(0, maps.length).every((batch) => batch !== null),
  };
}

/** Se deja de esperar si no llega nada nuevo en `quiet` ms, y siempre a los `longest`. */
const PATIENCE = { quiet: 8000, longest: 15000 } as const;

/** `leaving` aborta las descargas al salir de la página. `onProgress` cuenta las teselas pedidas que ya han acabado. */
export async function earthData(
  centre: SurfacePoint, leaving?: AbortSignal, onProgress?: (done: number, total: number) => void,
) {
  const controller = new AbortController();
  const stop = (): void => controller.abort();
  if (leaving?.aborted) stop();
  leaving?.addEventListener('abort', stop, { once: true });
  const signal = controller.signal;
  const longest = setTimeout(stop, PATIENCE.longest);
  let quiet = setTimeout(stop, PATIENCE.quiet);
  const maps = tiles(centre, 14, 512);
  const places = tiles(centre, 12, 0);
  const vector = vectorReader(signal);
  const [around, horizon] = [tiles(centre, 12, 600), tiles(centre, 11, HORIZON)];
  const total = maps.length + places.length + around.length + horizon.length;
  let done = 0;
  const onTile = (): void => {
    onProgress?.(++done, total);
    if (signal.aborted) return;
    clearTimeout(quiet);
    quiet = setTimeout(stop, PATIENCE.quiet);
  };
  const [vectors, near, far] = await Promise.all([
    Promise.all([...maps, ...places].map((tile) => twice(() => vector(tile), signal).finally(onTile))),
    mosaic(around, signal, onTile),
    mosaic(horizon, signal, onTile),
  ]);
  clearTimeout(longest);
  clearTimeout(quiet);
  leaving?.removeEventListener('abort', stop);
  const data = vectors.flatMap((batch) => batch ?? []);
  const coverage = maps.length > 0 && vectors.slice(0, maps.length).every((batch) => batch !== null);
  return {
    data,
    coverage,
    // Sin el relieve cercano queda el lejano, menos fino, antes que un suelo plano.
    height: near ? joinElevation(near, far) : far,
  };
}
export type EarthData = Awaited<ReturnType<typeof earthData>>;
