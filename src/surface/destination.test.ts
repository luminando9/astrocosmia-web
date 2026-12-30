import { expect, it } from 'vitest';
import { destination, localPoint, recreate } from './destination';
import { locate } from './location';
import { loadPlace, PLACE_IDS } from './places/load';
import { createTerrain } from './terrain';
import { MAX_SLOPE } from './walk';

it('valida los enlaces y normaliza longitudes', () => {
  for (const query of ['lat=0', 'lat=0&lon=', 'lat=91&lon=2', 'lat=NaN&lon=90', 'lat=80&lon=361']) {
    expect(destination(new URLSearchParams(query))).toBeNull();
  }
  expect(destination(new URLSearchParams('lat=-90&lon=-5'))).toEqual({ latitude: -90, longitude: 355 });
});

it.each(PLACE_IDS)('%s mantiene las coordenadas del lugar original y distingue otros destinos', async (id) => {
  const place = await loadPlace(id);
  const start = place.terrain.start;
  const point = localPoint(place, locate(place, { ...start, y: 0 }));
  expect(point?.x).toBeCloseTo(start.x, 2);
  expect(point?.z).toBeCloseTo(start.z, 2);
  expect(localPoint(place, { latitude: 0, longitude: 90 })).toBeNull();
});

it('genera terreno reproducible en los polos y limpia las referencias de la misión', async () => {
  const mars = await loadPlace('mars');
  const make = (latitude: number) => recreate(mars, 'mars', { latitude, longitude: 359 }, [180, 130, 80]);
  const a = make(90);
  expect(a.place.stops).toHaveLength(0);
  expect(a.place.location.feature).toBeNull();
  const terrain = createTerrain(a.place.terrain, a.levels);
  expect(Math.hypot(...terrain.gradientAt(0, 0))).toBeLessThan(MAX_SLOPE);
  const at = locate(a.place, { x: 20, z: 0, y: 0 });
  expect(at.latitude).toBeLessThan(90);
  expect(at.longitude).toBeCloseTo(89);
  expect(a.levels.slice(0, 32)).toEqual(make(90).levels.slice(0, 32));
  expect(a.levels.slice(0, 32)).not.toEqual(make(-90).levels.slice(0, 32));
  expect(a.far.length).toBe(a.place.distance.layers[0]!.width ** 2);
});
