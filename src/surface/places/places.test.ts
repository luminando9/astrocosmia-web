import { Matrix3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bodies } from '../../data';
import { LOCALES } from '../../i18n';
import { surfaceTexts, surfaceUrl } from '../../i18n/surface';
import { photoPatch } from '../panorama';
import { createShape, STONE_LEVELS } from '../stones-view';
import { STONE_MODELS } from '../stone-shape';
import { createStones, type Stone } from '../stones';
import { CHUNK_CELLS, createTerrain, LEVEL_STEPS } from '../terrain';
import { MAX_SLOPE } from '../walk';
import { exists, folderSize, read } from './files.mjs';
import { isPlace, loadPlace, PLACE_IDS } from './load';
import { GROUND_KINDS, type Place } from './place';
import { apparentSize, skyPosition } from './sky-position';

const scripts = import.meta.glob<string>('../../../scripts/prepare-*-ground.mjs', { query: '?raw', import: 'default', eager: true });

const terrainOf = ({ terrain }: Place) => createTerrain(terrain, new Uint16Array(read(terrain.heights)));
const stonesOf = (place: Place, terrain = terrainOf(place)) => {
  const values = new Uint8Array(read(place.stones.map));
  const points = Math.sqrt(values.length);
  return createStones(terrain, { values, points, spacing: terrain.size / points }, place.stones, [place.terrain.start, ...place.stops]);
};
const places = await Promise.all(PLACE_IDS.map(async (id) => ({ id, place: await loadPlace(id) })));

