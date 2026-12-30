import { classifyRings, VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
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

export function features(bytes: ArrayBuffer, tile: Tile): Feature[] {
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
          name: String(properties.name ?? ''),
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
    ? `/earth-data/${key}.png`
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

/** Lee teselas de OpenFreeMap. El catálogo vigente se pide una sola vez. */
function vectorReader(signal: AbortSignal) {
  let template: Promise<string> | undefined;
  return async (tile: Tile) => {
    const { zoom, x, y } = tile;
    const key = `ofm-${zoom}-${x}-${y}`;
    let url = `/earth-data/${key}.pbf`;
    if (!local.has(key)) {
      template ??= request('https://tiles.openfreemap.org/planet', signal)
        .then((r) => r.json())
        .then((data) => String(data.tiles[0]));
      const pattern = await template;
      if (!pattern.startsWith('https://tiles.openfreemap.org/planet/')) throw new Error('OpenFreeMap');
      url = pattern.replace('{z}', String(zoom)).replace('{x}', String(x)).replace('{y}', String(y));
    }
    return features(await (await request(url, signal)).arrayBuffer(), tile);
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

export async function earthData(centre: SurfacePoint) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const signal = controller.signal;
  const maps = tiles(centre, 14, 512);
  const places = tiles(centre, 12, 0);
  const terrain = tiles(centre, 12, 600);
  const vector = vectorReader(signal);
  const [vectors, dem] = await Promise.all([
    Promise.all([...maps, ...places].map((tile) => vector(tile).catch(() => null))),
    Promise.all(terrain.map((tile) => elevationTile(tile, signal).catch(() => null))),
  ]);
  clearTimeout(timer);
  const available = dem.filter((item) => item !== null);
  const data = vectors.flatMap((batch) => batch ?? []);
  const coverage = maps.length > 0 && vectors.slice(0, maps.length).every((batch) => batch !== null);
  // Mosaico en una sola cuadrícula para interpolar sin saltos entre teselas.
  const first = available[0];
  if (!first || available.length !== terrain.length) return { data, coverage, height: null };
  const { size } = first.tile;
  const left = Math.min(...available.map((d) => d.tile.left)),
    top = Math.min(...available.map((d) => d.tile.top));
  const width = 256 * (1 + Math.round((Math.max(...available.map((d) => d.tile.left)) - left) / size));
  const rows = 256 * (1 + Math.round((Math.max(...available.map((d) => d.tile.top)) - top) / size));
  const grid = new Float32Array(width * rows);
  for (const { tile, values } of available) {
    const x = Math.round((tile.left - left) / size) * 256,
      y = Math.round((tile.top - top) / size) * 256;
    for (let i = 0; i < 256; i++) grid.set(values.subarray(i * 256, (i + 1) * 256), x + (y + i) * width);
  }
  const height = (x: number, z: number) => {
    const u = Math.min(width - 1.001, Math.max(0, ((x - left) * 256) / size - 0.5));
    const v = Math.min(rows - 1.001, Math.max(0, ((z - top) * 256) / size - 0.5));
    const i = Math.floor(u),
      j = Math.floor(v);
    const row = (k: number) => grid[k * width + i]! * (1 - u + i) + grid[k * width + i + 1]! * (u - i);
    return row(j) * (1 - v + j) + row(j + 1) * (v - j);
  };
  return { data, coverage, height };
}
export type EarthData = Awaited<ReturnType<typeof earthData>>;
