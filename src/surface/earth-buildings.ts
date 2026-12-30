import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, ShapeUtils, Vector2, type Material,
} from 'three';
import type { Atmosphere } from './atmosphere';
import type { Feature, XY } from './earth-data';
import { describeBuilding, facadeRuns, inset, outward, tidy, type BuildingStyle } from './earth-shapes';
import { buildingTextures, FACADE, latticeTexture } from './earth-textures';
import type { Terrain } from './terrain';

/** Metros por lado de cada grupo de edificios: los que quedan fuera de la vista no se dibujan. */
const CELL = 180;
/** Metros de cada vano y de cada planta, y de la planta baja. */
const BAY = { stone: 2.7, plain: 3.4, glass: 3.6 } as const;
const STOREY = 3.1;
const GROUND_STOREY = 4;

type Surface = 'stone' | 'plain' | 'glass' | 'mansard' | 'roof' | 'lattice';
type Point = readonly [x: number, y: number, z: number];

const palette = (...colours: string[]): Color[] => colours.map((colour) => new Color(colour));
/** Caliza: del crema al gris. */
const STONE = palette('#efe5d0', '#e9dec6', '#e6dcc9', '#ddd3bf', '#f0e8d8');
const ZINC = palette('#8f989f', '#868f97', '#99a1a6');
const WALLS = palette('#ddd6c8', '#d3c7b1', '#cfccc6', '#e2dccf', '#c9b698', '#b98f74', '#c4beb4', '#d8c6a6');
const TILES = palette('#8d5a45', '#7c5142', '#6d6763', '#94674d');
const FLAT = palette('#8f8c87', '#9b978f', '#7f7e7c');
const CHIMNEY = new Color('#b9886c');
const IRON = new Color('#6d5e4e');

class Builder {
  readonly #parts = new Map<string, { surface: Surface; position: number[]; normal: number[]; uv: number[]; colour: number[] }>();
  #cell = '';

  /** Lo que se añada después va al grupo de este punto. */
  at({ x, z }: XY): void {
    this.#cell = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
  }

  corner(surface: Surface, [x, y, z]: Point, [nx, ny, nz]: Point, u: number, v: number, colour: Color): void {
    const key = `${surface} ${this.#cell}`;
    let part = this.#parts.get(key);
    if (!part) this.#parts.set(key, (part = { surface, position: [], normal: [], uv: [], colour: [] }));
    part.position.push(x, y, z);
    part.normal.push(nx, ny, nz);
    part.uv.push(u, v);
    part.colour.push(colour.r, colour.g, colour.b);
  }

  /** Cuadrilátero visto desde fuera: abajo a la derecha, arriba a la derecha, arriba a la izquierda y abajo a la izquierda. */
  quad(
    surface: Surface, corners: readonly [Point, Point, Point, Point], colour: Color,
    [u0, v0, u1, v1]: readonly [number, number, number, number] = [0.5, 0.5, 0.5, 0.5], normals?: readonly [Point, Point],
  ): void {
    const [a, b, c, d] = corners;
    const flat = normalOf(a, b, c);
    const [right, left] = normals ?? [flat, flat];
    this.corner(surface, a, right, u0, v0, colour);
    this.corner(surface, b, right, u0, v1, colour);
    this.corner(surface, c, left, u1, v1, colour);
    this.corner(surface, a, right, u0, v0, colour);
    this.corner(surface, c, left, u1, v1, colour);
    this.corner(surface, d, left, u1, v0, colour);
  }

  triangle(surface: Surface, a: Point, b: Point, c: Point, colour: Color, scale: number): void {
    const normal = normalOf(a, b, c);
    const run = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const across = [(b[0] - a[0]) / run, (b[2] - a[2]) / run] as const;
    for (const p of [a, b, c]) {
      const [x, z] = [p[0] - a[0], p[2] - a[2]];
      this.corner(surface, p, normal, (x * across[0] + z * across[1]) * scale, (z * across[0] - x * across[1]) * scale, colour);
    }
  }

  /** Tapa horizontal con sus patios. */
  cap(rings: readonly XY[][], y: number, colour: Color, up = true): void {
    const points = rings.flat();
    const [outer, ...holes] = rings.map((ring) => ring.map(({ x, z }) => new Vector2(x, z)));
    for (const [i = 0, j = 0, k = 0] of ShapeUtils.triangulateShape(outer!, holes)) {
      const [a, b, c] = [points[i]!, points[j]!, points[k]!];
      const faces = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 0;
      for (const p of faces === up ? [a, b, c] : [a, c, b]) {
        this.corner('roof', [p.x, y, p.z], [0, up ? 1 : -1, 0], p.x * 0.16, p.z * 0.16, colour);
      }
    }
  }

