import type { Body, Layer, LayerId, LayerInterior, LayerMaterial } from '../schema/body';

// Este archivo no depende de Three.js: también lo usa la página al compilar.

export interface SceneLayer {
  color: string;
  /** Fracción del radio de la esfera. */
  outerRadius: number;
  /** Solo en los astros con el corte detallado. */
  detail?: LayerDetail;
}

export interface LayerDetail {
  material: LayerMaterial;
  flows: boolean;
  /** Brillo por la temperatura arriba y abajo, de 0 a 1. */
  heat: [number, number];
  /** Anchura del paso gradual desde la capa de fuera, en fracción del radio. 0 si es nítido. */
  edgeWidth: number;
}

/** Colores ilustrativos, no son los reales. */
export const LAYER_COLORS: Record<LayerId, string> = {
  convectionZone: '#d9702b',
  radiativeZone: '#f0a93c',
  fusionCore: '#fff0b0',
  iceShell: '#dcebf2',
  ocean: '#2f7fb5',
  highPressureIce: '#8fc3dc',
  lithosphere: '#c9a384',
  crust: '#c9a384',
  mantle: '#c2482b',
  core: '#ee922c',
  outerCore: '#ee922c',
  innerCore: '#ffe391',
  molecularHydrogen: '#a9cfe0',
  heliumRain: '#6f9fc4',
  metallicHydrogen: '#3f64a0',
  coreTransition: '#b9793f',
  envelope: '#8fb3cc',
  diluteCore: '#f0b04a',
  waterLayer: '#2f7fb5',
  carbonLayer: '#c4552f',
  iceMantle: '#8fc3dc',
  rockyCore: '#e8d48a',
  iceRockMix: '#9c8a7c',
  iceInterior: '#b9d3df',
  porousRock: '#8a7565',
};

/** Colores del corte detallado, también ilustrativos. El material les añade grano, vetas o remolinos. */
const DETAILED_COLORS: Partial<Record<LayerId, string>> = {
  convectionZone: '#e0702a',
  radiativeZone: '#f2a53a',
  fusionCore: '#ffe9a8',
  crust: '#b59a7d',
  mantle: '#80503f',
  core: '#d98a35',
  outerCore: '#d98a35',
  innerCore: '#d9cfb8',
  molecularHydrogen: '#b9cbd0',
  heliumRain: '#7fa0b8',
  metallicHydrogen: '#4f73ad',
  coreTransition: '#80769a',
  diluteCore: '#b98a5c',
  envelope: '#b9cbd0',
  waterLayer: '#2f7fb5',
  carbonLayer: '#6d5f80',
  rockyCore: '#a08c6e',
  lithosphere: '#b59a7d',
};

export function layerColor({ id, interior }: Layer): string {
  return (interior && DETAILED_COLORS[id]) ?? LAYER_COLORS[id];
}

/** Temperaturas entre las que se reparte el brillo, en kelvin: la escala es logarítmica. */
const COLDEST = 150;
const HOTTEST = 1.6e7;

export function heatOf(kelvin: number): number {
  const share = Math.log(kelvin / COLDEST) / Math.log(HOTTEST / COLDEST);
  return Math.min(1, Math.max(0, share));
}

/** Parte de la capa vecina más fina que ocupa un paso gradual de anchura desconocida. Ilustrativa. */
const UNKNOWN_EDGE = 0.6;
/** Límite para que dos pasos graduales seguidos no se pisen. */
const WIDEST_EDGE = 0.9;

/** Por debajo de esta parte del radio, una capa se enseña además en una vista ampliada. */
const THIN_LAYER = 0.015;

/** Posición de la capa demasiado fina para verse, o null si no hay ninguna. */
export function thinLayer(layers: readonly SceneLayer[]): number | null {
  const index = layers.findIndex(
    ({ detail, outerRadius }, i) =>
      detail !== undefined && outerRadius - (layers[i + 1]?.outerRadius ?? 0) < THIN_LAYER,
  );
  return index < 0 ? null : index;
}

/**
 * Capas a escala, de fuera hacia dentro, a partir de los espesores de la ficha.
 * Los espesores están redondeados y no suman exactamente el radio del astro,
 * así que cada capa ocupa su proporción de la suma.
 */
export function toSceneLayers(layers: Body['layers']): SceneLayer[] {
  const thicknesses = layers.map(({ id, properties: { thickness } }) => {
    if (thickness.value === null || thickness.value <= 0 || thickness.unit !== 'km') {
      throw new Error(`Para dibujar la capa "${id}" a escala hace falta su espesor en km`);
    }
    return thickness.value;
  });
  const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
  const total = sum(thicknesses);

  const details = toDetails(layers, thicknesses, total);
  return layers.map((layer, index) => {
    const outerRadius = sum(thicknesses.slice(index)) / total;
    const detail = details?.[index];
    return { color: layerColor(layer), outerRadius, ...(detail && { detail }) };
  });
}

/** Lo que necesita el corte detallado, o null si a alguna capa le faltan sus datos. */
function toDetails(layers: Body['layers'], thicknesses: number[], total: number): LayerDetail[] | null {
  const interiors = layers.flatMap(({ interior }) => interior ?? []);
  if (interiors.length === 0 || interiors.length < layers.length) return null;
  const heats = toHeats(interiors);
  return interiors.map(({ material, flows, outerEdge }, index) => {
    const thinner = Math.min(thicknesses[index] ?? 0, thicknesses[index - 1] ?? 0);
    const width = outerEdge.width.value ?? thinner * UNKNOWN_EDGE;
    return {
      material,
      flows,
      heat: heats[index] ?? [0, 0],
      edgeWidth: outerEdge.kind === 'sharp' ? 0 : Math.min(width, thinner * WIDEST_EDGE) / total,
    };
  });
}

/**
 * Brillo arriba y abajo de cada capa. Si falta una temperatura, usa la del otro lado del límite
 * o un valor entre las conocidas más cercanas: la ficha avisa de que está pendiente.
 */
function toHeats(interiors: readonly LayerInterior[]): [number, number][] {
  const known = interiors.flatMap(({ temperature }, index) => [
    temperature.top.value ?? interiors[index - 1]?.temperature.bottom.value ?? null,
    temperature.bottom.value ?? interiors[index + 1]?.temperature.top.value ?? null,
  ]);
  const heats = known.map((kelvin) => (kelvin === null ? null : heatOf(kelvin)));
  const at = (position: number): number => {
    const before = heats.findLastIndex((heat, index) => heat !== null && index <= position);
    const after = heats.findIndex((heat, index) => heat !== null && index >= position);
    const from = heats[before] ?? heats[after] ?? 0;
    const to = heats[after] ?? from;
    return after > before && before >= 0 ? from + ((to - from) * (position - before)) / (after - before) : from;
  };
  return interiors.map((_, index) => [at(2 * index), at(2 * index + 1)]);
}

/** Profundidad de los límites de cada capa en km, a la misma escala que el dibujo. */
export function layerDepths(body: Body): [number, number][] {
  const layers = toSceneLayers(body.layers);
  const radius = body.properties.meanRadius.value ?? NaN;
  return layers.map(({ outerRadius }, index) => [
    (1 - outerRadius) * radius,
    (1 - (layers[index + 1]?.outerRadius ?? 0)) * radius,
  ]);
}
