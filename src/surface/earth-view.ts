import {
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  RepeatWrapping,
  ShapeUtils,
  SRGBColorSpace,
  Vector2,
} from 'three';
import type { EarthData, Feature, XY } from './earth-data';
import type { Terrain } from './terrain';

const size = 1024;
const buildings = '#a56354';
const woods = '#466435';
const grass = '#82984d';
const town = '#ada990';
const water = '#4f889d';
const fills: Record<string, string> = {
  residential: town,
  commercial: town,
  industrial: '#ada59c',
  retail: town,
  wood: woods,
  forest: woods,
  grass,
  park: grass,
  meadow: grass,
  pitch: grass,
  farmland: '#b8a967',
  orchard: woods,
  wetland: '#7f864d',
  sand: '#dbc694',
  ice: '#e1e9ed',
  rock: '#a79d88',
  scrub: '#737c43',
};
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

function facade() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 64;
  const c = tile.getContext('2d')!;
  c.fillStyle = '#fffcf4';
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#d5cec2';
  c.fillRect(0, 60, 64, 4);
  c.fillStyle = '#655e56';
  c.fillRect(16, 12, 32, 34);
  c.fillStyle = '#587384';
  c.fillRect(18, 15, 28, 29);
  c.fillStyle = '#93b2bf';
  c.fillRect(18, 15, 28, 8);
  c.fillStyle = '#e5e2dc';
  c.fillRect(31, 13, 2, 32);
  c.fillRect(14, 45, 36, 3);
  const texture = new CanvasTexture(tile);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Una sola geometría para todas las fachadas y cubiertas, incluso en ciudades densas.
