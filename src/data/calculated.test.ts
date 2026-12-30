import { expect, it } from 'vitest';
import type { LayerId } from '../schema/body';
import { bodies, type BodyId } from './index';

// Datos de partida, consultados el 2026-12-28.
// JPL Horizons, objeto 399: masas (kg), radios (km) y superficies (km²).
const MASS = { mantle: 4.043e24, outerCore: 1.835e24, innerCore: 9.675e22 };
const RADIUS = { earth: 6371.01, outerCore: 3480, innerCore: 1215 };
const AREA = { land: 1.48e8, sea: 3.62e8 };
// Espesor medio de la corteza (km): continentes, USGS (Christensen y Mooney, 1995);
// océanos, NASA Science ("Facts About Earth").
const CRUST_THICKNESS = { land: 41.1, sea: 5 };

const sphere = (radius: number): number => (4 / 3) * Math.PI * radius ** 3;
const crustVolume = AREA.land * CRUST_THICKNESS.land + AREA.sea * CRUST_THICKNESS.sea;

const VOLUME = {
  mantle: sphere(RADIUS.earth) - crustVolume - sphere(RADIUS.outerCore),
  outerCore: sphere(RADIUS.outerCore) - sphere(RADIUS.innerCore),
  innerCore: sphere(RADIUS.innerCore),
};

it.each(['mantle', 'outerCore', 'innerCore'] as const)(
  'la densidad de %s coincide con el cálculo y está marcada como calculada',
  (id) => {
    const density = bodies.earth.layers.find((layer) => layer.id === id)?.properties.meanDensity;
    const kgPerCubicMetre = MASS[id] / (VOLUME[id] * 1e9);
    expect(density?.value).toBe(Math.round(kgPerCubicMetre / 100) * 100);
    expect(density?.calculated).toBe(true);
  },
);

// Cuando un estudio da un intervalo, se usa su punto medio, con la mitad del ancho como margen.
// Consultados el 2026-12-28 en los resúmenes de los artículos citados en cada JSON.
type Range = readonly [number, number];
const middle = ([low, high]: Range): number => (low + high) / 2;
const layer = (body: BodyId, id: LayerId) =>
  bodies[body].layers.find((candidate) => candidate.id === id)?.properties;

const VENUS_CRUST: Range = [8, 25]; // km, James et al. (2013)
const MARS_CRUST: Range = [42, 56]; // km, Kim et al. (2023)
const MARS_CORE_RADIUS: Range = [1780, 1810]; // km, Irving et al. (2023)
const MARS_CORE_DENSITY: Range = [6200, 6300]; // kg/m³, Irving et al. (2023)
const MOON_CRUST: Range = [34, 43]; // km, Wieczorek et al. (2013)
const MOON_CORE_RADIUS = 240 + 90; // km, NASA Science: núcleo interno y capa líquida

it.each([
  ['corteza de Venus', layer('venus', 'crust')?.thickness, VENUS_CRUST],
  ['corteza de Marte', layer('mars', 'crust')?.thickness, MARS_CRUST],
  ['radio del núcleo de Marte', layer('mars', 'core')?.thickness, MARS_CORE_RADIUS],
  ['densidad del núcleo de Marte', layer('mars', 'core')?.meanDensity, MARS_CORE_DENSITY],
  ['corteza de la Luna', layer('moon', 'crust')?.thickness, MOON_CRUST],
] as const)('%s: coincide con el intervalo publicado', (_name, measurement, range) => {
  expect(measurement?.value).toBe(middle(range));
  expect(measurement?.uncertainty).toBe((range[1] - range[0]) / 2);
  expect(measurement?.calculated).toBe(true);
});

it.each([
  ['mars', 3389.5, middle(MARS_CRUST), middle(MARS_CORE_RADIUS)],
  ['mercury', 2439.4, 26, 2020], // Sori (2018) y Hauck et al. (2013)
  ['venus', 6051.8, middle(VENUS_CRUST), 3500], // Margot et al. (2021)
  ['moon', 1737.4, middle(MOON_CRUST), MOON_CORE_RADIUS],
] as const)('el manto de %s ocupa lo que queda entre la corteza y el núcleo', (id, radius, crust, core) => {
  const mantle = layer(id, 'mantle')?.thickness;
  expect(mantle?.value).toBe(Math.round((radius - crust - core) / 10) * 10);
  expect(mantle?.calculated).toBe(true);
});

