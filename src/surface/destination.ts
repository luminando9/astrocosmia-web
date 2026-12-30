import { locate, metresPerDegree } from './location';
import type { Place } from './places/place';
import type { SurfacePoint } from './places/sky-position';
import type { Terrain } from './terrain';

export function destination(params: URLSearchParams): SurfacePoint | null {
  const lat = params.get('lat')?.trim(),
    lon = params.get('lon')?.trim();
  if (!lat || !lon) return null;
  const latitude = Number(lat),
    longitude = Number(lon);
  if (!(Math.abs(latitude) <= 90 && longitude >= -180 && longitude <= 360)) return null;
  return { latitude, longitude: longitude < 0 ? longitude + 360 : longitude % 360 };
}

// Inversa local de locate. En Fobos y Deimos la altura también influye en la posición.
export function localPoint(place: Place, target: SurfacePoint, terrain?: Terrain) {
  const { minX, minZ, maxX, maxZ } = place.terrain.walkable;
  const { east, north } = metresPerDegree(place);
  let x = (minX + maxX) / 2,
    z = (minZ + maxZ) / 2;
  for (let i = 0; i < 10; i++) {
    const here = locate(place, { x, z, y: terrain?.heightAt(x, z) ?? 0 });
    x += (((target.longitude - here.longitude + 540) % 360) - 180) * east;
    z -= (target.latitude - here.latitude) * north;
    if (Math.abs(x) > 2000 || Math.abs(z) > 2000) return null;
  }
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ ? { x, z } : null;
}

export function mapColour(map: ImageData, point: SurfacePoint): [number, number, number] {
  const x = Math.floor((((point.longitude + 180) % 360) / 360) * map.width);
  const y = Math.min(map.height - 1, Math.floor(((90 - point.latitude) / 180) * map.height));
  const index = (x + y * map.width) * 4;
  return [map.data[index]!, map.data[index + 1]!, map.data[index + 2]!];
}

// Relieve ilustrativo reproducible. El mapa global aporta color, nunca altimetría.
export function recreate(
  place: Place,
  id: string,
  centre: SurfacePoint,
  colour: [number, number, number],
  elevation?: ((x: number, z: number) => number) | null,
) {
  let seed = 17;
  for (const char of [id, centre.latitude.toFixed(6), centre.longitude.toFixed(6)].join('/')) {
    seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  }
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const noise = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
  function field(x: number, z: number, size: number) {
    const a = x / size,
      b = z / size,
      i = Math.floor(a),
      j = Math.floor(b);
    const smooth = (f: number) => f * f * (3 - 2 * f);
    const u = smooth(a - i),
      v = smooth(b - j);
    const row = (r: number) => {
      const offset = (r & 255) * 256;
      return noise[offset + (i & 255)]! * (1 - u) + noise[offset + ((i + 1) & 255)]! * u;
    };
    return row(j) * (1 - v) + row(j + 1) * v;
  }
  const roughness = (place.ground.pattern === 'ice' ? 0.45 : 0.7) + random() * 0.45;
  const origin = elevation?.(0, 0) ?? 0;
  const height = (x: number, z: number) => {
    if (id === 'earth') return (elevation?.(x, z) ?? 0) - origin - (x * x + z * z) / (2 * place.radius);
    const broad = 105 * field(x, z, 850) + 21 * field(x, z, 165) + 4 * field(x, z, 44);
    const fine = 0.8 * field(x, z, 11) + 0.16 * field(x, z, 3);
    return roughness * (broad + fine) - (x * x + z * z) / (2 * place.radius);
  };
  const points = 513,
    base = id === 'earth' ? -3200 : -250,
    step = id === 'earth' ? 0.1 : 0.008;
  // Sin límite, una altura que no cabe en 16 bits daría la vuelta y saldría como un pico. El 0 es «sin dato».
  const stored = (metres: number) => Math.min(65535, Math.max(1, Math.round((metres - base) / step)));
  const levels = new Uint16Array(points * points);
  const side = 256;
  const pixels = new Uint8Array(side * side * 4);
  const rocks = new Uint8Array(side * side);
  for (let row = 0; row < points; row++) {
    for (let col = 0; col < points; col++) {
      levels[row * points + col] = stored(height(2 * col - 512, 2 * row - 512));
    }
  }
  for (let row = 0; row < side; row++) {
    for (let col = 0; col < side; col++) {
      const i = row * side + col;
      const tone = 0.92 + 0.16 * field(col, row, 14) + 0.08 * field(col, row, 3);
      rocks[i] = Math.round(120 + 85 * field(col, row, 7));
      for (let k = 0; k < 3; k++) {
        const channel = 0.62 * colour[k]! + 0.38 * place.ground.tones[2].colour[k]!;
        pixels[4 * i + k] = Math.min(255, Math.round(channel * tone));
      }
      pixels[4 * i + 3] = 255;
    }
  }
  // buildDistance aplica la curvatura en el horizonte. Se comparte el perfil del borde.
  const extent = Math.min(8192, Math.max(768, Math.floor(place.radius / 128) * 32));
  // En la Tierra, 32 m solo hasta 2 km: más lejos, las teselas no tienen más de un punto cada 40 o 75 m.
  const rings = id === 'earth' ? [{ reach: 2048, spacing: 32 }, { reach: extent, spacing: 64 }] : [{ reach: extent, spacing: 32 }];
  const layers = rings.map(({ reach, spacing }) => {
    const width = (2 * reach) / spacing + 1;
    return { width, height: width, west: -reach, north: -reach, spacing };
  });
  const far = new Uint16Array(layers.reduce((total, { width }) => total + width * width, 0));
  let written = 0;
  for (const { width, west, spacing } of layers) {
    for (let i = 0; i < width * width; i++) {
      const x = (i % width) * spacing + west,
        z = Math.floor(i / width) * spacing + west;
      far[written++] = stored(height(x, z) + (x * x + z * z) / (2 * place.radius));
    }
  }
  const result: Place = {
    ...place,
    fidelity: 'recreated',
    stops: [],
    bodies: [],
    location: {
      region: null,
      feature: null,
      altitude: { from: 'start', step: 1 },
      margin: { metres: 1, basis: 'estimated' },
      shape: 'globe',
    },
    terrain: {
      centre,
      points,
      base,
      step,
      spacing: 2,
      checked: place.terrain.checked,
      heights: '',
      start: { x: 0, z: 0 },
      walkable: { minX: -320, maxX: 320, minZ: -320, maxZ: 320 },
    },
    distance: { base, step, heights: '', layers },
    photo: { whole: '', colour: true, closer: { url: '', minX: -512, minZ: -512, size: 1024 } },
    light: { ...place.light, azimuth: 60 + random() * 240, height: 20 + random() * 35 },
  };
  return { place: result, levels, pixels, side, rocks, far };
}
export type Recreation = ReturnType<typeof recreate> & { earth?: import('./earth-view').EarthView };
