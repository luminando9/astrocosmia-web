import { Group, type Texture, type Vector3 } from 'three';
import type { Atmosphere } from './atmosphere';
import { createBuildings, EIFFEL } from './earth-buildings';
import type { EarthData, Feature } from './earth-data';
import { createGrass, createTrees, TALLEST_GRASS, type Plant } from './earth-plants';
import { isCentralParis } from './earth-shapes';
import { randomFrom } from './earth-textures';
import { localPoint } from './destination';
import type { Place } from './places/place';
import type { SurfacePoint } from './places/sky-position';
import type { Terrain } from './terrain';

/** Metros por lado del suelo pintado, y píxeles por metro. Con uno en un móvil ocupa la cuarta parte de memoria. */
const METRES = 1024;
const DETAIL = { full: 2, light: 1 } as const;
const HALF = METRES / 2;
/** La cuadrícula que dice qué hay en cada metro. */
const size = METRES;

const woods = '#535c38';
const grass = '#6d7a41';
const town = '#a8a294';
const water = '#54707a';
const meadow = [118, 124, 70] as const;
const fills: Record<string, string> = {
  residential: town,
  commercial: town,
  industrial: '#a29d93',
  retail: town,
  wood: woods,
  forest: woods,
  grass,
  park: grass,
  meadow: grass,
  pitch: grass,
  farmland: '#9a8f5c',
  orchard: woods,
  wetland: '#6d7547',
  sand: '#d3c09a',
  ice: '#e1e9ed',
  rock: '#958c7c',
  scrub: '#6b7142',
};
/** Con más edificios que estos en el recorte, el suelo sin datos es urbano. */
const DENSE = 60;

const asPath = (feature: Feature) => {
  const path = new Path2D();
  for (const ring of feature.rings) {
    for (const [i, p] of ring.entries()) {
      if (i === 0) path.moveTo(p.x, p.z);
      else path.lineTo(p.x, p.z);
    }
  }
  return path;
};

/** Si el mapa global es verdoso y oscuro en ese punto, crece algo; los desiertos son claros y el hielo, azulado. */
export const isGreen = ([red, green, blue]: readonly [number, number, number]): boolean =>
  green > red * 0.88 && green > blue * 1.12 && red + green + blue < 330;

/** Manchas suaves, para que un prado no sea de un solo color. */
function mottle(ctx: CanvasRenderingContext2D, strength: number): void {
  const random = randomFrom(613);
  for (let i = 0; i < 420; i++) {
    const [x, z, r] = [random() * METRES - HALF, random() * METRES - HALF, 5 + random() ** 2 * 60];
    const tone = ['120,104,58', '70,84,40', '150,142,88'][Math.floor(random() * 3)]!;
    const soft = ctx.createRadialGradient(x, z, 0, x, z, r);
    soft.addColorStop(0, `rgba(${tone},${(strength * random()).toFixed(3)})`);
    soft.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = soft;
    ctx.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
}

/** Color medio del borde del suelo pintado: el del relieve lejano, que no tiene mapa. */
function rimColour(pixels: Uint8ClampedArray, side: number): [number, number, number] {
  const sum = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < side; i += 8) {
    for (const [x, y] of [[i, 60], [i, side - 60], [60, i], [side - 60, i]] as const) {
      const at = (y * side + x) * 4;
      for (let k = 0; k < 3; k++) sum[k]! += pixels[at + k]!;
      count++;
    }
  }
  return sum.map((value) => Math.round(value / count)) as [number, number, number];
}

/** El borde del mapa se funde con ese color, para que no se vea dónde acaba. */
function fadeRim(ctx: CanvasRenderingContext2D, [r, g, b]: readonly [number, number, number]): void {
  const wide = 90;
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 2);
    const fade = ctx.createLinearGradient(0, -HALF, 0, -HALF + wide);
    fade.addColorStop(0, `rgb(${r},${g},${b})`);
    fade.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = fade;
    ctx.fillRect(-HALF, -HALF, METRES, wide);
    ctx.restore();
  }
}

