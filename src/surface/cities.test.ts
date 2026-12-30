/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cityLabel, distanceBetween, nearestCity, searchCities, type CityRow } from './cities';

const cities: CityRow[] = JSON.parse(readFileSync('public/earth-data/cities.json', 'utf8'));

it('solo contiene coordenadas y nombres válidos', () => {
  expect(cities.length).toBeGreaterThan(7000);
  for (const [name, , , latitude, longitude, country] of cities) {
    expect(name && country).toBeTruthy();
    expect(Math.abs(latitude)).toBeLessThanOrEqual(90);
    expect(Math.abs(longitude)).toBeLessThanOrEqual(180);
  }
});

it('busca sin acentos ni mayúsculas y en los tres idiomas', () => {
  expect(searchCities(cities, 'TACUAREMBO').map(([name]) => name)).toEqual(['Tacuarembó']);
  for (const text of ['Londres', 'london', ' Lond']) expect(searchCities(cities, text)[0]?.[0]).toBe('London');
  expect(searchCities(cities, '  ')).toEqual([]);
  expect(searchCities(cities, 'a')).toHaveLength(8);
});

it('no hereda el nombre equivocado de Tacuarembó en la fuente', () => {
  const [city] = searchCities(cities, 'tacuarembo');
  expect(cityLabel(city!, 'es')).toBe('Tacuarembó, Uruguay');
  expect(cityLabel(city!, 'en')).toBe('Tacuarembó, Uruguay');
  expect(cityLabel(searchCities(cities, 'london')[0]!, 'fr')).toBe('Londres (London), Royaume-Uni');
});

it('encuentra la ciudad más cercana, también al otro lado del antimeridiano', () => {
  const rural = nearestCity(cities, { latitude: -31.558553, longitude: -55.764157 })!;
  expect(rural.city[0]).toBe('Tacuarembó');
  expect(rural.distance / 1000).toBeCloseTo(26.5, 0);
  expect(distanceBetween({ latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: 180.1 })).toBeCloseTo(
    distanceBetween({ latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: -179.9 }), 3);
});