// Radio exterior de cada capa (en radios ecuatoriales del astro) y fracción de masa que encierra,
// según los perfiles numéricos que publican los autores.
const LAYER_MODELS = {
  // Militzer y Hubbard (2024), archivo out10969_layers, en las presiones límite de su tabla 1.
  jupiter: {
    equatorialRadius: 71492, // km
    boundaries: {
      molecularHydrogen: [0.977645, 1],
      heliumRain: [0.848316, 0.91266],
      metallicHydrogen: [0.706743, 0.69322],
      coreTransition: [0.621077, 0.54191],
      diluteCore: [0.406248, 0.19993],
    },
  },
  // Militzer (2024), archivo logU2_layers, en los radios límite de su tabla 1.
  uranus: {
    equatorialRadius: 25559, // km
    boundaries: {
      envelope: [0.99332, 1],
      waterLayer: [0.811317, 0.957775],
      carbonLayer: [0.487646, 0.358948],
      rockyCore: [0.146691, 0.024681],
    },
  },
  // Militzer (2024), archivo logN2_layers, en los radios límite de su tabla 1.
  neptune: {
    equatorialRadius: 24766, // km, el que usa el modelo
    boundaries: {
      envelope: [0.993882, 1],
      waterLayer: [0.881133, 0.982459],
      carbonLayer: [0.521246, 0.418128],
      rockyCore: [0.215333, 0.067831],
    },
  },
} as const;

it.each(['jupiter', 'uranus', 'neptune'] as const)('las capas de %s coinciden con el modelo publicado', (id) => {
  const { equatorialRadius, boundaries } = LAYER_MODELS[id];
  const limits: (readonly [number, number])[] = Object.values(boundaries);
  const mass = bodies[id].properties.mass.value ?? NaN;
  expect(bodies[id].layers.map((candidate) => candidate.id)).toEqual(Object.keys(boundaries));

  bodies[id].layers.forEach(({ properties }, index) => {
    const [outer, outerMass] = limits[index] ?? [NaN, NaN];
    const [inner, innerMass] = limits[index + 1] ?? [0, 0];
    const [top, bottom] = [outer * equatorialRadius, inner * equatorialRadius];
    const density = ((outerMass - innerMass) * mass) / ((sphere(top) - sphere(bottom)) * 1e9);
    expect(properties.thickness.value).toBe(Math.round((top - bottom) / 100) * 100);
    expect(properties.meanDensity.value).toBe(Math.round(density / 10) * 10);
    expect(properties.thickness.calculated && properties.meanDensity.calculated).toBe(true);
  });
});

it('las capas del Sol coinciden con los estudios publicados', () => {
  const CORE_RADIUS = 138000; // km, NASA Science
  const CONVECTION_BASE = 0.7133; // radios solares, Basu y Antia (2004)
  // Fracción de masa por debajo de esos dos radios, según el modelo solar B23 con la composición MB22p.
  const ENCLOSED_MASS = { fusionCore: 0.3289, radiativeZone: 0.97525 };
  const radius = bodies.sun.properties.meanRadius.value ?? NaN;
  const mass = bodies.sun.properties.mass.value ?? NaN;
  const base = CONVECTION_BASE * radius;
  const density = (fraction: number, outer: number, inner: number): number =>
    Number(((fraction * mass) / ((sphere(outer) - sphere(inner)) * 1e9)).toPrecision(2));
  const thousands = (value: number): number => Math.round(value / 1000) * 1000;

  const convection = layer('sun', 'convectionZone');
  const radiative = layer('sun', 'radiativeZone');
  const core = layer('sun', 'fusionCore');
  expect(core?.thickness.value).toBe(CORE_RADIUS);
  expect(radiative?.thickness.value).toBe(thousands(base - CORE_RADIUS));
  expect(convection?.thickness.value).toBe(thousands(radius - base));
  expect(core?.meanDensity.value).toBe(density(ENCLOSED_MASS.fusionCore, CORE_RADIUS, 0));
  expect(radiative?.meanDensity.value).toBe(
    density(ENCLOSED_MASS.radiativeZone - ENCLOSED_MASS.fusionCore, base, CORE_RADIUS),
  );
  expect(convection?.meanDensity.value).toBe(density(1 - ENCLOSED_MASS.radiativeZone, radius, base));
});

it('la distancia del Sol al centro de la galaxia coincide con la publicada en pársecs', () => {
  const DISTANCE = { value: 8275, uncertainty: Math.hypot(9, 33) }; // pc, GRAVITY Collaboration (2021)
  const KM_PER_PARSEC = 149597870.7 * ((180 * 3600) / Math.PI); // unidad astronómica: JPL
  const { value, uncertainty, calculated } = bodies.sun.properties.orbitalDistance;
  expect(value).toBe(Number((DISTANCE.value * KM_PER_PARSEC).toPrecision(4)));
  expect(uncertainty).toBe(Number((DISTANCE.uncertainty * KM_PER_PARSEC).toPrecision(1)));
  expect(calculated).toBe(true);
});

