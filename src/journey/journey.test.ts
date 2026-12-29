import { describe, expect, it } from 'vitest';
import galileo from '../assets/jupiter-descent/profile.json';
import interior from '../assets/jupiter-descent/interior.json';
import { bodies } from '../data';
import { loadPlanet } from '../descent/planets/load';
import { explore, type Falling } from '../descent/motion';
import { createProfile } from '../descent/profile';
import { LOCALES, translations } from '../i18n';
import { journeyTexts } from '../i18n/journey';
import { ACCELERATIONS, createJourney, factorAt, nextStop, type JourneyTable } from './journey';

const planet = await loadPlanet('jupiter');
const { layers } = bodies.jupiter;
const journey = createJourney(layers, interior);
const profile = createProfile(galileo);

describe('interior de Júpiter', () => {
  it('empieza donde Galileo dejó de transmitir, con valores casi iguales a los medidos', () => {
    expect(journey.start).toBeCloseTo(-profile.bottom, 1);
    const [measured, model] = [profile.at(profile.bottom), journey.at(journey.start)];
    expect(model.pressure / measured.pressure).toBeCloseTo(1, 2);
    expect(Math.abs((model.temperature ?? 0) / measured.temperature - 1)).toBeLessThan(0.01);
    expect(Math.abs((model.density ?? 0) / measured.density - 1)).toBeLessThan(0.01);
  });

  it('todo aumenta hacia el centro, sin saltos', () => {
    for (const key of ['depth', 'pressure', 'temperature', 'density'] as const) {
      const column = interior[key];
      expect(column).toHaveLength(interior.depth.length);
      // Los dos últimos puntos son la esfera uniforme del centro.
      for (let i = 1; i < column.length - 1; i++) {
        expect(column[i], `${key} ${i}`).toBeGreaterThanOrEqual(column[i - 1] ?? Infinity);
        if (key !== 'depth') expect((column[i] ?? 0) / (column[i - 1] ?? 1), `${key} ${i}`).toBeLessThan(1.35);
      }
    }
    expect(interior.depth.at(-1)).toBe(interior.radius);
    expect(Math.abs(interior.radius / (bodies.jupiter.properties.meanRadius.value ?? 0) - 1)).toBeLessThan(0.001);
  });

  it('las capas coinciden con las de la ficha: tamaño, temperatura y presión', () => {
    expect(journey.layers.map(({ id }) => id)).toEqual(layers.map(({ id }) => id));
    for (const { id, top, bottom, layer } of journey.layers) {
      // La ficha redondea los espesores a 100 km y mide desde 1 bar.
      const thickness = bottom - (id === 'molecularHydrogen' ? 0 : top);
      expect(Math.abs(thickness - (layer.properties.thickness?.value ?? 0)), id).toBeLessThan(101);
      const end = journey.at(bottom);
      expect(Math.abs((end.temperature ?? 0) / (layer.interior?.temperature.bottom.value ?? 0) - 1), id).toBeLessThan(0.03);
      expect(Math.abs(end.pressure / ((layer.interior?.pressure.bottom.value ?? 0) * 1e4) - 1), id).toBeLessThan(0.04);
    }
  });

  it('el paso de una capa a otra es continuo: mitad y mitad en el límite', () => {
    for (const [i, { top, edge }] of journey.layers.entries()) {
      if (i === 0) continue;
      expect(edge).toBeGreaterThan(0);
      const [above, below, far] = [journey.at(top - 0.01), journey.at(top + 0.01), journey.at(top + edge)];
      expect([above.layer, above.neighbour, below.layer, below.neighbour]).toEqual([i - 1, i, i, i - 1]);
      expect(above.share).toBeCloseTo(0.5, 2);
      expect(below.share).toBeCloseTo(0.5, 2);
      expect(far.layer === i && far.share < 0.5).toBe(true);
    }
    expect(journey.at(journey.radius)).toMatchObject({ toCentre: 1, layer: 4, neighbour: null });
  });

  it('cada capa tiene certeza, aspecto y su frase en los tres idiomas', () => {
    for (const { id } of layers) {
      expect(planet.deep?.about[id], id).toBeDefined();
      for (const locale of LOCALES) {
        expect(planet.texts[locale].deep?.debate[id]?.length, `${locale} ${id}`).toBeGreaterThan(20);
        expect(translations[locale].layers[id]).toBeTruthy();
      }
    }
    for (const locale of LOCALES) {
      const { deep, about, sources } = planet.texts[locale];
      expect(deep?.centre).toHaveLength(planet.texts.es.deep?.centre.length ?? 0);
      expect(about).toHaveLength(planet.texts.es.about.length);
      expect(sources).toHaveLength(planet.sources.length);
      expect(Object.keys(journeyTexts[locale])).toEqual(Object.keys(journeyTexts.es));
    }
  });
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

  it('el factor no pasa del elegido ni baja de 1', () => {
    for (const chosen of ACCELERATIONS) {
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

it('sirve para un astro rocoso, y lo que no se sabe queda en null', () => {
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