function blocks(footprints: Feature[], terrain: Terrain) {
  const vertices: number[] = [],
    uv: number[] = [],
    colors: number[] = [];
  const add = (p: XY, y: number, u: number, v: number, color: Color) => {
    vertices.push(p.x, y, p.z);
    uv.push(u, v);
    colors.push(color.r, color.g, color.b);
  };
  const walls = ['#dfcaba', '#efdfbb', '#dde1df', '#c99879', '#b6b6b1'].map((c) => new Color(c));
  const roof = new Color('#9c7660');
  for (const building of footprints) {
    const rings = building.rings.filter((r) => r.length >= 4).map((r) => r.slice(0, -1));
    if (!rings.length) continue;
    const points = rings.flat();
    let low = Infinity,
      high = -Infinity;
    for (const p of points) {
      const h = terrain.heightAt(p.x, p.z);
      low = Math.min(low, h);
      high = Math.max(high, h);
    }
    const bottom = low - 0.4,
      top = high + building.height;
    const colour = walls[Math.floor(Math.abs(points[0]!.x)) % walls.length]!;
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length]!;
        const u = Math.max(1, Math.round(Math.hypot(a.x - b.x, a.z - b.z) / 3.7));
        const v = Math.max(1, Math.round((top - bottom) / 3.2));
        add(a, bottom, 0, 0, colour);
        add(a, top, 0, v, colour);
        add(b, top, u, v, colour);
        add(a, bottom, 0, 0, colour);
        add(b, top, u, v, colour);
        add(b, bottom, u, 0, colour);
      }
    const outlines = rings.map((r) => r.map((p) => new Vector2(p.x, p.z)));
    for (const tri of ShapeUtils.triangulateShape(outlines[0]!, outlines.slice(1))) {
      for (const i of tri) add(points[i]!, top, 0.05, 0.5, roof);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new Mesh(geo, new MeshLambertMaterial({ side: DoubleSide, vertexColors: true, map: facade() }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function paintEarth(info: EarthData, base: Uint8Array, side: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const background = document.createElement('canvas');
  background.width = background.height = side;
  background.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(base), side, side), 0, 0);
  ctx.drawImage(background, 0, 0, size, size);
  ctx.translate(512, 512);
  const mask = document.createElement('canvas');
  mask.width = mask.height = size;
  const occupancy = mask.getContext('2d')!;
  occupancy.translate(512, 512);
  const fronts: Feature[] = [];
  const reserve = info.data.find(
    (f) => f.layer === 'park' && f.name && ctx.isPointInPath(asPath(f), 512, 512, 'evenodd'),
  );
  if (reserve) {
    ctx.fillStyle = 'rgba(146,153,75,.38)';
    ctx.fillRect(-512, -512, 1024, 1024);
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
        ctx.lineWidth = width + 2;
        ctx.strokeStyle = river ? water : '#cabfa4';
        ctx.stroke(path);
        ctx.lineWidth = width;
        ctx.strokeStyle = river ? water : trail ? '#b8a689' : '#63676a';
        ctx.stroke(path);
        if (wide) {
          ctx.setLineDash([5, 6]);
          ctx.strokeStyle = '#eee6c5';
          ctx.lineWidth = 0.5;
          ctx.stroke(path);
          ctx.setLineDash([]);
        }
        occupancy.lineWidth = width + 3;
        occupancy.strokeStyle = '#0000ff';
        occupancy.stroke(path);
      } else {
        const fill = layer === 'building' ? buildings : layer === 'water' ? water : fills[f.kind];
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
        if (layer === 'building') fronts.push(f);
      }
    }
  }
  const marks = occupancy.getImageData(0, 0, size, size).data;
  const index = (x: number, z: number) => 4 * (Math.floor(z + 512) * size + Math.floor(x + 512));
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
  const scenery = (terrain: Terrain) => {
    const group = new Group();
    if (fronts.length) group.add(blocks(fronts, terrain));
    const plants: { x: number; z: number; h: number }[] = [];
    let seed = 8731;
    const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 11000; i++) {
      const x = random() * 960 - 480,
        z = random() * 960 - 480,
        j = index(x, z);
      if (marks[j] || marks[j + 2] || Math.hypot(x - start.x, z - start.z) < 4) continue;
      const green = marks[j + 1]!;
      // La reserva puede contener pastizales o matorral. No inferimos un bosque.
      if (!green && !reserve) continue;
      if (green < 200 && random() > (green === 0 ? 0.34 : green < 100 ? 0.045 : 0.09)) continue;
      plants.push({ x, z, h: green ? 3.5 + random() * 6 : 0.4 + random() * 1.1 });
    }
    // Matas bajas donde el mapa admite vegetación. La altura y la distribución
    // son ilustrativas. Se excluyen calles, edificios y zonas de agua.
    const blades: number[] = [],
      shades: number[] = [];
    for (let i = 0; i < 24000; i++) {
      const r = 160 * random(),
        a = 2 * Math.PI * random();
      const x = start.x + Math.cos(a) * r,
        z = start.z + Math.sin(a) * r;
      const j = index(x, z);
      if (marks[j] || marks[j + 2] || (!reserve && marks[j + 1]! < 120)) continue;
      const y = terrain.heightAt(x, z) - 0.06;
      const h = 0.14 + random() * 0.38;
      const shade = random() * 0.16;
      for (let k = 0; k < 4; k++) {
        const dx = 0.045 * Math.cos(k * 2),
          dz = 0.045 * Math.sin(k * 2);
        blades.push(
          x - dx,
          y,
          z - dz,
          x + dx,
          y,
          z + dz,
          x + (random() - 0.5) * 0.39,
          y + h,
          z + (random() - 0.5) * 0.39,
        );
        shades.push(0.08, 0.08, 0.019, 0.1, 0.11, 0.015, 0.25 + shade, 0.3 + shade, 0.064);
      }
    }
    if (blades.length) {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(blades, 3));
      g.setAttribute('color', new Float32BufferAttribute(shades, 3));
      g.computeVertexNormals();
      group.add(new Mesh(g, new MeshLambertMaterial({ side: DoubleSide, vertexColors: true })));
    }
    if (plants.length) {
      const trunks = new InstancedMesh(
        new CylinderGeometry(0.03, 0.046, 1, 6),
        new MeshLambertMaterial({ color: '#69523f' }),
        plants.length,
      );
      const crowns = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshLambertMaterial(), plants.length * 3);
      const helper = new Object3D();
      for (const [i, { x, z, h }] of plants.entries()) {
        const y = terrain.heightAt(x, z);
        helper.position.set(x, y + 0.21 * h, z);
        helper.scale.set(h, 0.63 * h, h);
        helper.updateMatrix();
        trunks.setMatrixAt(i, helper.matrix);
        for (let lobe = 0; lobe < 3; lobe++) {
          const a = 2.1 * lobe + i;
          const radius = h < 2 ? 0.48 : 0.29;
          helper.position.set(x + Math.sin(a) * 0.17 * h, y + h * (0.48 + 0.1 * lobe), z + Math.cos(a) * 0.17 * h);
          helper.scale.set(radius * h, (0.27 + random() * 0.13) * h, radius * h);
          helper.rotation.y = random() * 6;
          helper.updateMatrix();
          crowns.setMatrixAt(3 * i + lobe, helper.matrix);
          crowns.setColorAt(
            3 * i + lobe,
            new Color(h < 2 ? '#89904d' : '#4c7338').multiplyScalar(0.7 + random() * 0.6),
          );
        }
      }
      crowns.castShadow = true;
      group.add(trunks, crowns);
    }
    return group;
  };
  return {
    canvas,
    side: size,
    pixels: new Uint8Array(ctx.getImageData(0, 0, size, size).data.buffer),
    blocked,
    scenery,
    start,
    reserve: reserve?.name,
    buildings: fronts.length,
  };
}
export type EarthView = ReturnType<typeof paintEarth>;