  build(materials: Record<Surface, Material>): Group {
    const group = new Group();
    for (const { surface, position, normal, uv, colour } of this.#parts.values()) {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3));
      geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
      geometry.setAttribute('color', new Float32BufferAttribute(colour, 3));
      const mesh = new Mesh(geometry, materials[surface]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
    }
    return group;
  }
}

function normalOf(a: Point, b: Point, c: Point): Point {
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

/** Paredes entre dos alturas, con las ventanas en vanos y plantas enteros. */
function walls(add: Builder, ring: readonly XY[], bottom: number, top: number, surface: 'stone' | 'plain' | 'glass', colour: Color): void {
  const upper = Math.max(1, Math.round((top - bottom - GROUND_STOREY) / STOREY));
  const ground = Math.min(GROUND_STOREY, (top - bottom) * 0.6);
  const storey = (top - bottom - ground) / upper;
  for (const run of facadeRuns(ring)) {
    const lengths = run.slice(1).map((p, i) => Math.hypot(p.x - run[i]!.x, p.z - run[i]!.z));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    // Un paño estrecho se queda sin ventanas: el borde de la textura es muro.
    const bays = total < BAY[surface] * 0.75 ? 0 : Math.max(1, Math.round(total / BAY[surface]));
    const sides = lengths.map((_, i) => outward(run[i]!, run[i + 1]!));
    // En una fachada curva, la luz cambia poco a poco.
    const normals = run.map((_, i): Point => {
      const [one, two] = [sides[i - 1] ?? sides[i]!, sides[i] ?? sides[i - 1]!];
      const length = Math.hypot(one.x + two.x, one.z + two.z) || 1;
      return [(one.x + two.x) / length, 0, (one.z + two.z) / length];
    });
    // Cada tramo empieza en un vano distinto, para que no se repitan las cortinas ni los portales.
    const shift = Math.floor(Math.abs(run[0]!.x * 7 + run[0]!.z * 3)) % FACADE.bays;
    let along = 0;
    for (const [i, length] of lengths.entries()) {
      const [a, b] = [run[i]!, run[i + 1]!];
      const u0 = (shift + (bays * along) / total) / FACADE.bays;
      const u1 = (shift + (bays * (along += length)) / total) / FACADE.bays;
      const face = (y0: number, y1: number, v0: number, v1: number): void =>
        add.quad(surface, [[a.x, y0, a.z], [a.x, y1, a.z], [b.x, y1, b.z], [b.x, y0, b.z]], colour, [u0, v0, u1, v1], [normals[i]!, normals[i + 1]!]);
      face(bottom, bottom + ground, 0, 1 / FACADE.rows);
      for (let floor = 0; floor < upper; floor += FACADE.rows - 1) {
        const count = Math.min(FACADE.rows - 1, upper - floor);
        face(bottom + ground + floor * storey, bottom + ground + (floor + count) * storey, 1 / FACADE.rows, (1 + count) / FACADE.rows);
      }
    }
  }
}

/** Paredes lisas, para partes altas, casetas y antepechos. */
function plainWalls(add: Builder, ring: readonly XY[], bottom: number, top: number, colour: Color): void {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length]!;
    add.quad('roof', [[a.x, bottom, a.z], [a.x, top, a.z], [b.x, top, b.z], [b.x, bottom, b.z]], colour, [0.06, 0.06, 0.06, 0.06]);
  }
}

/** Une dos contornos a distinta altura: la cara de abajo de una cornisa, su canto o un faldón. */
function slope(add: Builder, low: readonly XY[], y0: number, high: readonly XY[], y1: number, surface: Surface, colour: Color, bay = 0): void {
  for (const [i, a] of low.entries()) {
    const j = (i + 1) % low.length;
    const [b, c, d] = [low[j]!, high[j]!, high[i]!];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const bays = bay && length > bay * 0.8 ? Math.max(1, Math.round(length / bay)) / 2 : 0;
    // Sin vanos se usa una franja sin buhardilla.
    const uv = bay ? [0, 0.02, bays || Math.min(0.1, length * 0.05), 0.98] as const : [0.06, 0.06, 0.06, 0.06] as const;
    add.quad(surface, [[a.x, y0, a.z], [d.x, y1, d.z], [c.x, y1, c.z], [b.x, y0, b.z]], colour, uv);
  }
}