describe.each(places)('lugar: $id', ({ id, place }) => {
  it('usa la gravedad y el radio de la ficha del astro', () => {
    const { surfaceGravity, meanRadius } = bodies[id].properties;
    expect(place.gravity).toBe(surfaceGravity.value);
    expect(place.radius / 1000 / (meanRadius.value ?? 0)).toBeCloseTo(1, 2);
  });

  it('tiene todos sus archivos, que pesan menos de 10 MB', () => {
    const urls = [
      place.terrain.heights, place.distance.heights, place.photo.whole, place.photo.closer.url, place.stones.map,
      ...GROUND_KINDS.flatMap((kind) => [place.ground.kinds[kind].texture, place.ground.kinds[kind].relief]),
      ...place.bodies.map(({ texture }) => texture),
      ...place.stops.flatMap(({ images }) => [...images.low, ...images.high]),
    ];
    for (const url of urls) expect(exists(url), url).toBe(true);
    expect(folderSize(place.terrain.heights)).toBeLessThan(10e6);
  });

  it('el recorrido cabe en el terreno, parte de un sitio llano y lo cubre la foto detallada', () => {
    const terrain = terrainOf(place);
    const { walkable, start, points } = place.terrain;
    const { minX, minZ, size } = place.photo.closer;
    expect((points - 1) % CHUNK_CELLS).toBe(0);
    for (const limit of Object.values(walkable)) expect(Math.abs(limit)).toBeLessThan(terrain.size / 2 - 50);
    for (const margin of [walkable.minX - minX, walkable.minZ - minZ, minX + size - walkable.maxX, minZ + size - walkable.maxZ]) {
      expect(margin).toBeGreaterThan(100);
    }
    expect(start.x > walkable.minX && start.x < walkable.maxX && start.z > walkable.minZ && start.z < walkable.maxZ).toBe(true);
    expect(Math.hypot(...terrain.gradientAt(start.x, start.z))).toBeLessThan(MAX_SLOPE / 2);
  });

  it('el relieve lejano rodea al cercano, encaja con él y tiene el tamaño de sus datos', () => {
    const { layers, base, step } = place.distance;
    const values = new Uint16Array(read(place.distance.heights));
    expect(values.length).toBe(layers.reduce((sum, { width, height }) => sum + width * height, 0));
    const terrain = terrainOf(place);
    const [first] = layers;
    if (!first) throw new Error('Falta la capa cercana');
    layers.forEach(({ spacing, west }, i) => {
      expect(west).toBeLessThan(-terrain.size / 2);
      expect(spacing).toBeGreaterThan(layers[i - 1]?.spacing ?? 0);
    });
    // Las dos versiones del relieve dan casi la misma altura en el centro.
    const at = (-first.north / first.spacing) * first.width - first.west / first.spacing;
    expect(Math.abs(base + (values[at] ?? 0) * step - terrain.heightAt(0, 0))).toBeLessThan(2);
  });

  it('la luz, el cielo y el suelo tienen valores posibles', () => {
    const { light, sky, ground, bodies: seen } = place;
    expect(light.height).toBeGreaterThan(0);
    expect(light.sunSize).toBeGreaterThan(0);
    for (const { size, height } of seen) {
      expect(size).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(-90);
    }
    // Sin atmósfera, sombras nítidas y casi negras.
    if (!sky) {
      expect(light.shadow.blur).toBeLessThan(1);
      expect(light.shadow.darkness).toBeGreaterThan(0.9);
      expect(light.fill.strength).toBeLessThan(0.3);
    }
    const levels = ground.tones.map(({ at }) => at);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
    expect([levels[0], levels[3]]).toEqual([0, 1]);
  });

  it('tiene todos los textos, una fuente por cada enlace y sus condiciones', () => {
    expect(place.terms.length).toBeGreaterThan(0);
    expect(place.terrain.checked).toMatch(/^\d{4}-\d\d-\d\d$/);
    for (const url of [...place.sources, ...place.terms.map((term) => term.url)]) expect(url).toMatch(/^https:\/\//);
    for (const locale of LOCALES) {
      const { about, sources, stops, ...texts } = place.texts[locale];
      expect(sources.length).toBe(place.sources.length);
      expect(about.length).toBe(place.texts.es.about.length);
      expect(stops.length).toBe(place.stops.length);
      for (const stop of stops) {
        // Fecha, día, cámara y crédito.
        expect(stop.facts.length).toBeGreaterThanOrEqual(4);
        for (const text of [stop.name, stop.notice, stop.about, ...stop.facts.flat()]) expect(text.trim()).not.toBe('');
      }
      for (const text of [...about, ...sources, ...Object.values(texts)]) expect(text.trim()).not.toBe('');
      expect(surfaceTexts[locale].fidelity[place.fidelity].name).not.toBe('');
      expect(surfaceUrl(locale, id)).toMatch(new RegExp(`/${id}/surface/$`));
    }
  });

  it('ninguna piedra flota: no se ve ninguna de sus caras de abajo', () => {
    const terrain = terrainOf(place);
    const stones = stonesOf(place, terrain);
    // Las mallas que se dibujan, no los puntos con los que se apoyan.
    const shapes = STONE_LEVELS.map(({ detail }) => Array.from({ length: STONE_MODELS }, (_, model) => createShape(model, detail)));
    const { walkable, start } = place.terrain;
    const spots = [start, { x: walkable.minX, z: walkable.minZ }, { x: walkable.maxX, z: walkable.minZ }, { x: walkable.minX, z: walkable.maxZ }, { x: walkable.maxX, z: walkable.maxZ }];
    let [checked, buried, showing, floating] = [0, 0, 0, 0];
    const [point, normal, turn] = [new Vector3(), new Vector3(), new Matrix3()];
    const check = (stone: Stone, level: number, step: number, y: number): void => {
      const shape = shapes[level]?.[stone.model];
      if (!shape) throw new Error('Falta un modelo');
      const { size, flatness, axes: [a, b, c] } = stone;
      turn.set(a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]);
      const [position, normals] = [shape.getAttribute('position'), shape.getAttribute('normal')];
      const [slopeX, slopeZ] = terrain.gradientAt(stone.x, stone.z);
      const up = new Vector3(-slopeX, 1, -slopeZ).normalize();
      let lowest = Infinity;
      for (let i = 0; i < position.count; i++) {
        const isBase = position.getY(i) < 0;
        point.fromBufferAttribute(position, i).multiply({ x: size, y: size * flatness, z: size }).applyMatrix3(turn);
        normal.fromBufferAttribute(normals, i).divide({ x: size, y: size * flatness, z: size } as Vector3).normalize().applyMatrix3(turn);
        const above = y + point.y - terrain.heightAt(stone.x + point.x, stone.z + point.z, step);
        lowest = Math.min(lowest, above);
        // Lo que mira hacia abajo en la base está bajo el suelo, con un margen del 2 % del ancho.
        if (isBase && normal.dot(up) < -0.25 && !(above < 0.02 * size)) showing++;
      }
      // Está enterrada, pero no entera.
      if (!(lowest < -0.05 * size * flatness)) floating++;
      buried += stone.visible > 0.3 * size * flatness ? 0 : 1;
      checked++;
    };
    for (const { x, z } of spots) {
      place.stones.classes.forEach((_, kind) => {
        for (const stone of stones.around(kind, x, z, [6, 15, 70][kind] ?? 20).slice(0, 60)) {
          for (const level of STONE_LEVELS.keys()) check(stone, level, 1, stone.y);
          // Lejos, donde el terreno se dibuja con menos puntos.
          if (kind === 2) for (const step of LEVEL_STEPS) check(stone, 2, step, stone.y - stone.farDrop);
        }
      });
    }
    expect(checked).toBeGreaterThan(300);
    expect([showing, floating, buried]).toEqual([0, 0, 0]);
  });
});

