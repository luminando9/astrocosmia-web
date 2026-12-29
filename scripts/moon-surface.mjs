// Lo común al preparar las superficies de las lunas y de Plutón: poner una foto en el suelo, formas inventadas y
// escribir los archivos. Lo usan prepare-outer-moons-surface.mjs y prepare-small-worlds-surface.mjs.
import sharp from 'sharp';
import { createGrid, folder, layersTo, localRoughness, noise, round, writePhoto, writeRelief, writeStones } from './place-files.mjs';
import { direction } from './spacecraft-photo.mjs';

export const RADIAN = Math.PI / 180;
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (value) => clamp(value) ** 2 * (3 - 2 * clamp(value));
export const mix = (a, b, t) => a + (b - a) * t;
export const wave = (x, z, size, seed) => noise(x / size, z / size, seed) - 0.5;

/** Píxeles que faltan hasta el borde de lo fotografiado, hasta 40. */
export function margins(photo) {
  const { width, height, at } = photo;
  const away = Float32Array.from({ length: width * height }, (_, i) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    return at(x, y) > 0 ? Math.min(40, x, y, width - 1 - x, height - 1 - y) : 0;
  });
  const pass = (order, near) => {
    for (const i of order) for (const [step, far] of near) if (i + step >= 0 && i + step < away.length) away[i] = Math.min(away[i], away[i + step] + far);
  };
  const order = Array.from(away.keys());
  pass(order, [[-1, 1], [-width, 1], [-width - 1, 1.4], [-width + 1, 1.4]]);
  pass(order.reverse(), [[1, 1], [width, 1], [width + 1, 1.4], [width - 1, 1.4]]);
  return createGrid(away, width);
}

/** Coordenadas en metros alrededor de un punto. */
export function frame(centre, radius) {
  const metres = radius * RADIAN;
  const parallel = Math.cos(centre.latitude * RADIAN);
  return (x, z) => ({ latitude: centre.latitude - z / metres, longitude: centre.longitude + x / (metres * parallel) });
}

/** Brillo de una foto en metros, y cuánto cuenta: 0 fuera y 1 a `soft` píxeles del borde. */
export function onGround(shot, geographic, soft = 10) {
  const edge = margins(shot.photo);
  const seen = (x, z) => {
    const { latitude, longitude } = geographic(x, z);
    return shot.pixelAt(direction(latitude, longitude).map((part) => part * shot.radius));
  };
  return {
    toneAt: (x, z) => shot.photo.linear(...seen(x, z)),
    shareAt: (x, z) => {
      const [column, row] = seen(x, z);
      const inside = edge.linear(column, row);
      return inside > 1 ? smooth((inside - 1) / soft) : 0;
    },
  };
}

export function sunAt(place, sun) {
  const [a, b] = [place.latitude * RADIAN, sun.latitude * RADIAN];
  const turn = (sun.longitude - place.longitude) * RADIAN;
  const east = Math.cos(b) * Math.sin(turn);
  const north = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(turn);
  const up = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(turn);
  return { azimuth: (Math.atan2(east, north) / RADIAN + 360) % 360, height: Math.asin(up) / RADIAN };
}

/** Un relieve cuadrado que se funde con otro en su borde. */
export const within = (inner, half, outer, blend = 500) => (x, z) => {
  const share = smooth((half - Math.max(Math.abs(x), Math.abs(z))) / blend);
  return (share > 0 ? share * inner(x, z) : 0) + (share < 1 ? (1 - share) * outer(x, z) : 0);
};
/** Formas de menos de 40 m, siempre inventadas. */
export const small = (x, z, size) => size * (1.5 * wave(x, z, 37, 21) + 0.7 * wave(x, z, 15, 22) + 0.26 * wave(x, z, 6, 23) + 0.1 * wave(x, z, 2.5, 24));
export const grain = (x, z) => 0.1 * wave(x, z, 11, 31) + 0.08 * wave(x, z, 4.3, 32) + 0.05 * wave(x, z, 1.9, 33);
export const hills = (x, z, height, size, seed) => height * (wave(x, z, size, seed) + 0.5 * wave(x, z, size / 2.3, seed + 1) + 0.25 * wave(x, z, size / 5.1, seed + 2));
/** Crestas largas y paralelas, como las de los terrenos con surcos. */
export const ridges = (x, z, height, size, seed) => {
  const along = 0.8 * x + 0.6 * z + 0.6 * size * wave(x, z, size * 4, seed);
  return height * (Math.abs(((along / size) % 1 + 1) % 1 - 0.5) * 2 - 0.5) * (0.4 + noise(x / (size * 5), z / (size * 5), seed + 1));
};

