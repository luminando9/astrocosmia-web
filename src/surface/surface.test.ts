import { ShaderLib, Texture, Vector3, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { createAtmosphere } from './atmosphere';
import { buildDistance } from './distance';
import { createGroundMaterial, toneColour } from './ground-material';
import { CEILING, fly, FLY_SPEED, JUMP_SPEED, move, startMotion } from './motion';
import { place as mars } from './places/mars';
import { place as moon } from './places/moon';
import { GROUND_KINDS, type GroundKind } from './places/place';
import { STONE_MODELS } from './stone-shape';
import { createStones, SOLID_SIZE } from './stones';
import { buildChunk, CHUNK_CELLS, chunkIndex, createTerrain, LEVEL_STEPS, levelFor } from './terrain';
import { heading, walk, type Bounds } from './walk';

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
  const create = (place = mars) => {
    const atmosphere = createAtmosphere(new Vector3(0, 1, 0), 0.5, place.sky);
    const ground = createGroundMaterial(new Texture(), 1024, atmosphere, place);
    const { uniforms, vertexShader, fragmentShader } = ShaderLib.lambert;
    const shader = { uniforms: { ...uniforms }, vertexShader, fragmentShader } as WebGLProgramParametersWithUniforms;
    ground.material.onBeforeCompile(shader, null as unknown as WebGLRenderer);
    return { ground, shader };
  };
  const textures = () =>
    Object.fromEntries(GROUND_KINDS.map((kind) => [kind, new Texture()])) as Record<GroundKind, Texture>;

  it.each([['Marte', mars], ['la Luna', moon]])('en %s se añade al material de Three.js y declara todo lo que usa', (_, place) => {
    const { shader } = create(place);
    expect(shader.vertexShader).toContain('vGround = position;');
    expect(shader.fragmentShader).toContain('photoColour(photoTone)');
    expect(shader.fragmentShader).toContain('normalize(normal + tilt');
    expect(shader.fragmentShader).not.toContain('undefined');
    expect(shader.fragmentShader).not.toContain('NaN');
    // Sin atmósfera no hay bruma.
    expect(shader.fragmentShader.includes('skyColour')).toBe(place.sky !== null);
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

  it('da a la foto los tonos de cada lugar', () => {
    expect(toneColour(mars.ground, 0.65).getHexString()).toBe('8b6252');
    expect(toneColour(mars.ground, 0).getHexString()).toBe('2c231f');
    expect(toneColour(moon.ground, 1).getHexString()).toBe('cdcac4');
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

describe('piedras', () => {
  const tones = { values: new Uint8Array(32 ** 2).fill(160), points: 32, spacing: 4 };
  const flat = create(() => 5);
  const clear = [{ x: 0, z: 0 }];
  const { classes } = mars.stones;
  const stones = createStones(flat, tones, mars.stones, clear);
  const all = classes.map((_, kind) => stones.around(kind, 0, 0, 40));

  it('están siempre en el mismo sitio y dentro de sus límites', () => {
    expect(createStones(flat, tones, mars.stones, clear).around(1, 0, 0, 40)).toEqual(all[1]);
    all.forEach((found, kind) => {
      const { smallest = 0, largest = 0 } = classes[kind] ?? {};
      expect(found.length).toBeGreaterThan(5);
      for (const { size, model, x, z } of found) {
        expect(size).toBeGreaterThanOrEqual(smallest);
        expect(size).toBeLessThanOrEqual(largest);
        expect(model).toBeLessThan(STONE_MODELS);
        expect(Math.hypot(x, z)).toBeLessThan(40);
      }
    });
  });

  it('hay más pequeñas que grandes, más en la roca que en la arena y ninguna en las paredes', () => {
    const sizes = (all[2] ?? []).map(({ size }) => size);
    expect(sizes.filter((size) => size < 0.9).length).toBeGreaterThan(sizes.length / 2);
    const sand = createStones(flat, { ...tones, values: new Uint8Array(32 ** 2).fill(40) }, mars.stones, clear);
    expect(sand.around(1, 0, 0, 40).length).toBeLessThan((all[1]?.length ?? 0) / 2);
    const wall = createStones(create((x) => 32 + Math.max(-30, Math.min(30, x * 1.5))), tones, mars.stones, clear);
    expect(wall.around(1, 0, 0, 10)).toEqual([]);
  });

  it('dejan libre el punto de partida', () => {
    for (const { x, z, size } of all.flat()) if (size >= SOLID_SIZE) expect(Math.hypot(x, z)).toBeGreaterThanOrEqual(4);
    expect(stones.touching(0, 0)).toBeNull();
  });

  it('las grandes cierran el paso de frente, y de lado se rodean', () => {
    const rock = { x: 5, z: 0 };
    const blocker = (x: number, z: number) => (Math.hypot(x - rock.x, z - rock.z) < 1 ? rock : null);
    const front = { x: 0, z: 0 };
    expect(walk(flat, front, [1, 0], 10, bounds, blocker)).toBe('stone');
    expect(front.x).toBeLessThanOrEqual(4.01);
    const side = { x: 0, z: 0.5 };
    walk(flat, side, [1, 0], 14, bounds, blocker);
    expect(side.x).toBeGreaterThan(6);
    // Quien ya está dentro puede salir.
    const inside = { x: 4.5, z: 0 };
    walk(flat, inside, [-1, 0], 2, bounds, blocker);
    expect(inside.x).toBeLessThan(3);
  });
});

describe('relieve lejano', () => {
  const layer = { spacing: 16, west: -64, north: -64, width: 9, height: 9 };
  const build = (values: Uint16Array) => buildDistance({ base: 0, step: 1, layers: [layer] }, values, 64, mars.radius)[0];

  it('rodea el terreno cercano sin taparlo y no dibuja donde faltan datos', () => {
    const values = new Uint16Array(81).fill(10);
    const built = build(values);
    expect(built?.positions[1]).toBeCloseTo(10, 2);
    // 64 celdas menos las 4 que quedan bien dentro del terreno cercano.
    expect(built?.index.length).toBe((64 - 4) * 6);
    values[0] = 0;
    expect(build(values)?.index.length).toBe((64 - 5) * 6);
  });

  it('baja con la curvatura del astro y comprueba el tamaño de los datos', () => {
    const far = { spacing: 10000, west: -10000, north: -10000, width: 3, height: 3 };
    const [built] = buildDistance({ base: 0, step: 1, layers: [far] }, new Uint16Array(9).fill(100), 1024, mars.radius);
    expect(100 - (built?.positions[3 * 3 + 1] ?? 0)).toBeCloseTo(1e8 / (2 * 3396190), 1);
    expect(() => build(new Uint16Array(3))).toThrow();
  });
});

describe('gravedad', () => {
  const flat = create(() => 5);
  const jump = (gravity: number) => {
    const motion = startMotion(flat, { x: 0, z: 0 });
    let [top, seconds] = [0, 0];
    move(motion, [0, 0], true, 1 / 60, { terrain: flat, gravity, bounds });
    while (motion.y > 5 && seconds < 20) {
      top = Math.max(top, motion.y - 5);
      move(motion, [0, 0], false, 1 / 60, { terrain: flat, gravity, bounds });
      seconds += 1 / 60;
    }
    return { top, seconds };
  };

  it('decide la altura y la duración del salto', () => {
    for (const { gravity } of [mars, moon]) {
      const { top, seconds } = jump(gravity);
      expect(top).toBeCloseTo(JUMP_SPEED ** 2 / (2 * gravity), 1);
      expect(seconds).toBeCloseTo((2 * JUMP_SPEED) / gravity, 1);
    }
    expect(jump(moon.gravity).top).toBeGreaterThan(2 * jump(mars.gravity).top);
  });

  it('con menos gravedad cuesta más arrancar y frenar, y en el aire no se cambia de rumbo', () => {
    const run = (gravity: number) => {
      const motion = startMotion(flat, { x: 0, z: 0 });
      move(motion, [6, 0], false, 0.5, { terrain: flat, gravity, bounds });
      return motion;
    };
    expect(run(moon.gravity).speedX).toBeLessThan(run(mars.gravity).speedX);
    const flying = { ...run(moon.gravity), y: 8 };
    const { speedX } = flying;
    move(flying, [0, 6], false, 0.3, { terrain: flat, gravity: moon.gravity, bounds });
    expect(flying.speedX).toBeCloseTo(speedX, 6);
    expect(flying.speedZ).toBe(0);
  });

  it('sigue el suelo cuesta arriba y no lo atraviesa', () => {
    const motion = startMotion(hills, { x: 0, z: 0 });
    for (let i = 0; i < 300; i++) {
      move(motion, [6, 0], false, 1 / 30, { terrain: hills, gravity: moon.gravity, bounds });
      expect(motion.y).toBeGreaterThanOrEqual(hills.heightAt(motion.x, motion.z) - 1e-9);
    }
    expect(motion.x).toBeGreaterThan(30);
  });
});

describe('vuelo lento', () => {
  const around = { terrain: hills, gravity: 0.0058, bounds };
  const run = (motion: ReturnType<typeof startMotion>, wanted: readonly [number, number], rise: number, seconds: number, extra = {}) => {
    let met = null;
    for (let i = 0; i < seconds * 30; i++) met = fly(motion, wanted, rise, FLY_SPEED, 1 / 30, { ...around, ...extra }) ?? met;
    return met;
  };

  it('sube, se frena al soltar y cae con la gravedad del astro', () => {
    const motion = startMotion(hills, { x: 0, z: 0 });
    run(motion, [0, 0], 1, 10);
    const ground = hills.heightAt(0, 0);
    expect(motion.y - ground).toBeGreaterThan(20);
    run(motion, [0, 0], 0, 2);
    const [high, speed] = [motion.y, motion.speedY];
    run(motion, [0, 0], 0, 10);
    // v = g·t y caída = v0·t + g·t²/2.
    expect(speed - motion.speedY).toBeCloseTo(0.0058 * 10, 4);
    expect(high - motion.y).toBeCloseTo(-speed * 10 + (0.0058 * 100) / 2, 2);
  });

  it('cambia de rumbo en el aire, no atraviesa el suelo y no sale de la zona ni del techo', () => {
    const motion = startMotion(hills, { x: 0, z: 0 });
    run(motion, [0, 0], 1, 4);
    run(motion, [FLY_SPEED, 0], 0, 3);
    expect(motion.speedX).toBeCloseTo(FLY_SPEED, 5);
    run(motion, [-FLY_SPEED, 0], 0, 3);
    expect(motion.speedX).toBeCloseTo(-FLY_SPEED, 5);
    run(motion, [-FLY_SPEED, 0], -1, 15);
    expect(motion.y).toBeCloseTo(hills.heightAt(motion.x, motion.z), 1);
    expect(run(motion, [-FLY_SPEED, 0], 0, 30)).toBe('edge');
    expect(motion.x).toBe(bounds.minX);
    expect(run(motion, [0, 0], 1, 90)).toBe('ceiling');
    expect(motion.y - hills.heightAt(motion.x, motion.z)).toBeCloseTo(CEILING, 5);
  });

  it('una piedra cierra el paso a ras de suelo, pero se pasa por encima', () => {
    const blocker = (x: number, z: number) => (Math.hypot(x - 10, z) < 2 ? { x: 10, z: 0, visible: 3 } : null);
    const low = startMotion(hills, { x: 0, z: 0 });
    expect(run(low, [FLY_SPEED, 0], 0, 10, { blocker })).toBe('stone');
    expect(low.x).toBeLessThan(8.1);
    const high = startMotion(hills, { x: 0, z: 0 });
    run(high, [0, 0], 1, 6);
    expect(run(high, [FLY_SPEED, 0], 0, 10, { blocker })).toBeNull();
    expect(high.x).toBeGreaterThan(12);
  });
});
