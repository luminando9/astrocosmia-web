import { describe, expect, it } from 'vitest';
import galileo from '../assets/jupiter-descent/profile.json';
import { bodies } from '../data';
import { LOCALES } from '../i18n';
import { descentTexts, descentUrl } from '../i18n/descent';
import { isPlace, PLACE_IDS } from '../surface/places/load';
import { createCloudNoise } from './cloud-noise';
import { paceOf } from './controls';
import { atBottom, explore, fall, FASTEST, SLOWEST, type Falling } from './motion';
import { isDescent, loadPlanet, PLANET_IDS } from './planets/load';
import { layerAt } from './planets/planet';
import { createProfile } from './profile';

const planets = await Promise.all(PLANET_IDS.map(async (id) => ({ id, planet: await loadPlanet(id) })));

it('hay descenso justo en los planetas sin suelo, y ninguno tiene además superficie', () => {
  expect(PLANET_IDS).toEqual(['jupiter', 'saturn', 'uranus', 'neptune']);
  for (const id of PLANET_IDS) expect(isPlace(id)).toBe(false);
  expect([...PLACE_IDS, ...PLANET_IDS, 'sun'].sort()).toEqual(Object.keys(bodies).sort());
  expect(isDescent('sun') || isPlace('sun')).toBe(false);
});

