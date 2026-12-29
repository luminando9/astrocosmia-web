// Este archivo no depende de Three.js. Reparte las piedras: son una recreación, no están en su sitio real.
import { cross, hash, STONE_MODELS, stonePoint, stoneRim, unit, type Point } from './stone-shape';
import { LEVEL_STEPS, type Terrain } from './terrain';

export interface Stone {
  x: number;
  z: number;
  /** Altura del centro de la piedra: la más alta que no deja ver nada por debajo. */
  y: number;
  /** Lo que hay que bajarla donde el terreno se dibuja con menos detalle. */
  farDrop: number;
  /** Ancho en metros. */
  size: number;
  /** Alto respecto al ancho: las lajas son bajas y los bloques, altos. */
  flatness: number;
  /** Ejes de la piedra en el mundo: ancho, alto y fondo. */
  axes: [Point, Point, Point];
  /** Lo que sobresale del suelo, en metros. */
  visible: number;
  /** De 0, del color de la roca clara, a 1, de la roca oscura. */
  dark: number;
  model: number;
}

/** Tamaños de piedra. Cada uno se ve hasta su distancia: las pequeñas desaparecen antes. */
export interface StoneClass {
  smallest: number;
  largest: number;
  /** Lado de las celdas en que se reparten y piedras por celda, como mucho. */
  cell: number;
  most: number;
  reach: number;
}

export interface StoneSettings {
  classes: readonly StoneClass[];
  /** Parte de las piedras posibles que hay en el suelo con menos y con más roca, y al pie de una ladera. */
  share: { least: number; most: number; foot: number };
  /** Valores del mapa de roca, de 0 a 1, entre los que se pasa del mínimo al máximo. */
  mapRange: readonly [number, number];
  /** Parte de las piedras oscuras: en general y al pie de las laderas. */
  dark: { all: number; foot: number };
}

/** Desde este ancho, una piedra cierra el paso. */
export const SOLID_SIZE = 0.5;
const BODY_RADIUS = 0.3;
/** Parte del alto que queda enterrada como mínimo, incluso donde el suelo está más bajo. */
const SINK = 0.14;
/** Por debajo de esta parte del alto a la vista, la piedra no merece la pena. */
const LEAST_VISIBLE = 0.3;
/** Celdas que se guardan de cada tamaño antes de empezar de nuevo. */
const MOST_CELLS = 6000;

/** Contorno del fondo y altura de cada modelo. */
const shapes = Array.from({ length: STONE_MODELS }, (_, model) => ({ rim: stoneRim(model, 14), top: stonePoint(model, [0, 1, 0])[1] }));

export interface RockMap {
  /** Cuánta roca hay, de 0 a 255, en cuadros de `spacing` metros con el mismo centro que el terreno. */
  values: Uint8Array;
  points: number;
  spacing: number;
}

export interface Stones {
  /** Piedras de un tamaño a menos de `reach` metros. */
  around: (kind: number, x: number, z: number, reach: number) => Stone[];
  /** Si alguien de pie en ese punto tocaría una piedra grande, esa piedra. */
  touching: (x: number, z: number) => Stone | null;
}

/** Ejes de una piedra girada `yaw` y ladeada `tilt` sobre un suelo con esa pendiente. */
function orient(slopeX: number, slopeZ: number, yaw: number, tilt: number): [Point, Point, Point] {
  const up = unit([-slopeX, 1, -slopeZ]);
  const east = unit([1, slopeX, 0]);
  const south = cross(east, up);
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const width: Point = [0, 1, 2].map((i) => c * (east[i] ?? 0) + s * (south[i] ?? 0)) as Point;
  const flatDepth = cross(width, up);
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const height: Point = [0, 1, 2].map((i) => ct * (up[i] ?? 0) + st * (flatDepth[i] ?? 0)) as Point;
  return [width, height, cross(width, height)];
}

/**
 * Apoya una piedra: todo el contorno de su fondo queda bajo el suelo. Así no flota aunque el suelo sea
 * irregular o esté en cuesta. Devuelve la altura de su centro y lo que asoma.
 */
export function seat(
  heightAt: (x: number, z: number) => number,
  { x, z, size, flatness, axes, model }: Pick<Stone, 'x' | 'z' | 'size' | 'flatness' | 'axes' | 'model'>,
): { y: number; visible: number } {
  const [a, b, c] = axes;
  const tall = size * flatness;
  const { rim, top } = shapes[model] as (typeof shapes)[number];
  let y = Infinity;
  for (const point of rim) {
    const [u, v, w] = [point[0] * size, point[1] * tall, point[2] * size];
    const ground = heightAt(x + u * a[0] + v * b[0] + w * c[0], z + u * a[2] + v * b[2] + w * c[2]);
    y = Math.min(y, ground - (u * a[1] + v * b[1] + w * c[1]));
  }
  y -= SINK * tall;
  return { y, visible: y + top * tall * b[1] - heightAt(x, z) };
}

