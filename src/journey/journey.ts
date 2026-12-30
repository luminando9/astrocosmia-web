import type { Body, Layer, LayerId } from '../schema/body';

// Viaje por el interior de un astro, hasta su centro. Vale para cualquiera que tenga capas en su ficha y una tabla
// con la presión a cada profundidad: también para los rocosos. No depende de Three.js.

/** Un valor por punto en cada columna, de arriba abajo. Null donde la fuente no lo da: queda pendiente de verificar. */
export interface JourneyTable {
  /** Día en que se consultó la fuente. */
  checked: string;
  /** Kilómetros desde el nivel cero hasta el centro. */
  radius: number;
  /** Kilómetros desde el nivel cero. El primer punto es donde empieza el viaje, y el último, el centro. */
  depth: readonly number[];
  /** Bar. */
  pressure: readonly (number | null)[];
  linearPressure?: boolean;
  /** Kelvin. */
  temperature: readonly (number | null)[];
  /** kg/m³. */
  density: readonly (number | null)[];
  /** Kilómetros a los que acaba cada capa menos la última, si la tabla los da. Si no, salen de los espesores de la ficha. */
  limits?: readonly number[];
}

/** `model`: un modelo publicado, y los demás coinciden en lo principal. `hypothesis`: hay modelos sin esa capa. */
export type Certainty = 'model' | 'hypothesis';

export interface JourneyLayer {
  id: LayerId;
  /** Kilómetros de profundidad. */
  top: number;
  bottom: number;
  /** Kilómetros que mide el paso desde la capa de arriba, con el límite en medio. 0 si es nítido. */
  edge: number;
  layer: Layer;
}

export interface JourneyPoint {
  pressure: number;
  temperature: number | null;
  density: number | null;
  /** De 0 a 1. */
  toCentre: number;
  /** Capa en la que se está. */
  layer: number;
  /** Capa vecina con la que se mezcla en un paso gradual, y qué parte de ella hay ya, de 0 a 0,5. */
  neighbour: number | null;
  share: number;
}

export interface Journey {
  start: number;
  radius: number;
  layers: readonly JourneyLayer[];
  at: (depth: number) => JourneyPoint;
}

/** Parte de la capa vecina más fina que ocupa un paso gradual de anchura desconocida: la misma que en el corte. */
const UNKNOWN_EDGE = 0.6;

/** Las capas son las de la ficha; las cifras, de la tabla. */
export function createJourney(layers: Body['layers'], table: JourneyTable): Journey {
  const { depth, pressure, temperature, density, radius } = table;
  const last = depth.length - 1;
  const value = (column: readonly (number | null)[], i: number): number => column[i] ?? NaN;
  /** El punto anterior a `wanted` en una columna que va de menos a más. */
  const find = (column: readonly number[], wanted: number): number => {
    let [low, high] = [0, last - 1];
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (value(column, middle) <= wanted) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  /** Los espesores están redondeados: su suma no es justo el radio, y la última capa llega hasta el centro. */
  const thicknessOf = ({ id, properties: { thickness } }: Layer): number => {
    if (!thickness || thickness.value === null || thickness.unit !== 'km') throw new Error(`Para el viaje hace falta el espesor en km de "${id}"`);
    return thickness.value;
  };
  const start = value(depth, 0);
  const bottoms = layers.map((_, i) => (i === layers.length - 1 ? radius : table.limits ? value(table.limits, i) : layers.slice(0, i + 1).reduce((sum, above) => sum + thicknessOf(above), 0)));
  const tops = [start, ...bottoms.slice(0, -1)];
  const placed = layers.map((layer, i): JourneyLayer => {
    const [top, bottom] = [value(tops, i), value(bottoms, i)];
    const thinner = Math.min(bottom - top, i === 0 ? 0 : top - value(tops, i - 1));
    const gradual = layer.interior?.outerEdge.kind === 'gradual';
    const known = layer.interior?.outerEdge.width.value;
    return { id: layer.id, top, bottom, layer, edge: gradual ? Math.min(known ?? Infinity, thinner * UNKNOWN_EDGE) : 0 };
  });

  /** Entre dos puntos. Si falta uno, no se sabe. */
  const between = (column: readonly (number | null)[], i: number, t: number, byRatio: boolean): number | null => {
    const [a, b] = [column[i] ?? null, column[i + 1] ?? null];
    if (a === null || b === null) return t === 0 ? a : t === 1 ? b : null;
    // Un salto enorme entre dos puntos es el comienzo de la roca: ahí el peso crece por igual en cada metro.
    return byRatio && b < 3 * a ? a * (b / a) ** t : a + (b - a) * t;
  };

  return {
    start,
    radius,
    layers: placed,
    at: (wanted) => {
      const here = Math.min(radius, Math.max(start, wanted));
      const i = find(depth, here);
      const t = Math.min(1, (here - value(depth, i)) / (value(depth, i + 1) - value(depth, i)));
      const layer = Math.max(0, placed.findIndex(({ bottom }, k) => here < bottom || k === placed.length - 1));
      const { top, bottom, edge } = placed[layer] as JourneyLayer;
      const next = placed[layer + 1]?.edge ?? 0;
      let [neighbour, share]: [number | null, number] = [null, 0];
      if (layer > 0 && here - top < edge / 2) [neighbour, share] = [layer - 1, smooth(0.5 - (here - top) / edge)];
      else if (next > 0 && bottom - here < next / 2) [neighbour, share] = [layer + 1, smooth(0.5 - (bottom - here) / next)];
      return {
        pressure: between(pressure, i, t, !table.linearPressure) ?? NaN,
        temperature: between(temperature, i, t, false),
        density: between(density, i, t, true),
        toCentre: here / radius,
        layer, neighbour, share,
      };
    },
  };
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Cuántas veces más deprisa se puede ir en el interior. */
const ACCELERATIONS = [1, 10, 100, 1000, 10000];
/** En un astro pequeño, las mayores lo cruzarían en un instante. */
export const accelerationsFor = (radius: number): number[] => ACCELERATIONS.filter((factor) => factor === 1 || factor <= radius / 20);

/**
 * Factor en cada momento: crece al alejarse del comienzo y baja al acercarse a él o al centro, para no pasar de golpe.
 * `pace` en m/s; `beyond` y `toCentre`, en kilómetros.
 */
export function factorAt(chosen: number, pace: number, beyond: number, toCentre: number): number {
  const limit = Math.min((Math.max(0, beyond) * 1000) / (2 * pace), (Math.max(0, toCentre) * 1000) / (0.7 * pace));
  return Math.min(chosen, Math.max(1, limit));
}

/** La siguiente parada hacia abajo (1) o hacia arriba (-1), en kilómetros de altitud. Null si no queda ninguna. */
export function nextStop(stops: readonly number[], altitude: number, direction: 1 | -1): number | null {
  // Al llegar a una parada no se queda uno en ella por el redondeo.
  const margin = 0.05;
  return direction === 1
    ? stops.reduce<number | null>((best, stop) => (stop < altitude - margin && (best === null || stop > best) ? stop : best), null)
    : stops.reduce<number | null>((best, stop) => (stop > altitude + margin && (best === null || stop < best) ? stop : best), null);
}