it('el núcleo de Plutón coincide con el cálculo', () => {
  // Stern et al. (2018): espesor del manto de hielo. McKinnon et al. (2021): densidad del hielo.
  const ICE = { thickness: 300, density: 917 }; // km y kg/m³
  const radius = bodies.pluto.properties.meanRadius.value ?? NaN;
  const mass = bodies.pluto.properties.mass.value ?? NaN;
  const coreRadius = radius - ICE.thickness;
  const iceMass = (sphere(radius) - sphere(coreRadius)) * 1e9 * ICE.density;

  const ice = layer('pluto', 'iceMantle');
  const core = layer('pluto', 'rockyCore');
  expect(ice?.thickness.value).toBe(ICE.thickness);
  expect(ice?.meanDensity.value).toBe(ICE.density);
  expect(core?.thickness.value).toBe(Math.round(coreRadius / 10) * 10);
  expect(core?.meanDensity.value).toBe(
    Math.round((mass - iceMass) / (sphere(coreRadius) * 1e9) / 100) * 100,
  );
  expect(core?.thickness.calculated && core.meanDensity.calculated).toBe(true);
});

it('las capas de Saturno coinciden con el estudio publicado', () => {
  // Mankovich y Fuller (2021): radio del núcleo diluido (en radios de Saturno) y su masa.
  const CORE_RADIUS = { value: 0.59, uncertainty: 0.01 };
  const CORE_MASS = 55.1 * 5.9722e24; // kg; masa de la Tierra: NASA NSSDCA
  const radius = bodies.saturn.properties.meanRadius.value ?? NaN;
  const mass = bodies.saturn.properties.mass.value ?? NaN;
  const coreRadius = CORE_RADIUS.value * radius;
  const coreVolume = sphere(coreRadius) * 1e9;

  const envelope = layer('saturn', 'envelope');
  const core = layer('saturn', 'diluteCore');
  const round = (value: number, step: number): number => Math.round(value / step) * step;
  expect(core?.thickness.value).toBe(round(coreRadius, 100));
  expect(envelope?.thickness.value).toBe(round(radius - coreRadius, 100));
  expect(core?.thickness.uncertainty).toBe(round(CORE_RADIUS.uncertainty * radius, 100));
  expect(core?.meanDensity.value).toBe(round(CORE_MASS / coreVolume, 10));
  expect(envelope?.meanDensity.value).toBe(
    round((mass - CORE_MASS) / (sphere(radius) * 1e9 - coreVolume), 10),
  );
});

// Lunas que giran una vez por órbita. GM (km³/s²): JPL. Periodo orbital (días): NASA NSSDCA; en las de Marte
// y Urano, el de sus fichas.
const MOONS = [
  ['phobos', 0.0007087, 0.31891],
  ['deimos', 0.0000962, 1.262441],
  ['io', 5959.91547, 1.769138],
  ['europa', 3202.7121, 3.551181],
  ['ganymede', 9887.83275, 7.154553],
  ['callisto', 7179.2834, 16.689017],
  ['mimas', 2.50349, 0.9424218],
  ['enceladus', 7.21037, 1.370218],
  ['tethys', 41.21353, 1.887802],
  ['dione', 73.11607, 2.736915],
  ['rhea', 153.94175, 4.5175],
  ['titan', 8978.1371, 15.945421],
  ['iapetus', 120.51511, 79.330183],
  ['miranda', 4.3, 1.413479],
  ['ariel', 83.5, 2.520379],
  ['umbriel', 85.1, 4.144177],
  ['titania', 226.9, 8.705868],
  ['oberon', 205.3, 13.46324],
  ['triton', 1428.49546, 5.876854],
  ['charon', 106.1, 6.3872],
] as const;

it.each(MOONS)('la gravedad y la rotación de %s coinciden con el cálculo', (id, gm, period) => {
  const { meanRadius, mass, surfaceGravity, rotationPeriod } = bodies[id].properties;
  const gravity = (gm / (meanRadius.value ?? NaN) ** 2) * 1000; // m/s²
  expect(surfaceGravity.value).toBeCloseTo(gravity, 3);
  expect(rotationPeriod.value).toBeCloseTo(period * 24, 4);
  expect(surfaceGravity.calculated && rotationPeriod.calculated).toBe(true);
  // La masa y GM vienen de fuentes distintas: difieren como mucho un 1,1 % (Mimas). G: constante CODATA.
  expect(Math.abs(((mass.value ?? NaN) * 6.6743e-20) / gm - 1)).toBeLessThan(0.011);
});