describe.each(planets)('descenso: $id', ({ id, planet }) => {
  const { profile: data } = planet;
  const profile = createProfile(data);

  it('al bajar, la altitud baja y la presión y la densidad suben, sin huecos', () => {
    const { altitude, pressure, temperature, density } = data;
    for (const column of [pressure, temperature, density]) {
      expect(column).toHaveLength(altitude.length);
      expect(column.every((value) => Number.isFinite(value) && value > 0)).toBe(true);
    }
    for (let i = 1; i < altitude.length; i++) {
      expect(altitude[i]).toBeLessThan(altitude[i - 1] ?? 0);
      expect(pressure[i]).toBeGreaterThan(pressure[i - 1] ?? Infinity);
      expect(Math.abs((altitude[i - 1] ?? 0) - (altitude[i] ?? 0))).toBeLessThan(25);
    }
  });

  it('la altitud es 0 a 1 bar, y la gravedad se parece a la de la ficha', () => {
    expect(Math.abs(profile.altitudeOf(1))).toBeLessThan(0.6);
    expect(profile.at(profile.altitudeOf(3)).pressure).toBeCloseTo(3, 6);
    // El perfil de Saturno es de latitudes bajas, donde el giro la reduce: 8,96 m/s² en el ecuador, según NSSDCA.
    const [known, margin] = id === 'saturn' ? [8.96, 0.02] : [bodies[id].properties.surfaceGravity.value ?? 0, 0.12];
    expect(Math.abs(data.gravity / known - 1)).toBeLessThan(margin);
  });

  it('el peso del gas explica la presión, también en lo modelado', () => {
    for (const p of [0.5, 1, 3, 8, 15]) {
      const [a, b] = [profile.altitudeOf(p), profile.altitudeOf(p * 1.1)];
      const weight = ((profile.at(a).density + profile.at(b).density) / 2) * data.gravity * (a - b) * 1000;
      expect(weight / (p * 0.1 * 1e5), `${p} bar`).toBeGreaterThan(0.85);
      expect(weight / (p * 0.1 * 1e5), `${p} bar`).toBeLessThan(1.15);
    }
  });

  it('distingue lo medido de lo modelado', () => {
    expect(profile.at(profile.altitudeOf(data.measuredTo * 0.98)).measured).toBe(true);
    if (id === 'jupiter') expect(profile.at(profile.bottom).measured).toBe(true);
    else expect(profile.at(profile.altitudeOf(data.measuredTo * 1.02)).measured).toBe(false);
    expect(planet.fidelity).toBe('partial');
  });

  it('las nubes están ordenadas, no se pisan y caben en el recorrido', () => {
    let above = 0;
    for (const { top, base, cover } of planet.clouds) {
      expect(top).toBeGreaterThan(above);
      expect(base).toBeGreaterThan(top);
      expect(base).toBeLessThanOrEqual(20);
      expect(cover).toBeLessThanOrEqual(1);
      above = base;
    }
    const [first] = planet.clouds;
    expect(first && layerAt(planet, profile.tropopause, (first.top + first.base) / 2)).toBe(first?.id);
    expect(layerAt(planet, profile.tropopause, 0.002)).toBe('stratosphere');
    expect(layerAt(planet, profile.tropopause, 2.9)).toBe('troposphere');
    expect(profile.at(profile.altitudeOf(planet.start.explore)).pressure).toBeLessThan(first?.top ?? 0);
  });

  it('en modo Realista cae hasta el final, frenando, y se para', () => {
    const body: Falling = { altitude: profile.altitudeOf(planet.start.realistic) * 1000, speed: -planet.start.speed };
    let seconds = 0;
    const speeds: number[] = [];
    while (!atBottom(body, profile) && seconds < 40000) {
      fall(body, data.gravity, planet.dragLoad, 1, profile);
      seconds += 1;
      if (seconds % 300 === 0) speeds.push(-body.speed);
    }
    expect(seconds).toBeLessThan(40000);
    for (let i = 1; i < speeds.length - 1; i++) expect(speeds[i]).toBeLessThan(speeds[i - 1] ?? 0);
    fall(body, data.gravity, planet.dragLoad, 10, profile);
    expect(body).toEqual({ altitude: profile.bottom * 1000, speed: 0 });
  });

  it('los textos están completos en los tres idiomas, con una fuente por enlace', () => {
    for (const locale of LOCALES) {
      const { sources, about, deep: _, ...rest } = planet.texts[locale];
      expect(sources).toHaveLength(planet.sources.length);
      expect(about).toHaveLength(planet.texts.es.about.length);
      expect([...sources, ...about, ...Object.values(rest)].every((text) => text.trim() !== '')).toBe(true);
      for (const { id: cloud } of planet.clouds) expect(descentTexts[locale].layers[cloud]).toBeTruthy();
    }
    for (const url of [...planet.sources, ...planet.terms.map((term) => term.url)]) expect(url).toMatch(/^https:\/\//);
    expect(data.checked).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});

it('la caída realista en Júpiter tarda y va como la de Galileo', async () => {
  // En su tabla: 1 bar a los 224 s con 77 m/s, y 21,877 bar a los 3513 s.
  const { profile: data, dragLoad, start } = await loadPlanet('jupiter');
  const profile = createProfile(data);
  const body: Falling = { altitude: profile.altitudeOf(start.realistic) * 1000, speed: -start.speed };
  let [seconds, atOneBar, speed] = [0, 0, 0];
  while (profile.at(body.altitude / 1000).pressure < 21.877) {
    fall(body, data.gravity, dragLoad, 0.5, profile);
    seconds += 0.5;
    if (!atOneBar && body.altitude <= 0) [atOneBar, speed] = [seconds, -body.speed];
  }
  expect(Math.abs((seconds - atOneBar) / (3513.1 - 224.26) - 1)).toBeLessThan(0.05);
  expect(Math.abs(speed / 77.3 - 1)).toBeLessThan(0.08);
  expect(dragLoad).toBe(galileo.dragLoad);
});

it('el resultado no depende de los fotogramas ni de acelerar el tiempo', async () => {
  const { profile: data, dragLoad } = await loadPlanet('neptune');
  const profile = createProfile(data);
  const [slow, fast]: [Falling, Falling] = [{ altitude: 10000, speed: 0 }, { altitude: 10000, speed: 0 }];
  for (let i = 0; i < 3600; i++) fall(slow, data.gravity, dragLoad, 1 / 60, profile);
  for (let i = 0; i < 60; i++) fall(fast, data.gravity, dragLoad, 1, profile);
  expect(Math.abs(slow.altitude - fast.altitude)).toBeLessThan(15);
});

it('en modo Exploración sube, baja y se para, sin salirse', async () => {
  const profile = createProfile((await loadPlanet('saturn')).profile);
  const body: Falling = { altitude: 0, speed: 0 };
  const go = (direction: number, seconds: number): void => {
    for (let i = 0; i < seconds * 30; i++) explore(body, direction, 1000, 1 / 30, profile);
  };
  go(-1, 5);
  expect(body.speed).toBeCloseTo(-1000, 0);
  expect(body.altitude).toBeLessThan(-4500);
  go(0, 5);
  const stopped = body.altitude;
  go(0, 5);
  expect(body.altitude).toBeCloseTo(stopped, 1);
  go(1, 600);
  expect(body.altitude).toBe(profile.top * 1000);
  go(-1, 1200);
  expect(atBottom(body, profile)).toBe(true);
  go(1, 5);
  expect(atBottom(body, profile)).toBe(false);
});

it('el deslizador va de la velocidad más lenta a la más rápida', () => {
  expect(paceOf(0)).toBe(SLOWEST);
  expect(paceOf(100)).toBe(FASTEST);
  for (let i = 1; i <= 100; i++) expect(paceOf(i)).toBeGreaterThanOrEqual(paceOf(i - 1));
});

it('el dibujo de las nubes usa todo el rango y se repite sin costuras', () => {
  const size = 64;
  const data = createCloudNoise(size);
  const at = (x: number, y: number, c: number): number => data[(y * size + x) * 4 + c] ?? 0;
  for (let c = 0; c < 4; c++) {
    let [seam, inside] = [0, 0];
    for (let i = 0; i < size; i++) {
      seam += Math.abs(at(0, i, c) - at(size - 1, i, c));
      inside += Math.abs(at(31, i, c) - at(32, i, c));
    }
    expect(seam).toBeLessThan(inside * 2.5 + 200);
  }
  expect(Math.min(...data)).toBe(0);
  expect(Math.max(...data)).toBe(255);
});

it('cada idioma tiene su dirección', () => {
  expect(descentUrl('es', 'jupiter')).toBe('/jupiter/descent/');
  expect(descentUrl('fr', 'neptune')).toBe('/fr/neptune/descent/');
});