describe('paradas', () => {
  it('se puede llegar a cada una caminando y no la tapa una piedra', () => {
    for (const { place } of places) {
      const stones = stonesOf(place);
      const { walkable } = place.terrain;
      for (const { x, z } of place.stops) {
        expect(x > walkable.minX && x < walkable.maxX && z > walkable.minZ && z < walkable.maxZ).toBe(true);
        expect(stones.touching(x, z)).toBeNull();
      }
    }
  });

  it('la de Marte está en las coordenadas que da la NASA para el final del sol 1448', async () => {
    const mars = await loadPlace('mars');
    const { terrain: { start }, radius, stops } = mars;
    // El punto de partida es el del sol 1446 en el mismo recorrido: 137,3529998° E, 4,69305435° S.
    const metres = (radius * Math.PI) / 180;
    expect(stops[0]?.x).toBeCloseTo(start.x + (137.3531285 - 137.3529998) * metres, 0);
    expect(stops[0]?.z).toBeCloseTo(start.z + (4.69417326 - 4.69305435) * metres, 0);
  });

  it('cada parte de la foto queda hacia su punto cardinal', () => {
    const frame = { left: 0, width: 360, top: 30, bottom: -60 };
    const at = (from: number, u: number): [number, number] => {
      const { positions, uvs } = photoPatch(frame, from, from + 0.5);
      const i = uvs.findIndex((value, k) => k % 2 === 0 && Math.abs(value - u) < 1e-6 && Math.abs((uvs[k + 1] ?? 0) - 2 / 3) < 1e-6) / 2;
      return [positions[i * 3] ?? NaN, positions[i * 3 + 2] ?? NaN];
    };
    const [north, east, south] = [at(0, 0), at(0, 0.5), at(0.5, 0)];
    expect([north[0], north[1]]).toEqual([expect.closeTo(0, 5), expect.closeTo(-1, 5)]);
    expect([east[0], east[1]]).toEqual([expect.closeTo(1, 5), expect.closeTo(0, 5)]);
    expect([south[0], south[1]]).toEqual([expect.closeTo(0, 5), expect.closeTo(1, 5)]);
  });
});