it.each([
  // Grados. Lunas de Júpiter: Baland et al. (2012). Mimas: 2–3 minutos de arco, Noyelles et al. (2011).
  // Lunas de Urano: Baland et al. (2024), tabla 7.
  ['io', [0.0015, 0.0027], 10],
  ['europa', [0.033, 0.044], 10],
  ['ganymede', [0, 0.067], 10],
  ['callisto', [0.046, 0.244], 10],
  ['mimas', [2 / 60, 3 / 60], 4],
  ['miranda', [0.01622, 0.02011], 10],
  ['ariel', [0.00052, 0.00078], 10],
  ['umbriel', [0.00089, 0.00125], 10],
  ['titania', [0.00951, 0.01408], 10],
  ['oberon', [0.05336, 0.11923], 10],
] as const)('la inclinación de %s es el punto medio del intervalo publicado', (id, tilt, digits) => {
  const { axialTilt } = bodies[id].properties;
  expect(axialTilt.value).toBeCloseTo(middle(tilt), digits);
  expect(axialTilt.uncertainty).toBeCloseTo((tilt[1] - tilt[0]) / 2, digits);
  expect(axialTilt.calculated).toBe(true);
});

it.each([
  ['io', { lithosphere: 50, core: 950 }], // Paris et al. (2026)
  ['europa', { iceShell: 30, ocean: 83, core: 521 }], // Vance et al. (2018), tabla 6
  ['ganymede', { iceShell: 134, ocean: 117, highPressureIce: 144 + 452, core: 537 }], // ídem, tabla 5
] as const)('el manto de %s ocupa lo que dejan las otras capas', (id, others) => {
  const radius = bodies[id].properties.meanRadius.value ?? NaN;
  const rest = Object.entries(others).reduce((sum, [name, thickness]) => {
    expect(layer(id, name as LayerId)?.thickness.value).toBe(thickness);
    return sum + thickness;
  }, 0);
  const mantle = layer(id, 'mantle')?.thickness;
  // Los modelos usan radios algo distintos (menos de 5 km) de los de JPL.
  expect(Math.abs((mantle?.value ?? NaN) - (radius - rest))).toBeLessThan(5);
  expect(mantle?.calculated).toBe(true);
});

it('las capas de Calisto coinciden con el estudio publicado', () => {
  // Kuskov y Kronrod (2005): espesores (km) y densidad del manto de roca y hielo (kg/m³).
  const ICE: Range = [135, 150];
  const OCEAN: Range = [120, 180];
  const MIX_DENSITY: Range = [1960, 2500];
  const radius = bodies.callisto.properties.meanRadius.value ?? NaN;
  const mix = layer('callisto', 'iceRockMix');
  expect(layer('callisto', 'iceShell')?.thickness.value).toBe(middle(ICE));
  expect(layer('callisto', 'ocean')?.thickness.value).toBe(middle(OCEAN));
  expect(mix?.thickness.value).toBe(Math.round((radius - middle(ICE) - middle(OCEAN)) / 10) * 10);
  expect(mix?.meanDensity.value).toBe(middle(MIX_DENSITY));
  expect(mix?.meanDensity.uncertainty).toBe((MIX_DENSITY[1] - MIX_DENSITY[0]) / 2);
});

it('la densidad del núcleo de Ganímedes coincide con la fórmula del estudio', () => {
  // Vance et al. (2018), tabla 4: 5150 − (porcentaje − 10) × 50. Su modelo de Ganímedes usa un 20 %.
  expect(layer('ganymede', 'core')?.meanDensity.value).toBe(5150 - (20 - 10) * 50);
});

it('las capas de Mimas coinciden con el cálculo', () => {
  const ICE: Range = [20, 30]; // km, Lainey et al. (2024)
  const CORE_RADIUS: Range = [82, 181]; // km, Neveu y Rhoden (2019), tabla 1
  const ICE_DENSITY = 985; // kg/m³, la que usa esa tabla
  const radius = bodies.mimas.properties.meanRadius.value ?? NaN;
  const density = bodies.mimas.properties.meanDensity.value ?? NaN;
  const core = layer('mimas', 'rockyCore');
  expect(layer('mimas', 'iceShell')?.thickness.value).toBe(middle(ICE));
  expect(core?.thickness.value).toBe(middle(CORE_RADIUS));
  expect(layer('mimas', 'ocean')?.thickness.value).toBe(
    Math.round(radius - middle(ICE) - middle(CORE_RADIUS)),
  );
  // Nota h de la tabla: radio del núcleo = R · ((ρ − ρ hielo) / (ρ núcleo − ρ hielo))^(1/3).
  const coreDensity = ICE_DENSITY + (density - ICE_DENSITY) * (radius / middle(CORE_RADIUS)) ** 3;
  expect(core?.meanDensity.value).toBe(Math.round(coreDensity / 10) * 10);
  expect(core?.meanDensity.calculated).toBe(true);
});