function cornice(add: Builder, ring: readonly XY[], y: number, out: number, tall: number, colour: Color): void {
  const wide = inset(ring, -out)!;
  slope(add, ring, y - tall, wide, y - tall * 0.55, 'roof', colour);
  slope(add, wide, y - tall * 0.55, wide, y, 'roof', colour);
  slope(add, wide, y, ring, y + 0.04, 'roof', colour);
}

/** Tejado a cuatro aguas de una casa. Devuelve false si la planta no es casi un rectángulo. */
function hipRoof(add: Builder, ring: readonly XY[], eave: number, rise: number, colour: Color): boolean {
  if (ring.length !== 4) return false;
  const wide = inset(ring, -0.45)!;
  const side = (i: number): number => Math.hypot(wide[(i + 1) % 4]!.x - wide[i]!.x, wide[(i + 1) % 4]!.z - wide[i]!.z);
  const first = side(0) + side(2) >= side(1) + side(3) ? 0 : 1;
  const [a, b, c, d] = [0, 1, 2, 3].map((k) => wide[(first + k) % 4]!) as [XY, XY, XY, XY];
  const [long, short] = [(side(first) + side((first + 2) % 4)) / 2, (side((first + 1) % 4) + side((first + 3) % 4)) / 2];
  const back = Math.min(0.48, (0.42 * short) / long);
  const middle = (p: XY, q: XY): XY => ({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 });
  const [left, right] = [middle(d, a), middle(b, c)];
  const ridge = (t: number): Point => [left.x + (right.x - left.x) * t, eave + rise, left.z + (right.z - left.z) * t];
  const [one, two] = [ridge(back), ridge(1 - back)];
  const at = ({ x, z }: XY): Point => [x, eave, z];
  const scale = 0.28;
  // Los contornos exteriores giran como el reloj: de `a` a `b` el tejado queda a la derecha.
  add.triangle('roof', at(a), one, two, colour, scale);
  add.triangle('roof', at(a), two, at(b), colour, scale);
  add.triangle('roof', at(c), two, one, colour, scale);
  add.triangle('roof', at(c), one, at(d), colour, scale);
  add.triangle('roof', at(b), two, at(c), colour, scale);
  add.triangle('roof', at(d), one, at(a), colour, scale);
  add.cap([wide], eave - 0.02, colour, false);
  return true;
}

function box(add: Builder, { x, z }: XY, [w, d]: readonly [number, number], bottom: number, top: number, colour: Color): void {
  const ring = [{ x: x - w, z: z - d }, { x: x + w, z: z - d }, { x: x + w, z: z + d }, { x: x - w, z: z + d }];
  plainWalls(add, ring, bottom, top, colour);
  add.cap([ring], top, colour);
}

