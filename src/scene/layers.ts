import type { Body, LayerId } from '../schema/body';

// Este archivo no depende de Three.js: también lo usa la página al compilar.

export interface SceneLayer {
  color: string;
  /** Fracción del radio de la esfera. */
  outerRadius: number;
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

  return layers.map(({ id }, index) => ({
    color: LAYER_COLORS[id],
    outerRadius: sum(thicknesses.slice(index)) / total,
  }));
}