describe('lugares', () => {
  it('tienen página los astros con superficie preparada y el Sol no', () => {
    expect(PLACE_IDS).toEqual([
      'mercury', 'venus', 'earth', 'moon', 'mars', 'phobos', 'deimos', 'io', 'europa', 'ganymede', 'callisto',
      'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus',
      'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'triton', 'pluto', 'charon',
    ]);
    expect(['mars', 'sun', 'jupiter'].map(isPlace)).toEqual([true, false, false]);
    expect(LOCALES.map((locale) => surfaceUrl(locale, 'moon'))).toEqual(['/fr/moon/surface/', '/en/moon/surface/', '/moon/surface/']);
  });

  it.each(places)('cada textura de $id tiene el tono con que se preparó', ({ id, place }) => {
    const own = [id, 'outer-moons', 'small-worlds'].map((name) => scripts[`../../../scripts/prepare-${name}-ground.mjs`]).filter(Boolean).join('');
    for (const kind of GROUND_KINDS) expect(own).toContain(`colour: [${place.ground.kinds[kind].colour.join(', ')}]`);
  });

  it('el suelo de cada astro es solo suyo', () => {
    const used = places.flatMap(({ place }) => GROUND_KINDS.flatMap((kind) => [place.ground.kinds[kind].texture, place.ground.kinds[kind].relief]));
    expect(new Set(used).size).toBe(used.length);
  });

  it('solo se llama medido a un relieve medido, y Venus, con el cielo cubierto, no enseña el Sol', async () => {
    expect(Object.fromEntries(places.map(({ id, place }) => [id, place.fidelity]))).toEqual({
      mercury: 'partial', venus: 'recreated', earth: 'measured', moon: 'measured', mars: 'measured',
      io: 'recreated', europa: 'partial', ganymede: 'partial', callisto: 'partial', enceladus: 'partial', titan: 'recreated',
      phobos: 'partial', deimos: 'partial', tethys: 'partial', dione: 'partial', rhea: 'partial', iapetus: 'partial',
      mimas: 'recreated', miranda: 'recreated', ariel: 'recreated', umbriel: 'recreated', titania: 'recreated', oberon: 'recreated',
      triton: 'recreated', pluto: 'recreated', charon: 'recreated',
    });
    const { sky, light } = await loadPlace('venus');
    expect(sky?.overcast).toBe(true);
    expect(light.shadow.darkness).toBeLessThan(0.3);
  });

  it('solo se vuela en Fobos y Deimos, y todos los idiomas explican cómo', () => {
    expect(places.filter(({ place }) => place.movement === 'fly').map(({ id }) => id)).toEqual(['phobos', 'deimos']);
    for (const locale of LOCALES) {
      const { fly, touch } = surfaceTexts[locale];
      for (const text of Object.values(fly).flat()) expect(text.trim()).not.toBe('');
      expect(fly.touch.length).toBe(touch.length);
    }
  });

  it('calcula dónde se ve un astro en el cielo', () => {
    const here = { latitude: 30, longitude: 10 };
    expect(skyPosition(here, here).height).toBeCloseTo(90, 5);
    expect(skyPosition(here, { latitude: 0, longitude: 10 })).toEqual({ azimuth: expect.closeTo(180, 5), height: expect.closeTo(60, 5) });
    expect(skyPosition({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 40 })).toEqual({ azimuth: expect.closeTo(90, 5), height: expect.closeTo(50, 5) });
    expect(apparentSize(1, 2)).toBeCloseTo(60, 5);
  });
});

describe('forma de las piedras', () => {
  it('no tiene caras planas: la luz cambia poco a poco y las aristas del modelo cercano son suaves', () => {
    for (let model = 0; model < STONE_MODELS; model++) {
      const shape = createShape(model, STONE_LEVELS[0].detail);
      const [position, normal, index] = [shape.getAttribute('position'), shape.getAttribute('normal'), shape.getIndex()];
      if (!index) throw new Error('Los triángulos no comparten puntos');
      const [a, b] = [new Vector3(), new Vector3()];
      let flat = 0;
      for (let i = 0; i < index.count; i += 3) {
        a.fromBufferAttribute(normal, index.getX(i));
        b.fromBufferAttribute(normal, index.getX(i + 1));
        expect(a.length()).toBeCloseTo(1, 3);
        // El fondo, siempre enterrado, sí es plano.
        if (position.getY(index.getX(i)) > 0 && a.angleTo(b) < 1e-3) flat++;
      }
      expect(flat).toBe(0);
    }
  });

  it('cada modelo es distinto y cada nivel tiene menos puntos', () => {
    const counts = STONE_LEVELS.map(({ detail }) => createShape(0, detail).getAttribute('position').count);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    const tops = Array.from({ length: STONE_MODELS }, (_, model) => createShape(model, 1).getAttribute('position').getY(0));
    expect(new Set(tops).size).toBe(STONE_MODELS);
  });
});