export function paintEarth(
  info: EarthData, base: Uint8Array, side: number, place: Place, centre: SurfacePoint, colour: [number, number, number],
  light = false,
) {
  const detail = light ? DETAIL.light : DETAIL.full;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = METRES * detail;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const background = document.createElement('canvas');
  background.width = background.height = side;
  background.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(base), side, side), 0, 0);
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  ctx.scale(detail, detail);
  ctx.translate(HALF, HALF);
  const mask = document.createElement('canvas');
  mask.width = mask.height = size;
  const occupancy = mask.getContext('2d', { willReadFrequently: true })!;
  occupancy.translate(HALF, HALF);
  const fronts = info.data.filter((f) => f.layer === 'building');
  const dense = fronts.length > DENSE;
  const scratch = document.createElement('canvas').getContext('2d')!;
  const reserve = info.data.find((f) => f.layer === 'park' && f.name && scratch.isPointInPath(asPath(f), 0, 0, 'evenodd'));
  // Una zona protegida puede ser un casco histórico: solo es campo si no está edificada.
  const wild = Boolean(reserve) && !dense;
  const green = !dense && isGreen(colour);
  if (dense) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = town;
    ctx.fillRect(-HALF, -HALF, METRES, METRES);
    ctx.globalAlpha = 1;
  } else if (wild || green) {
    ctx.fillStyle = `rgba(${meadow.join()},${green ? 0.72 : 0.45})`;
    ctx.fillRect(-HALF, -HALF, METRES, METRES);
    mottle(ctx, 0.34);
    occupancy.fillStyle = '#008000';
    occupancy.fillRect(-HALF, -HALF, METRES, METRES);
  }
  for (const layer of ['landuse', 'landcover', 'water', 'waterway', 'transportation', 'building']) {
    for (const f of info.data) {
      if (f.layer !== layer) continue;
      const path = asPath(f);
      if (layer === 'waterway' || layer === 'transportation') {
        const river = layer === 'waterway';
        const wide = ['motorway', 'trunk', 'primary', 'secondary'].includes(f.kind);
        const trail = ['path', 'track', 'service'].includes(f.kind);
        const width = river ? 5 : wide ? 11 : trail ? 3 : 6;
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.lineWidth = width + (dense && !trail && !river ? 5 : 1.4);
        ctx.strokeStyle = river ? water : dense ? '#b9b4a9' : '#8f8865';
        ctx.stroke(path);
        ctx.lineWidth = width;
        ctx.strokeStyle = river ? water : trail ? (dense ? '#b7ad99' : '#a39270') : '#66676a';
        ctx.stroke(path);
        ctx.lineCap = 'butt';
        if (wide) {
          ctx.setLineDash([3, 6]);
          ctx.strokeStyle = 'rgba(232,230,220,.55)';
          ctx.lineWidth = 0.5;
          ctx.stroke(path);
          ctx.setLineDash([]);
        }
        occupancy.lineWidth = width + 1.6;
        occupancy.strokeStyle = '#0000ff';
        occupancy.stroke(path);
      } else {
        // Las partes altas de un edificio no tocan el suelo: se pasa por debajo.
        if (layer === 'building' && f.base > 2.5) continue;
        const fill = layer === 'building' ? '#8b867c' : layer === 'water' ? water : fills[f.kind];
        if (!fill) continue;
        ctx.fillStyle = fill;
        ctx.fill(path, 'evenodd');
        occupancy.fillStyle =
          layer === 'building'
            ? '#ff0000'
            : fill === woods
              ? '#00ff00'
              : fill === grass
                ? '#009900'
                : fill === town
                  ? '#004400'
                  : '#0000ff';
        occupancy.fill(path, 'evenodd');
      }
    }
  }
  const painted = rimColour(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width);
  // Más allá de una ciudad no sigue el pavimento: pesa más el color del mapa global.
  const rim = dense ? (painted.map((value, k) => Math.round(0.35 * value + 0.65 * (isGreen(colour) ? 0.4 * colour[k]! + 0.6 * meadow[k]! : colour[k]!))) as typeof painted) : painted;
  fadeRim(ctx, rim);
  const marks = occupancy.getImageData(0, 0, size, size).data;
  const index = (x: number, z: number) => 4 * (Math.floor(z + HALF) * size + Math.floor(x + HALF));
  const blocked = (x: number, z: number) => marks[index(x, z)]! > 70;
  const start = { x: 0, z: 0 };
  // El punto elegido puede caer en un tejado. Buscar suelo libre junto al edificio.
  if (blocked(0, 0)) {
    outer: for (let r = 1; r <= 320; r++)
      for (let i = 0; i < 8 * r; i++) {
        const a = (i * Math.PI) / (4 * r),
          x = Math.round(Math.cos(a) * r),
          z = Math.round(Math.sin(a) * r);
        if (!blocked(x, z) && !blocked(x - 1, z) && !blocked(x + 1, z) && !blocked(x, z - 1) && !blocked(x, z + 1)) {
          Object.assign(start, { x, z });
          break outer;
        }
      }
  }

  /** Dónde y cómo de alta crece la hierba. La altura es ilustrativa. */
  const lawn = (): Uint8Array => {
    const heights = new Uint8Array(size * size);
    const metres = (tall: number): number => Math.round((255 * tall) / TALLEST_GRASS);
    const [mown, open, shade] = [metres(0.07), metres(0.16), metres(0.13)];
    for (let i = 0; i < heights.length; i++) {
      const [red, tone, blue] = [marks[4 * i]!, marks[4 * i + 1]!, marks[4 * i + 2]!];
      if (red > 40 || blue > 60 || tone < 110) continue;
      heights[i] = tone > 200 ? shade : tone > 140 ? (dense ? mown : open) : open;
    }
    return heights;
  };

  const plant = (): Plant[] => {
    const plants: Plant[] = [];
    const random = randomFrom(8731);
    const conifers = Math.abs(centre.latitude) > 58 || (info.height?.(0, 0) ?? 0) > 1400 ? 0.8 : 0.03;
    // Un árbol por casilla como mucho, movido dentro de ella: ni filas ni troncos pegados.
    const cell = 6.4;
    for (let z = -480; z < 480; z += cell) {
      for (let x = -480; x < 480; x += cell) {
        const [px, pz] = [x + random() * cell, z + random() * cell];
        const [chance, tall, kind] = [random(), random(), random()];
        const j = index(px, pz);
        const tone = marks[j + 1]!;
        // La reserva puede contener pastizales o matorral. No inferimos un bosque.
        const shrub = tone < 140;
        const likely = tone > 200 ? 0.72 : tone > 140 ? 0.05 : tone > 110 ? (wild ? 0.16 : 0.012) : tone > 40 ? 0.016 : 0;
        if (chance > likely || marks[j]! > 20 || marks[j + 2]! > 60) continue;
        if (Math.hypot(px - start.x, pz - start.z) < 6) continue;
        // La copa no atraviesa una fachada.
        const reach = shrub && tone > 110 ? 1 : 3;
        if ([[reach, 0], [-reach, 0], [0, reach], [0, -reach]].some(([dx, dz]) => blocked(px + dx!, pz + dz!))) continue;
        const h = shrub && tone > 110 ? 0.5 + tall * 1.2 : 5 + 5.5 * tall + 4.5 * tall ** 4;
        plants.push({ x: px, z: pz, h, conifer: h > 2 && kind < conifers });
      }
    }
    return plants;
  };

  const scenery = (terrain: Terrain, ground: Texture, atmosphere: Atmosphere, anisotropy: number) => {
    const object = new Group();
    const axis = localPoint(place, { latitude: EIFFEL.latitude, longitude: EIFFEL.longitude });
    const tower = axis && Math.hypot(axis.x, axis.z) < 450 ? axis : null;
    if (fronts.length) {
      object.add(createBuildings({ buildings: fronts, terrain, atmosphere, anisotropy, paris: isCentralParis(centre), tower }));
    }
    const trees = createTrees(plant(), terrain, atmosphere, anisotropy);
    const lawns = createGrass({ heights: lawn(), side: size }, terrain, ground);
    object.add(trees.object, lawns);
    return {
      object,
      update: ({ x, z }: Vector3, high: boolean): void => {
        trees.update(x, z, high);
        lawns.visible = high;
      },
    };
  };
  // El minimapa trabaja con un píxel por metro.
  const map = document.createElement('canvas');
  map.width = map.height = METRES;
  map.getContext('2d')!.drawImage(canvas, 0, 0, METRES, METRES);
  return {
    light,
    canvas: map,
    side: canvas.width,
    pixels: new Uint8Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer),
    rim,
    blocked,
    scenery,
    start,
    reserve: reserve?.name,
    buildings: fronts.length,
  };
}
export type EarthView = ReturnType<typeof paintEarth>;
