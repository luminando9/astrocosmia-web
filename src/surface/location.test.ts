import { describe, expect, it } from 'vitest';
import { LOCALES } from '../i18n';
import { positionTexts, siteName } from '../i18n/position';
import { project, unproject } from './globe';
import {
  bearingTo, decimalsOf, headingOf, isRough, locate, metresPerDegree, plainCoordinates, pointOf, wholeDegrees, writtenLatitude, writtenLongitude,
} from './location';
import { onMap } from './minimap';
import { loadPlace, PLACE_IDS } from './places/load';
import type { Place } from './places/place';
import { heading } from './walk';

const places = await Promise.all(PLACE_IDS.map(async (id) => ({ id, place: await loadPlace(id) })));
const placeOf = (id: string): Place => places.find((one) => one.id === id)?.place as Place;
const middleOf = ({ terrain: { walkable: area } }: Place) => ({ x: (area.minX + area.maxX) / 2, y: 0, z: (area.minZ + area.maxZ) / 2 });
const RADIAN = Math.PI / 180;

describe.each(places)('posición: $id', ({ id, place }) => {
  const middle = middleOf(place);
  const { centre } = place.terrain;

  it('el centro de la zona está en `centre`, +x es el este y −z el norte', () => {
    const at = locate(place, middle);
    expect(at.latitude).toBeCloseTo(centre.latitude, 6);
    expect(at.longitude).toBeCloseTo(((centre.longitude % 360) + 360) % 360, 6);
    const east = locate(place, { ...middle, x: middle.x + 200 });
    const north = locate(place, { ...middle, z: middle.z - 200 });
    const turned = ((east.longitude - at.longitude + 540) % 360) - 180;
    expect(turned).toBeGreaterThan(0);
    expect(north.latitude).toBeGreaterThan(at.latitude);
  });

  it('doscientos metros en la escena son doscientos en el astro', () => {
    const radius = place.location.siteRadius ?? place.radius;
    const at = locate(place, middle);
    for (const [dx, dz] of [[200, 0], [0, -200], [140, 140]] as const) {
      const to = locate(place, { ...middle, x: middle.x + dx, z: middle.z + dz });
      const across = (((to.longitude - at.longitude + 540) % 360) - 180) * RADIAN * Math.cos(at.latitude * RADIAN);
      const metres = Math.hypot((to.latitude - at.latitude) * RADIAN, across) * radius;
      // En Fobos y Deimos el plano está inclinado: visto desde el centro del astro, se avanza algo menos.
      const [least, most] = place.location.siteRadius ? [0.85, 1.02] : [0.99, 1.01];
      expect(metres / Math.hypot(dx, dz)).toBeGreaterThan(least);
      expect(metres / Math.hypot(dx, dz)).toBeLessThan(most);
    }
  });

  it('los decimales no prometen más de lo que se sabe', () => {
    const decimals = decimalsOf(place);
    const step = metresPerDegree(place).north / 10 ** decimals;
    if (decimals > 0) expect(step).toBeGreaterThan(place.location.margin.metres / 3.3);
    if (place.fidelity === 'recreated' || id === 'venus') expect(isRough(place)).toBe(true);
    if (place.fidelity === 'measured') expect(isRough(place)).toBe(false);
  });

  it('tiene nombre en los tres idiomas y nombres oficiales con su enlace', () => {
    const { region, feature, earth } = place.location;
    for (const locale of LOCALES) {
      expect(siteName(place.texts[locale].title)).toMatch(/^\p{Lu}.{4,}/u);
      if (id === 'earth') expect(Object.values(earth?.[locale] ?? {}).filter((text) => text !== '')).toHaveLength(3);
    }
    for (const named of [region, feature]) if (named) expect(named.id).toBeGreaterThan(0);
    expect(Boolean(earth)).toBe(id === 'earth');
    expect(Boolean(place.location.siteRadius)).toBe(Boolean(place.terrain.up));
  });

  it('el inicio y las paradas caen dentro del minimapa', () => {
    for (const spot of [place.terrain.start, ...place.stops]) {
      const { left, top } = onMap(place.terrain.walkable, spot);
      for (const part of [left, top]) expect(part > 0 && part < 1).toBe(true);
    }
  });
});

