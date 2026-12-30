/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { features, tiles } from './earth-data';
import { settlements } from './earth';
import { recreate } from './destination';
import { place } from './places/earth';
import { createTerrain } from './terrain';

const lake = { latitude: -30.768711, longitude: -62.933831 };
function read(centre: typeof lake, zoom: number) {
  return tiles(centre, zoom, zoom === 14 ? 512 : 0).flatMap((tile) => {
    const data = readFileSync(`public/earth-data/ofm-${zoom}-${tile.x}-${tile.y}.pbf`);
    return features(new Uint8Array(data).buffer, tile);
  });
}

it('distingue la reserva de Mar Chiquita de las calles y edificios de La Para', () => {
  const area = read(lake, 14);
  expect(area.some((f) => f.layer === 'park' && f.name.includes('Mar Chiquita'))).toBe(true);
  expect(area.some((f) => f.layer === 'building')).toBe(false);
  const town = settlements(read(lake, 12), lake)[0]!;
  expect(town.name).toBe('La Para');
  expect(town.distance).toBeGreaterThan(14000);
  expect(town.distance).toBeLessThan(16000);
  const urban = read(town, 14);
  expect(urban.some((f) => f.layer === 'building')).toBe(true);
  expect(urban.some((f) => f.layer === 'transportation')).toBe(true);
});

it('normaliza el antimeridiano y limita la proyección Mercator', () => {
  expect(tiles({ latitude: 0, longitude: 180 }, 14, 512).map((t) => t.x)).toEqual([16383, 16383, 0, 0]);
  expect(tiles({ latitude: 90, longitude: 0 }, 14, 512)).toEqual([]);
});

it('conserva los desniveles del modelo de elevación sin añadir colinas', () => {
  const zone = recreate(place, 'earth', lake, [90, 100, 80], (x, z) => 80 + x / 40 + z / 20);
  const terrain = createTerrain(zone.place.terrain, zone.levels);
  expect(terrain.heightAt(0, 0)).toBeCloseTo(0);
  expect(terrain.heightAt(80, 40)).toBeCloseTo(4);
});