it('el hielo de alta presión de Titán suma los hielos V y VI del modelo', () => {
  // Vance et al. (2018), tabla 8, agua pura y la capa de hielo más gruesa.
  expect(layer('titan', 'highPressureIce')?.thickness.value).toBe(140 + 67);
});

it.each([
  ['phobos', 0.0007087, 0.0000006],
  ['deimos', 0.0000962, 0.0000028],
  ['miranda', 4.3, 0.2],
  ['ariel', 83.5, 1.4],
  ['umbriel', 85.1, 1.9],
  ['titania', 226.9, 4.1],
  ['oberon', 205.3, 5.8],
] as const)('la masa de %s sale del GM de JPL', (id, gm, margin) => {
  const { mass, surfaceGravity, meanRadius } = bodies[id].properties;
  // Fobos tiene un margen menor y lleva una cifra más.
  expect(mass.value).toBe(Number((gm / 6.6743e-20).toPrecision(id === 'phobos' ? 5 : 4)));
  expect(mass.uncertainty).toBe(Number((margin / 6.6743e-20).toPrecision(2)));
  expect(mass.calculated).toBe(true);
  // El margen de la gravedad reúne el de GM y el del radio.
  const relative = Math.hypot(margin / gm, (2 * (meanRadius.uncertainty ?? NaN)) / (meanRadius.value ?? NaN));
  expect(surfaceGravity.uncertainty).toBeCloseTo((surfaceGravity.value ?? NaN) * relative, 4);
});

it.each([
  // Castillo-Rogez et al. (2023), tabla 3, modelo 1: capa de hielo y océano (km).
  ['ariel', 184, 30],
  ['umbriel', 201, 20],
  ['titania', 222, 30],
  ['oberon', 209, 30],
] as const)('las capas de %s coinciden con el estudio publicado', (id, ice, ocean) => {
  const WATER_DENSITY = 1000; // kg/m³, la media del hielo y el océano que supone el estudio
  const radius = bodies[id].properties.meanRadius.value ?? NaN;
  const density = bodies[id].properties.meanDensity.value ?? NaN;
  const coreRadius = radius - ice - ocean;
  const coreDensity = WATER_DENSITY + (density - WATER_DENSITY) * (radius / coreRadius) ** 3;
  const core = layer(id, 'rockyCore');
  expect(layer(id, 'iceShell')?.thickness.value).toBe(ice);
  expect(layer(id, 'ocean')?.thickness.value).toBe(ocean);
  expect(core?.thickness.value).toBe(Math.round(coreRadius));
  expect(core?.meanDensity.value).toBe(Math.round(coreDensity / 100) * 100);
  expect(core?.thickness.calculated && core.meanDensity.calculated).toBe(true);
});

it.each([
  ['phobos', 'porousRock'],
  ['deimos', 'porousRock'],
  ['miranda', 'iceRockMix'],
  ['tethys', 'iceInterior'],
  ['rhea', 'iceRockMix'],
  ['iapetus', 'iceRockMix'],
] as const)('%s se dibuja sin dividir, con su radio y su densidad', (id, layerId) => {
  const { meanRadius, meanDensity } = bodies[id].properties;
  expect(bodies[id].layers).toHaveLength(1);
  expect(layer(id, layerId)?.thickness.value).toBe(meanRadius.value);
  expect(layer(id, layerId)?.meanDensity.value).toBe(meanDensity.value);
});

it('las capas de Caronte son los puntos medios del estudio publicado', () => {
  // Bagheri et al. (2022): manto de hielo y radio de la parte rocosa (km), y densidad de la roca (kg/m³).
  const PUBLISHED: [LayerId, 'thickness' | 'meanDensity', Range][] = [
    ['iceMantle', 'thickness', [175, 210]],
    ['rockyCore', 'thickness', [395, 430]],
    ['rockyCore', 'meanDensity', [3000, 3600]],
  ];
  for (const [id, key, range] of PUBLISHED) {
    const measurement = layer('charon', id)?.[key];
    expect(measurement?.value).toBe(middle(range));
    expect(measurement?.uncertainty).toBe((range[1] - range[0]) / 2);
    expect(measurement?.calculated).toBe(true);
  }
});