/** Color de fachada del mapa, sin tonos que ninguna pared tendría. */
function mapped(colour: string): Color | null {
  if (!/^#[0-9a-f]{6}$/i.test(colour)) return null;
  const parsed = new Color(colour);
  const { h, s, l } = parsed.getHSL({ h: 0, s: 0, l: 0 });
  return parsed.setHSL(h, Math.min(s, 0.24), Math.min(0.86, Math.max(0.2, l)));
}

function addBuilding(add: Builder, building: Feature, terrain: Terrain, paris: boolean): void {
  const rings = building.rings.map((ring, i) => tidy(ring, i === 0)).filter((ring) => ring.length >= 3);
  const outer = rings[0];
  if (!outer) return;
  let [low, high] = [Infinity, -Infinity];
  for (const { x, z } of rings.flat()) {
    const y = terrain.heightAt(x, z);
    low = Math.min(low, y);
    high = Math.max(high, y);
  }
  add.at(outer[0]!);
  const { height, style } = describeBuilding(building, paris);
  // En cuesta, la altura se cuenta desde el punto medio de la planta.
  const ground = (low + high) / 2;
  const top = Math.max(ground + height, high + 1);
  const bottom = building.base > 0 ? ground + building.base : low - 0.4;
  // La planta baja empieza cerca de la parte alta del terreno, sobre un zócalo: si no, quedaría enterrada.
  const floor = Math.min(low + 0.8 * (high - low), top - 3);
  const facade = (ring: XY[], eave: number, surface: 'stone' | 'plain' | 'glass', colour: Color): void => {
    if (floor > bottom) plainWalls(add, ring, bottom, floor, colour);
    walls(add, ring, Math.max(bottom, floor), eave, surface, colour);
  };
  const pick = (from: readonly Color[], salt = 0): Color => from[Math.floor(Math.abs(outer[0]!.x * 3 + outer[0]!.z + salt)) % from.length]!;
  const own = mapped(building.colour);
  const each = (draw: (ring: XY[]) => void): void => rings.forEach(draw);

  const draw: Record<BuildingStyle, () => void> = {
    plain: () => {
      const colour = own ?? pick(paris ? STONE : WALLS);
      each((ring) => plainWalls(add, ring, bottom, top, colour));
      add.cap(rings, top, own ?? pick(paris ? ZINC : FLAT));
      if (building.base > 0) add.cap(rings, bottom, colour, false);
    },
    tower: () => {
      const colour = own ?? pick(FLAT).clone().lerp(new Color('#ffffff'), 0.45);
      each((ring) => facade(ring, top - 1.1, 'glass', colour));
      each((ring) => plainWalls(add, ring, top - 1.1, top, colour));
      add.cap(rings, top - 0.5, pick(FLAT));
    },
    block: () => {
      const colour = own ?? pick(WALLS);
      each((ring) => facade(ring, top - 0.7, 'plain', colour));
      each((ring) => plainWalls(add, ring, top - 0.7, top, colour));
      each((ring) => cornice(add, ring, top, 0.28, 0.4, colour));
      add.cap(rings, top - 0.35, pick(FLAT));
    },
    house: () => {
      const colour = own ?? pick(WALLS);
      const rise = Math.min(2.6, height * 0.36);
      const eave = top - rise;
      if (!hipRoof(add, outer, eave, rise, pick(TILES, 5))) return draw.block();
      each((ring) => facade(ring, eave, 'plain', colour));
    },
    paris: () => {
      const colour = pick(STONE);
      const zinc = pick(ZINC, 3);
      const tall = Math.min(3.4, height * 0.24);
      const steep = rings.map((ring) => inset(ring, 1.1));
      const fits = steep.every((ring) => ring !== null);
      const eave = fits ? top - tall : top - 0.5;
      each((ring) => facade(ring, eave, 'stone', colour));
      each((ring) => cornice(add, ring, eave, 0.42, 0.62, colour));
      if (!fits) return add.cap(rings, eave, zinc);
      const shoulder = eave + tall * 0.84;
      rings.forEach((ring, i) => slope(add, ring, eave, steep[i]!, shoulder, 'mansard', zinc, 3.2));
      const crown = steep.map((ring) => inset(ring!, 2.6));
      const closes = crown.every((ring) => ring !== null);
      if (closes) steep.forEach((ring, i) => slope(add, ring!, shoulder, crown[i]!, top, 'roof', zinc));
      add.cap((closes ? crown : steep) as XY[][], closes ? top : shoulder, zinc);
      // Chimeneas en alguna medianera.
      const roof = (closes ? crown : steep)[0]!;
      for (let i = 0; i < Math.min(3, roof.length); i++) {
        const at = roof[(i * 3) % roof.length]!;
        if (i > 0 && (i * 3) % roof.length < 3) break;
        box(add, at, i % 2 ? [0.35, 1] : [1, 0.35], shoulder - 0.4, top + 1.3, colour);
        box(add, at, i % 2 ? [0.14, 0.75] : [0.75, 0.14], top + 1.3, top + 1.85, CHIMNEY);
      }
    },
  };
  draw[style]();
}

/**
 * Torre Eiffel. El mapa la describe por partes, pero cada pata inclinada sale como un bloque vertical con toda la planta
 * que barre. Aquí se conservan las plataformas del mapa y solo se da forma a las patas, con las medidas publicadas: base de
 * 125 m, plataformas a 57, 115 y 276 m, y 330 m en total.
 */
export const EIFFEL = { latitude: 48.85826, longitude: 2.2945, reach: 95 } as const;
/** Altura, distancia del eje al centro de cada pata y ancho de la pata. Las patas miran a los puntos cardinales. */
const LEGS: readonly (readonly [y: number, away: number, width: number])[] = [
  [0, 64.5, 25], [14, 58, 23.5], [28, 51.8, 21.5], [42, 46, 19], [57, 40.4, 16.5], [75, 33.8, 14.8], [95, 27, 13],
  [115, 21.4, 11.4], [140, 15.6, 10.4], [170, 11, 9.2], [205, 7.4, 7.8], [240, 5, 6.4], [276, 3.4, 4.8],
];

function eiffelTower(add: Builder, centre: XY, terrain: Terrain): void {
  const ground = terrain.heightAt(centre.x, centre.z);
  add.at(centre);
  for (const [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) {
    // La planta está girada 45 grados: las esquinas de cada pata miran al eje, hacia fuera y a los lados.
    const ringAt = ([, away, width]: (typeof LEGS)[number]): XY[] => {
      const half = width / Math.SQRT2;
      const [x, z] = [centre.x + dx * away, centre.z + dz * away];
      return [{ x, z: z - half }, { x: x + half, z }, { x, z: z + half }, { x: x - half, z }];
    };
    for (const [i, level] of LEGS.slice(0, -1).entries()) {
      const next = LEGS[i + 1]!;
      const [low, high] = [ringAt(level), ringAt(next)];
      const panels = Math.max(1, Math.round((next[0] - level[0]) / level[2]));
      for (const [k, a] of low.entries()) {
        const j = (k + 1) % 4;
        const [b, c, d] = [low[j]!, high[j]!, high[k]!];
        const [y0, y1] = [ground + level[0] - (i ? 0 : 1), ground + next[0]];
        add.quad('lattice', [[a.x, y0, a.z], [d.x, y1, d.z], [c.x, y1, c.z], [b.x, y0, b.z]], IRON, [0, 0, 2, 2 * panels]);
      }
    }
  }
  // Los arcos entre las patas, bajo la primera plataforma.
  const corner = (turn: number, away: number): XY => ({ x: centre.x + Math.sin(turn) * away, z: centre.z - Math.cos(turn) * away });
  for (let side = 0; side < 4; side++) {
    const [from, to] = [corner((side * Math.PI) / 2, 55), corner(((side + 1) * Math.PI) / 2, 55)];
    const steps = 18;
    const point = (i: number, drop: number): Point => {
      const t = 0.14 + (0.72 * i) / steps;
      const y = 10 + 39 * Math.sqrt(Math.max(0, 1 - ((t - 0.5) / 0.37) ** 2)) - drop;
      // El plano de la cara se inclina hacia dentro igual que las patas.
      const lean = 1 - 0.0065 * y;
      return [
        centre.x + (from.x + (to.x - from.x) * t - centre.x) * lean, ground + y,
        centre.z + (from.z + (to.z - from.z) * t - centre.z) * lean,
      ];
    };
    for (let i = 0; i < steps; i++) {
      add.quad('lattice', [point(i, 3.4), point(i, 0), point(i + 1, 0), point(i + 1, 3.4)], IRON, [0, 0, 1, 1]);
    }
  }
}

export interface BuildingSite {
  buildings: readonly Feature[];
  terrain: Terrain;
  atmosphere: Atmosphere;
  anisotropy: number;
  paris: boolean;
  /** Dónde queda el eje de la torre Eiffel, si está en la zona. */
  tower: XY | null;
}

/** Si una parte del mapa es una pata o el fuste de la torre: se sustituye por `eiffelTower`. */
const isLeg = ({ base, height }: Feature): boolean => base >= 4 && base < 276 && height - base > 20;

export function createBuildings({ buildings, terrain, atmosphere, anisotropy, paris, tower }: BuildingSite): Group {
  const add = new Builder();
  for (const building of buildings) {
    const at = building.rings[0]![0]!;
    if (tower && Math.hypot(at.x - tower.x, at.z - tower.z) < EIFFEL.reach && isLeg(building)) continue;
    addBuilding(add, building, terrain, paris);
  }
  if (tower) eiffelTower(add, tower, terrain);
  const textures = buildingTextures(anisotropy);
  const make = (map: (typeof textures)['roof'], options = {}): MeshLambertMaterial => {
    const material = new MeshLambertMaterial({ map, vertexColors: true, ...options });
    material.onBeforeCompile = atmosphere.addHaze;
    return material;
  };
  return add.build({
    stone: make(textures.stone), plain: make(textures.plain), glass: make(textures.glass),
    mansard: make(textures.mansard), roof: make(textures.roof),
    lattice: make(latticeTexture(anisotropy), { side: DoubleSide, alphaTest: 0.4, alphaToCoverage: true }),
  });
}