/** `clear`: puntos alrededor de los cuales no se ponen piedras grandes. */
export function createStones(
  terrain: Terrain, map: RockMap, settings: StoneSettings, clear: readonly { x: number; z: number }[],
): Stones {
  const { classes, share, mapRange, dark } = settings;
  const half = terrain.size / 2;
  const rockAt = (x: number, z: number): number => {
    const [column, row] = [x, z].map((value) => Math.min(map.points - 1, Math.max(0, Math.floor((value + half) / map.spacing))));
    return (map.values[(row ?? 0) * map.points + (column ?? 0)] ?? 0) / 255;
  };
  const clamp = (value: number): number => Math.min(1, Math.max(0, value));

  const cells = classes.map(() => new Map<number, Stone[]>());
  const fill = (kind: number, column: number, row: number): Stone[] => {
    const { smallest, largest, cell, most } = classes[kind] as StoneClass;
    const stones: Stone[] = [];
    for (let i = 0; i < most; i++) {
      const random = (n: number): number => hash(kind, column, row, i, n);
      const [x, z] = [(column + random(0)) * cell, (row + random(1)) * cell];
      if (Math.max(Math.abs(x), Math.abs(z)) > half - 2) continue;
      const [slopeX, slopeZ] = terrain.gradientAt(x, z);
      const steep = Math.hypot(slopeX, slopeZ);
      // En las paredes no se sujetan.
      if (steep > 0.9) continue;
      // Al pie de las laderas se acumulan los bloques que caen.
      const foot = clamp((steep - 0.18) / 0.3);
      const bare = clamp((rockAt(x, z) - mapRange[0]) / (mapRange[1] - mapRange[0]));
      if (random(2) > Math.max(share.least + (share.most - share.least) * bare, share.foot * foot)) continue;
      // Muchas pequeñas y pocas grandes, como en las fotos.
      const size = smallest / (1 - random(3) * (1 - (smallest / largest) ** 1.8)) ** (1 / 1.8);
      if (size >= SOLID_SIZE && clear.some((point) => Math.hypot(x - point.x, z - point.z) < 4)) continue;
      const block = random(4) < 0.45 + 0.35 * foot;
      const model = Math.floor(random(10) * STONE_MODELS);
      const flatness = block ? 0.6 + 0.35 * random(5) : 0.36 + 0.22 * random(5);
      const axes = orient(slopeX, slopeZ, random(6) * 2 * Math.PI, (random(7) - 0.5) * (block ? 0.5 : 0.25));
      const placed = { x, z, size, flatness, axes, model };
      const { y, visible } = seat(terrain.heightAt, placed);
      if (visible < LEAST_VISIBLE * size * flatness) continue;
      // A lo lejos el terreno se dibuja con menos puntos y puede quedar más bajo. Solo el último tamaño se ve hasta allí.
      const farDrop = kind < classes.length - 1 ? 0 : Math.max(0, ...LEVEL_STEPS.slice(1).map((step) =>
        y - seat((px, pz) => terrain.heightAt(px, pz, step), placed).y));
      stones.push({
        ...placed, y, farDrop, visible,
        dark: random(8) < dark.all + (dark.foot - dark.all) * foot ? 0.6 + 0.4 * random(9) : 0.25 * random(9),
      });
    }
    return stones;
  };
  const around = (kind: number, x: number, z: number, reach: number): Stone[] => {
    const { cell } = classes[kind] as StoneClass;
    const known = cells[kind] as Map<number, Stone[]>;
    if (known.size > MOST_CELLS) known.clear();
    const found: Stone[] = [];
    for (let row = Math.floor((z - reach) / cell); row <= Math.floor((z + reach) / cell); row++) {
      for (let column = Math.floor((x - reach) / cell); column <= Math.floor((x + reach) / cell); column++) {
        const key = row * 65536 + column;
        let stones = known.get(key);
        if (!stones) known.set(key, (stones = fill(kind, column, row)));
        for (const stone of stones) if ((stone.x - x) ** 2 + (stone.z - z) ** 2 < reach * reach) found.push(stone);
      }
    }
    return found;
  };

  return {
    around,
    touching: (x, z) => {
      for (let kind = 0; kind < classes.length; kind++) {
        const { largest } = classes[kind] as StoneClass;
        if (largest <= SOLID_SIZE) continue;
        for (const stone of around(kind, x, z, largest / 2 + BODY_RADIUS)) {
          if (stone.size >= SOLID_SIZE && Math.hypot(stone.x - x, stone.z - z) < 0.42 * stone.size + BODY_RADIUS) return stone;
        }
      }
      return null;
    },
  };
}
