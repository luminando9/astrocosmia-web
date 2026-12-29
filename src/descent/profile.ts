/**
 * Aire de un planeta sin suelo, de arriba abajo: un valor por punto en cada columna. La altitud es en kilómetros
 * sobre el nivel de 1 bar; la presión, en bar; la temperatura, en kelvin; la densidad, en kg/m³, y el viento, en m/s.
 */
export interface ProfileData {
  /** Día en que se consultaron las fuentes. */
  checked: string;
  /** m/s² en el sitio del perfil. */
  gravity: number;
  /** Presión hasta la que hay medidas. Más abajo, está calculado. */
  measuredTo: number;
  altitude: readonly number[];
  pressure: readonly number[];
  temperature: readonly number[];
  density: readonly number[];
  wind?: readonly (number | null)[];
}

export interface Air {
  pressure: number;
  temperature: number;
  density: number;
  /** Null donde no se midió. */
  wind: number | null;
  measured: boolean;
}

export interface Profile {
  top: number;
  bottom: number;
  at: (altitude: number) => Air;
  /** Altitud, en kilómetros, a la que hay esa presión. */
  altitudeOf: (pressure: number) => number;
  /** Presión en la que la temperatura es mínima: separa la troposfera de la estratosfera. */
  tropopause: number;
}

export function createProfile(data: ProfileData): Profile {
  const { altitude, pressure, temperature, density, wind } = data;
  const last = altitude.length - 1;
  const value = (column: readonly number[], i: number): number => column[i] ?? NaN;
  /** El tramo en el que está algo que baja, o sube, a lo largo de la columna. */
  const find = (before: (i: number) => boolean): number => {
    let [low, high] = [0, last - 1];
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (before(middle)) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
  // La presión y la densidad cambian por multiplicación: se mezclan sus logaritmos.
  const mixLog = (a: number, b: number, t: number): number => a * (b / a) ** t;

  return {
    top: value(altitude, 0),
    bottom: value(altitude, last),
    tropopause: value(pressure, temperature.indexOf(Math.min(...temperature))),
    at: (wanted) => {
      const height = Math.min(value(altitude, 0), Math.max(value(altitude, last), wanted));
      const i = find((k) => value(altitude, k) >= height);
      const t = (value(altitude, i) - height) / (value(altitude, i) - value(altitude, i + 1));
      const here = mixLog(value(pressure, i), value(pressure, i + 1), t);
      const [above, below] = [wind?.[i] ?? null, wind?.[i + 1] ?? null];
      return {
        pressure: here,
        temperature: mix(value(temperature, i), value(temperature, i + 1), t),
        density: mixLog(value(density, i), value(density, i + 1), t),
        wind: above === null || below === null ? null : mix(above, below, t),
        // El margen es por el redondeo de la tabla.
        measured: here <= data.measuredTo * 1.001,
      };
    },
    altitudeOf: (wanted) => {
      const i = find((k) => value(pressure, k) <= wanted);
      const [a, b] = [value(pressure, i), value(pressure, i + 1)];
      const t = Math.min(1, Math.max(0, Math.log(wanted / a) / Math.log(b / a)));
      return mix(value(altitude, i), value(altitude, i + 1), t);
    },
  };
}
