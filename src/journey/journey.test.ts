import { describe, expect, it } from 'vitest';
import galileo from '../assets/jupiter-descent/profile.json';
import interior from '../assets/jupiter-descent/interior.json';
import { bodies } from '../data';
import { loadDestination, PLANET_IDS, CENTRE_IDS } from '../descent/planets/load';
import { hasAir } from '../descent/planets/planet';
import { explore, type Falling } from '../descent/motion';
import { createProfile } from '../descent/profile';
import { LOCALES, translations } from '../i18n';
import { centreUrl, journeyTexts } from '../i18n/journey';
import { accelerationsFor, createJourney, factorAt, nextStop, type JourneyTable } from './journey';

const all = await Promise.all([...PLANET_IDS, ...CENTRE_IDS].map(async (id) => ({ id, planet: await loadDestination(id) })));
const journey = createJourney(bodies.jupiter.layers, interior);
const profile = createProfile(galileo);

describe.each(all)('interior: $id', ({ id, planet }) => {
  const { layers } = bodies[id];
  const { table, about } = planet.deep;
  const own = createJourney(layers, table);

  it('empieza donde acaba el perfil de la atmósfera, o en la superficie', () => {
    if (!hasAir(planet)) return expect(own.start).toBe(0);
    const air = createProfile(planet.profile);
    expect(own.start).toBeCloseTo(-air.bottom, 1);
    const [above, model] = [air.at(air.bottom), own.at(own.start)];
    // Solo en Júpiter está medido: en los demás es un cálculo propio, y se parece menos al modelo.
    const margin = id === 'jupiter' ? 0.01 : 0.09;
    expect(Math.abs(model.pressure / above.pressure - 1)).toBeLessThan(0.01);
    expect(Math.abs((model.temperature ?? 0) / above.temperature - 1)).toBeLessThan(0.01);
    expect(Math.abs((own.at(own.start + 30).density ?? 0) / (own.at(own.start).density ?? 1) - 1)).toBeLessThan(0.5);
    expect(Math.abs((model.density ?? 0) / above.density - 1)).toBeLessThan(margin);
  });

  it('todo aumenta hacia el centro, y la densidad solo salta en los límites', () => {
    for (const key of ['depth', 'pressure', 'temperature', 'density'] as const) {
      const column = table[key];
      expect(column).toHaveLength(table.depth.length);
      const known = column.flatMap((value, i) => (value === null ? [] : [{ value, depth: table.depth[i] ?? 0 }]));
      for (const [i, { value, depth }] of known.entries()) {
        const before = known[i - 1];
        if (!before) continue;
        // En el manto superior de la Tierra, la densidad del PREM baja un poco en un tramo.
        expect(value, `${key} ${i}`).toBeGreaterThanOrEqual(before.value * (id === 'earth' && key === 'density' ? 0.995 : 1));
        const jumps = key === 'density' && own.layers.some(({ top }) => top >= before.depth - 1 && top <= depth + 1);
        // En la fotosfera del Sol la densidad se dobla cada pocos cientos de kilómetros, el paso de su tabla.
        const smoothFrom = id === 'sun' ? 4000 : 200;
        if (key === 'density' && !jumps && depth > own.start + smoothFrom) expect(value / before.value, `${key} ${i}`).toBeLessThan(1.35);
      }
    }
    expect(table.depth.at(-1)).toBe(table.radius);
    expect(Math.abs(table.radius / (bodies[id].properties.meanRadius.value ?? 0) - 1)).toBeLessThan(0.002);
  });

  it('las capas coinciden con las de la ficha: tamaño y presión', () => {
    expect(own.layers.map((layer) => layer.id)).toEqual(layers.map((layer) => layer.id));
    for (const [i, { id: layerId, top, bottom, layer }] of own.layers.entries()) {
      // La ficha redondea los espesores a 100 km y mide desde 1 bar.
      const thickness = bottom - (i === 0 ? 0 : top);
      expect(Math.abs(thickness - (layer.properties.thickness?.value ?? 0)), layerId).toBeLessThan(id === 'sun' ? 1000 : 120); // Espesores solares redondeados a miles de km.
      const pressure = layer.interior?.pressure.bottom;
      const known = pressure?.value ?? null;
      // En Saturno, los dos estudios no coinciden en la presión: el texto lo cuenta.
      if (known === null || id === 'saturn') continue;
      const bar = known * (pressure?.unit === 'Pa' ? 1e-5 : pressure?.unit === 'MPa' ? 10 : 1e4);
      expect(Math.abs(own.at(bottom).pressure / bar - 1), layerId).toBeLessThan(layerId === 'crust' ? 0.2 : 0.04);
      const { temperature } = own.at(bottom);
      if (temperature !== null) expect(Math.abs(temperature / (layer.interior?.temperature.bottom.value ?? 0) - 1), layerId).toBeLessThan(0.03);
    }
  });

  it('un paso gradual es continuo, y uno nítido no se mezcla', () => {
    for (const [i, { top, edge, layer }] of own.layers.entries()) {
      if (i === 0) continue;
      const [above, below] = [own.at(top - 0.01), own.at(top + 0.01)];
      expect([above.layer, below.layer]).toEqual([i - 1, i]);
      expect(edge > 0).toBe(layer.interior?.outerEdge.kind === 'gradual');
      expect([above.neighbour, below.neighbour]).toEqual(edge > 0 ? [i, i - 1] : [null, null]);
      if (edge > 0) expect(above.share).toBeCloseTo(0.5, 2);
    }
    expect(own.at(own.radius)).toMatchObject({ toCentre: 1, layer: layers.length - 1, neighbour: null });
  });

  it('cada capa tiene certeza, aspecto y su frase en los tres idiomas', () => {
    for (const locale of LOCALES) {
      const { deep, about: paragraphs, sources, title } = planet.texts[locale];
      for (const { id: layerId } of layers) {
        expect(about[layerId], layerId).toBeDefined();
        expect(deep.debate[layerId]?.length, `${locale} ${layerId}`).toBeGreaterThan(20);
        expect(translations[locale].layers[layerId]).toBeTruthy();
      }
      expect(title).toMatch(/cent(ro|re)/);
      expect(deep.centre).toHaveLength(planet.texts.es.deep.centre.length);
      expect(paragraphs).toHaveLength(planet.texts.es.about.length);
      expect(sources).toHaveLength(planet.sources.length);
      expect(deep.measured !== undefined).toBe(hasAir(planet));
      expect(deep.coreDebate !== undefined).toBe(planet.deep.disputedCore !== undefined);
      expect(Object.keys(journeyTexts[locale])).toEqual(Object.keys(journeyTexts.es));
    }
    for (const url of [planet.deep.source.url, planet.deep.comparison.url]) expect(url).toMatch(/^https:\/\//);
  });
});

it('cifras conocidas: el centro de la Tierra y el margen de Saturno', () => {
  const [earth, saturn] = ['earth', 'saturn'].map((id) => all.find((one) => one.id === id)?.planet.deep.table);
  expect((earth?.pressure.at(-1) ?? 0) / 1e4).toBeCloseTo(363.85, 1);
  const centre = saturn?.pressure.at(-1) ?? 0;
  expect(centre).toBeGreaterThan(1.5e7);
  expect(centre).toBeLessThan(2.5e7);
  // A 10 km, el peso de esa roca: unos 0,27 GPa.
  const crust = createJourney(bodies.earth.layers, earth ?? interior).at(10).pressure / 1e4;
  expect(crust).toBeGreaterThan(0.2);
  expect(crust).toBeLessThan(0.3);
  expect(centreUrl('es', 'earth')).toBe('/earth/centre/');
  expect(centreUrl('fr', 'earth')).toBe('/fr/earth/centre/');
});

describe('aceleración y saltos', () => {
  const limits = { top: profile.top, bottom: -journey.radius };
  /** Segundos hasta el centro, o hasta volver a las medidas. */
  const travel = (body: Falling, direction: number, chosen: number, done: () => boolean, fps = 30): number => {
    let seconds = 0;
    while (!done() && seconds < 400) {
      const below = -body.altitude / 1000;
      explore(body, direction, 1300 * factorAt(chosen, 1300, below - journey.start, journey.radius - below), 1 / fps, limits);
      seconds += 1 / fps;
    }
    return seconds;
  };

  it('llega al centro y vuelve en un par de minutos, y frena antes de las nubes', () => {
    const body: Falling = { altitude: profile.bottom * 1000, speed: 0 };
    const down = travel(body, -1, 1000, () => body.altitude <= limits.bottom * 1000 + 1);
    expect(down).toBeGreaterThan(40);
    expect(down).toBeLessThan(120);
    expect(travel(body, 1, 1000, () => body.altitude >= profile.bottom * 1000)).toBeLessThan(120);
    expect(body.speed).toBeLessThan(2500);
  });

  it('en un astro pequeño hay menos aceleración, y ninguno se cruza en un instante', () => {
    expect(accelerationsFor(69894)).toEqual([1, 10, 100, 1000]);
    expect(accelerationsFor(24614)).toContain(1000);
    expect(accelerationsFor(6371)).toEqual([1, 10, 100]);
  });

  it('el factor no pasa del elegido ni baja de 1', () => {
    for (const chosen of accelerationsFor(journey.radius)) {
      for (const beyond of [-5, 0, 1, 100, 30000, journey.radius - 133]) {
        const factor = factorAt(chosen, 1300, beyond, journey.radius - 133 - beyond);
        expect(factor).toBeGreaterThanOrEqual(1);
        expect(factor).toBeLessThanOrEqual(chosen);
      }
    }
    expect(factorAt(1000, 1300, 20000, 20000)).toBe(1000);
  });

  it('salta a la parada siguiente y a la anterior, y no a la misma', () => {
    const stops = [100, 0, -50, -900];
    expect(nextStop(stops, 20, 1)).toBe(0);
    expect(nextStop(stops, -0.02, 1)).toBe(-50);
    expect(nextStop(stops, -50.02, -1)).toBe(0);
    expect(nextStop(stops, -900, 1)).toBeNull();
    expect(nextStop(stops, 100, -1)).toBeNull();
  });
});

it('lo que no se sabe queda en null, y sin límites en la tabla se usan los espesores', () => {
  // Tabla de prueba, sin valor científico: solo comprueba el cálculo.
  const table: JourneyTable = {
    checked: '2026-12-29', radius: 6371, depth: [0, 50, 2900, 5150, 6371],
    pressure: [1, 12000, 1.36e6, 3.29e6, 3.64e6], temperature: [288, null, 2600, null, 5700], density: [2800, 3300, 5500, null, 13000],
  };
  const earth = createJourney(bodies.earth.layers, table);
  expect(earth.layers.map(({ id }) => id)).toEqual(['crust', 'mantle', 'outerCore', 'innerCore']);
  expect(earth.layers.every(({ edge }) => edge === 0)).toBe(true);
  expect(earth.at(1000)).toMatchObject({ layer: 1, neighbour: null, temperature: null });
  expect(earth.at(1000).density).toBeGreaterThan(3300);
  expect(earth.at(6371).temperature).toBe(5700);
  expect(earth.at(4000).density).toBeNull();
});

it('interpola entre límites y deja sin presión el centro lunar sin datos', async () => {
  const [mars, moon, pluto] = await Promise.all((['mars', 'moon', 'pluto'] as const).map(async id => {
    const { deep } = await loadDestination(id);
    return createJourney(deep.layers, deep.table);
  }));
  expect(mars!.at(49).pressure).toBeCloseTo(0.00636 + (185000 - 0.00636) * 49 / 1599);
  expect(moon!.at(1408.5).pressure).toBe(45000);
  expect(moon!.at(moon!.radius).pressure).toBeNaN();
  expect(pluto!.at(300).pressure).toBe(1900);
  expect(accelerationsFor(6.2)).toEqual([1]);
});

it('recorre el modelo solar desde la fotosfera hasta el núcleo en unidades SI y bar', async () => {
  const { deep } = await loadDestination('sun');
  const solar = createJourney(deep.layers, deep.table);
  expect(centreUrl('es', 'sun')).toBe('/sun/centre/');
  expect(solar.at(0).temperature).toBeCloseTo(5770.6, 1);
  expect(solar.at(0).pressure).toBeCloseTo(0.065133, 5);
  expect(solar.at(0).density).toBeCloseTo(0.0001706, 7);
  expect(solar.layers.map(layer => layer.id)).toEqual(['convectionZone', 'radiativeZone', 'fusionCore']);
  expect(solar.at(695700).temperature).toBe(15575430);
  expect(solar.at(695700).density).toBeCloseTo(149858);
  expect(solar.at(695700).pressure).toBeCloseTo(2.295091e11, -5);
  expect(accelerationsFor(solar.radius)).toContain(10000);
});
