import { ShaderLib, Texture, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import script from '../../scripts/prepare-mars-ground.mjs?raw';
import info from '../assets/gale/terrain.json';
import { LOCALES } from '../i18n';
import { surfaceTexts, surfaceUrl } from '../i18n/surface';
import { createGroundMaterial, GROUND_COLOURS, GROUND_KINDS, PHOTO_TONES, type GroundKind } from './ground-material';
import { buildChunk, CHUNK_CELLS, chunkIndex, createTerrain, LEVEL_STEPS, levelFor } from './terrain';
import { heading, MAX_SLOPE, walk, type Bounds } from './walk';

const POINTS = CHUNK_CELLS * 2 + 1;
const HALF = CHUNK_CELLS;
/** Terreno de prueba, de 128 m de lado y con alturas de 0 a 65,535 m. */
const create = (height: (x: number, z: number) => number) =>
  createTerrain(
    { points: POINTS, spacing: 1, base: 0, step: 0.001 },
    Uint16Array.from({ length: POINTS ** 2 }, (_, i) =>
      Math.round(height((i % POINTS) - HALF, Math.floor(i / POINTS) - HALF) * 1000),
    ),
  );
const bounds: Bounds = { minX: -50, maxX: 50, minZ: -50, maxZ: 50 };
const hills = create((x, z) => 20 + 4 * Math.sin(x / 7) + 3 * Math.cos(z / 5));

describe('terreno', () => {
  it('da la altura de cada punto y la del triángulo que se dibuja entre ellos', () => {
    const terrain = create((x, z) => (x === 1 && z === 1 ? 10 : 0));
    expect(terrain.heightAt(1, 1)).toBeCloseTo(10, 3);
    expect(terrain.heightAt(0.25, 0.25)).toBeCloseTo(0, 6); // triángulo del noroeste, llano
    expect(terrain.heightAt(0.75, 0.75)).toBeCloseTo(5, 3); // triángulo del sureste
    const index = chunkIndex(1);
    // Ese es el reparto de los triángulos de la malla: la diagonal une noreste y suroeste.
    expect([...index.slice(0, 6)]).toEqual([0, 65, 1, 1, 65, 66]);
  });

  it('coloca los bloques a escala real, con el norte de la foto hacia -Z', () => {
    const { positions, uvs, normals } = buildChunk(hills, 0, 0, 1);
    expect([positions[0], positions[2]]).toEqual([-HALF, -HALF]);
    expect(positions[1]).toBeCloseTo(hills.heightAt(-HALF, -HALF), 4);
    expect([uvs[0], uvs[1]]).toEqual([0, 1]);
    for (let i = 1; i < normals.length; i += 3) expect(normals[i]).toBeGreaterThan(0);
  });

  it.each(LEVEL_STEPS)('el bloque de paso %i comparte el borde con el vecino y lo tapa con un faldón', (step) => {
    const side = CHUNK_CELLS / step + 1;
    const [west, east] = [buildChunk(hills, 0, 0, step), buildChunk(hills, 1, 0, step)];
    for (let row = 0; row < side; row++) {
      const [a, b] = [(row * side + side - 1) * 3, row * side * 3];
      expect(west.positions.slice(a, a + 3)).toEqual(east.positions.slice(b, b + 3));
    }
    const vertices = west.positions.length / 3;
    expect(vertices).toBe(side ** 2 + 4 * (side - 1));
    expect(Math.max(...chunkIndex(step))).toBe(vertices - 1);
    expect(west.positions[side ** 2 * 3 + 1]).toBeCloseTo((west.positions[1] ?? NaN) - 3, 4);
  });

  it('pierde detalle con la distancia, sin ir y venir en el límite', () => {
    const limits = [100, 300] as const;
    expect([0, 99, 101, 301].map((distance) => levelFor(distance, limits))).toEqual([0, 0, 1, 2]);
    expect(levelFor(105, limits, 0)).toBe(0);
    expect(levelFor(120, limits, 0)).toBe(1);
    expect(levelFor(99, limits, 1)).toBe(0);
    expect(levelFor(900, limits, 0)).toBe(2);
  });
});

describe('suelo cercano', () => {
  const create = () => {
    const ground = createGroundMaterial(new Texture(), info.closerPhoto);
    const { uniforms, vertexShader, fragmentShader } = ShaderLib.lambert;
    const shader = { uniforms: { ...uniforms }, vertexShader, fragmentShader } as WebGLProgramParametersWithUniforms;
    ground.material.onBeforeCompile(shader, null as unknown as WebGLRenderer);
    return { ground, shader };
  };
  const textures = () =>
    Object.fromEntries(GROUND_KINDS.map((kind) => [kind, new Texture()])) as Record<GroundKind, Texture>;

  it('se añade al material de Three.js y declara todo lo que usa', () => {
    const { shader } = create();
    expect(shader.vertexShader).toContain('vGround = position;');
    expect(shader.fragmentShader).toContain('photoColour(photoTone)');
    expect(shader.fragmentShader).toContain('normalize(normal + tilt');
    expect(shader.fragmentShader).not.toContain('undefined');
    for (const name of ['noiseMap', 'closerPhoto', 'closerFrame', ...GROUND_KINDS.flatMap((kind) => [`${kind}Map`, `${kind}Normal`, `${kind}Mean`])]) {
      expect(shader.uniforms).toHaveProperty(name);
      expect(shader.fragmentShader).toContain(name);
    }
  });

  it('aparece poco a poco cuando se han cargado las texturas', () => {
    const { ground, shader } = create();
    const amount = () => shader.uniforms.detailAmount?.value as number;
    ground.update(1);
    expect(amount()).toBe(0);
    ground.setDetail(textures());
    ground.update(0.1);
    expect(amount()).toBeGreaterThan(0);
    expect(amount()).toBeLessThan(1);
    for (let i = 0; i < 20; i++) ground.update(0.1);
    expect(amount()).toBe(1);
    expect(shader.uniforms.reliefAmount?.value).toBe(0);
  });

  it('en calidad baja prescinde del relieve y de la foto detallada', () => {
    const { ground } = create();
    expect(ground.material.defines).toHaveProperty('GROUND_HIGH');
    ground.setHigh(false);
    expect(ground.material.defines).not.toHaveProperty('GROUND_HIGH');
  });

  it('usa los mismos tonos que las texturas y la foto', () => {
    for (const kind of GROUND_KINDS) expect(script).toContain(`colour: [${GROUND_COLOURS[kind].join(', ')}]`);
    expect(PHOTO_TONES.map(({ at }) => at)).toEqual([0, 0.3, 0.65, 1]);
    expect(PHOTO_TONES[1].colour).toEqual(GROUND_COLOURS.sand);
    expect(PHOTO_TONES[2].colour).toEqual(GROUND_COLOURS.rock);
  });

  it('la foto detallada cubre lo transitable con margen', () => {
    const { minX, minZ, size } = info.closerPhoto;
    const { walkable } = info;
    for (const margin of [walkable.minX - minX, walkable.minZ - minZ, minX + size - walkable.maxX, minZ + size - walkable.maxZ]) {
      expect(margin).toBeGreaterThan(100);
    }
  });
});

describe('movimiento', () => {
  it('sigue la mirada: con yaw 0, adelante es el norte', () => {
    expect(heading(1, 0, 0)?.[0]).toBeCloseTo(0);
    expect(heading(1, 0, 0)?.[1]).toBe(-1);
    expect(heading(0, 1, 0)?.[0]).toBeCloseTo(1);
    expect(heading(1, 0, Math.PI / 2)?.[0]).toBeCloseTo(-1); // a la izquierda está el oeste
    expect(Math.hypot(...(heading(1, 1, 0.7) ?? []))).toBeCloseTo(1);
    expect(heading(0, 0, 1)).toBeNull();
  });

  it('mide la distancia sobre el suelo', () => {
    const flat = { x: 0, z: 0 };
    expect(walk(create(() => 5), flat, [1, 0], 10, bounds)).toBeNull();
    expect(flat.x).toBeCloseTo(10, 6);
    const uphill = { x: 0, z: 0 };
    walk(create((x) => 32 + 0.5 * x), uphill, [1, 0], 10, bounds);
    expect(Math.hypot(uphill.x, 0.5 * uphill.x)).toBeCloseTo(10, 3);
  });

  it('avisa en el borde, no lo cruza y deja seguir a lo largo', () => {
    const walker = { x: 49, z: 0 };
    expect(walk(create(() => 5), walker, [Math.SQRT1_2, Math.SQRT1_2], 20, bounds)).toBe('edge');
    expect(walker.x).toBe(50);
    expect(walker.z).toBeCloseTo(20 * Math.SQRT1_2, 5);
  });

  it('no sube a una pendiente extrema, pero la rodea', () => {
    const wall = create((x) => (x > 5 ? Math.min(60, (x - 5) * 2) : 0));
    const walker = { x: 0, z: 0 };
    expect(walk(wall, walker, [1, 0], 30, bounds)).toBe('steep');
    expect(walker.x).toBeLessThan(6);
    walk(wall, walker, [Math.SQRT1_2, Math.SQRT1_2], 10, bounds);
    expect(walker.z).toBeGreaterThan(5);
  });

  it('tampoco salta desde arriba, pero de una pendiente extrema se puede bajar', () => {
    const cliff = create((x) => (x > 5 ? Math.max(0, 40 - (x - 5) * 2) : 40));
    const top = { x: 0, z: 0 };
    expect(walk(cliff, top, [1, 0], 30, bounds)).toBe('steep');
    expect(top.x).toBeLessThan(6);
    const trapped = { x: 15, z: 0 };
    walk(cliff, trapped, [1, 0], 30, bounds);
    expect(trapped.x).toBeGreaterThan(25);
  });
});

describe('zona de Murray Buttes', () => {
  it('cabe en los datos y se parte de un punto transitable', () => {
    const half = ((info.points - 1) * info.spacing) / 2;
    const { minX, maxX, minZ, maxZ } = info.walkable;
    expect([maxX - minX, maxZ - minZ]).toEqual([480, 480]);
    for (const limit of [minX, maxX, minZ, maxZ]) expect(Math.abs(limit)).toBeLessThan(half);
    expect(info.start.x > minX && info.start.x < maxX && info.start.z > minZ && info.start.z < maxZ).toBe(true);
    expect((info.points - 1) % CHUNK_CELLS).toBe(0);
    // Dentro de la extensión de la ficha del USGS.
    expect(info.centre.latitude).toBeGreaterThan(-5.098652);
    expect(info.centre.latitude).toBeLessThan(-4.129605);
    expect(info.centre.longitude).toBeGreaterThan(137.124167);
    expect(info.centre.longitude).toBeLessThan(137.680559);
    expect(MAX_SLOPE).toBeCloseTo(0.7, 2);
  });

  it('tiene todos los textos y una dirección en cada idioma', () => {
    expect(LOCALES.map(surfaceUrl)).toEqual(['/fr/mars/surface/', '/en/mars/surface/', '/mars/surface/']);
    for (const locale of LOCALES) {
      for (const text of Object.values(surfaceTexts[locale])) expect(text.trim()).not.toBe('');
    }
  });
});