describe('coordenadas', () => {
  it('en Marte, la parada de Curiosity cae donde dice la NASA', () => {
    const place = placeOf('mars');
    const [stop] = place.stops;
    const at = locate(place, { x: stop?.x ?? NaN, y: 0, z: stop?.z ?? NaN });
    // 137,3531285° E, 4,69417326° S: https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json. A menos de un metro.
    expect(Math.abs(at.longitude - 137.3531285) * 59275).toBeLessThan(1);
    expect(Math.abs(at.latitude + 4.69417326) * 59275).toBeLessThan(1);
  });

  it('en la Tierra, coincide con las series de UTM en las esquinas de la zona', () => {
    const place = placeOf('earth');
    // Calculadas con la función `geographic` de scripts/prepare-earth-surface.mjs.
    for (const [x, z, latitude, longitude] of [[20, 100, 35.021251, -111.022252], [260, -140, 35.023416, -111.019622], [-220, 340, 35.019087, -111.024882]] as const) {
      const at = locate(place, { x, y: 0, z });
      expect(Math.abs(at.latitude - latitude) * 111000).toBeLessThan(1);
      expect(Math.abs(at.longitude - 360 - longitude) * 91000).toBeLessThan(1);
    }
  });

  it('cruza 0°/360° sin saltos ni valores raros', () => {
    const base = placeOf('moon');
    const place: Place = { ...base, terrain: { ...base.terrain, centre: { latitude: 0, longitude: 359.9999 } } };
    const middle = middleOf(place);
    const west = locate(place, { ...middle, x: middle.x - 100 });
    const east = locate(place, { ...middle, x: middle.x + 100 });
    expect(west.longitude).toBeGreaterThan(359.99);
    expect(east.longitude).toBeGreaterThanOrEqual(0);
    expect(east.longitude).toBeLessThan(0.01);
    expect(((east.longitude - west.longitude + 540) % 360) - 180).toBeCloseTo(200 / metresPerDegree(place).east, 6);
    expect(writtenLongitude(359.9996, 3, 'east360')).toEqual({ value: 0, side: 'east' });
    expect(writtenLongitude(-0.0004, 3, 'east360')).toEqual({ value: 0, side: 'east' });
    expect(writtenLongitude(359.9994, 3, 'east360')).toEqual({ value: 359.999, side: 'east' });
    expect(writtenLongitude(720.5, 1, 'east360').value).toBe(0.5);
  });

  it('escribe los lados, y ninguno en el ecuador, en Greenwich ni en 180°', () => {
    expect(writtenLatitude(-4.694, 2)).toEqual({ value: 4.69, side: 'south' });
    expect(writtenLatitude(-0.0004, 3)).toEqual({ value: 0, side: null });
    expect(writtenLongitude(-111.02225, 5, 'sides')).toEqual({ value: 111.02225, side: 'west' });
    expect(writtenLongitude(137.3, 1, 'sides')).toEqual({ value: 137.3, side: 'east' });
    expect(writtenLongitude(180, 1, 'sides')).toEqual({ value: 180, side: null });
    expect(writtenLongitude(359.99999, 3, 'sides')).toEqual({ value: 0, side: null });
  });

  it('copia grados con punto decimal, con signo solo donde toca', () => {
    expect(plainCoordinates({ latitude: 35.02125, longitude: 248.97775 }, 5, 'sides')).toBe('35.02125, -111.02225');
    expect(plainCoordinates({ latitude: -4.69307, longitude: 137.35018 }, 3, 'east360')).toBe('-4.693, 137.350');
    expect(plainCoordinates({ latitude: -13.25, longitude: 310 }, 0, 'east360')).toBe('-13, 310');
  });
});

describe('rumbo', () => {
  it('es el de la dirección en la que se camina', () => {
    for (const yaw of [0, 1, -1.5, 3.5, -7, 40]) {
      const [x, z] = heading(1, 0, yaw) ?? [0, 0];
      const difference = Math.abs(headingOf(yaw) - bearingTo({ x: 0, z: 0 }, { x, z }));
      expect(Math.min(difference, 360 - difference)).toBeLessThan(1e-6);
    }
    expect(headingOf(0)).toBeCloseTo(0);
    expect(headingOf(-Math.PI / 2)).toBeCloseTo(90);
    expect(headingOf(Math.PI / 2)).toBeCloseTo(270);
  });

  it('pasa de 359° a 0°, y el norte ocupa los dos lados', () => {
    expect(wholeDegrees(359.6)).toBe(0);
    expect(wholeDegrees(359.4)).toBe(359);
    expect(wholeDegrees(-1)).toBe(359);
    expect([350, 359.9, 0, 10].map(pointOf)).toEqual([0, 0, 0, 0]);
    expect([45, 90, 135, 180, 225, 270, 315, 337.6].map(pointOf)).toEqual([1, 2, 3, 4, 5, 6, 7, 0]);
    for (const locale of LOCALES) expect(new Set(positionTexts[locale].words.points).size).toBe(8);
  });
});

it('el globo pone cada punto en su sitio, también al cruzar 0°/360°', () => {
  const centre = { latitude: 20, longitude: 355 };
  for (const [latitude, longitude] of [[20, 355], [-30, 10], [60, 300], [5, 0]] as const) {
    const { x, y, visible } = project({ latitude, longitude }, centre);
    expect(visible).toBe(true);
    const back = unproject(x, y, centre);
    expect(back?.latitude).toBeCloseTo(latitude, 6);
    expect(Math.cos(((back?.longitude ?? NaN) - longitude) * RADIAN)).toBeCloseTo(1, 9);
  }
  // Al este, a la derecha; al norte, arriba.
  expect(project({ latitude: 20, longitude: 5 }, centre).x).toBeGreaterThan(0);
  expect(project({ latitude: 40, longitude: 355 }, centre).y).toBeGreaterThan(0);
  expect(project({ latitude: -20, longitude: 175 }, centre).visible).toBe(false);
  expect(unproject(1, 1, centre)).toBeNull();
});