/**
 * Escribe los archivos de un lugar en src/assets/`name`. `planet`: el astro que se ve en el cielo, si hay.
 * `prepare` recibe la carpeta de los originales y devuelve el centro, el relieve de cerca (`height`) y de lejos (`far`),
 * el brillo (`tone`), las partes del mapa de piedras (`stones`) y, según el lugar, la foto (`shot`) o el Sol (`subsolar`).
 * `up`: la vertical del sitio, como latitud y longitud, si no es la de una esfera.
 */
export async function prepareMoon(id, { folder: name, planet, prepare: build, reach = 240 }) {
  const output = folder(`src/assets/${name}`);
  const { shot, subsolar = shot?.subsolar, up, centre, height, far, tone, stones, stoneMap } = await build(folder(`data-originals/${name}`));
  // Lugar llano para empezar, lo más cerca posible del centro.
  const slopeAt = (x, z) => Math.hypot(height(x + 4, z) - height(x - 4, z), height(x, z + 4) - height(x, z - 4)) / 8;
  let start = null;
  for (let z = -200; z <= 200; z += 10) {
    for (let x = -200; x <= 200; x += 10) {
      const steep = Math.max(slopeAt(x, z), slopeAt(x + 8, z), slopeAt(x - 8, z), slopeAt(x, z + 8), slopeAt(x, z - 8));
      const cost = Math.hypot(x, z) / 100 + 14 * Math.max(0, steep - 0.12) + (Math.hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2 > 0.3 ? 9 : 0);
      if (!start || cost < start.cost) start = { x, z, cost, steep };
    }
  }
  const CLOSER = { minX: -384, minZ: -384, size: 768 };
  const FAR = { minX: -4000, minZ: -4000, width: 8000, depth: 8000 };
  await writeRelief(output, {
    nearAt: height, farAt: far, layers: layersTo(reach),
    info: {
      walkable: { minX: -240, maxX: 240, minZ: -240, maxZ: 240 }, closerPhoto: CLOSER, farPhoto: FAR, start: { x: start.x, z: start.z },
      ...(subsolar && { sun: Object.fromEntries(Object.entries(subsolar).map(([key, value]) => [key, round(value, 3)])) }),
      ...(up && { up: { latitude: round(up.latitude, 3), longitude: round(up.longitude, 3) } }),
      centre: { latitude: round(centre.latitude, 4), longitude: round(((centre.longitude % 360) + 360) % 360, 4) }, checked: '2026-12-29',
    },
  });
  // Planeta que se ve en el cielo, con el mapa que ya usa la web.
  if (planet) await sharp(`${folder(`src/assets/${planet}`)}surface-2048.webp`).resize(512, 256).webp({ quality: 85 }).toFile(`${output}${planet}.webp`);
  const detailed = (x, z) => tone(x, z) + grain(x, z);
  await Promise.all([
    writePhoto(`${output}photo.ktx2`, { minX: -512, minZ: -512, width: 1024, pixel: 1 }, 1, detailed, 200),
    writePhoto(`${output}photo-closer.ktx2`, { minX: CLOSER.minX, minZ: CLOSER.minZ, width: CLOSER.size, pixel: 0.75 }, 1, detailed, 200),
    writePhoto(`${output}photo-far.ktx2`, { ...FAR, pixel: 5 }, 1, tone, 200),
    writeStones(output, stoneMap ?? localRoughness(tone, 6), stones),
  ]);
  console.log(id, 'inicio', start, 'centro', centre, 'sol', subsolar && sunAt(up ?? centre, subsolar));
}
