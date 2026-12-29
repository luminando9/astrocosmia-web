import { translations, type Locale } from './index';
import type { Measurement } from '../schema/body';

/** Texto principal de un valor: cifra, margen y unidad, o el aviso de pendiente. */
export function formatMeasurement(measurement: Measurement, locale: Locale): string {
  const t = translations[locale];
  if (measurement.value === null) return t.pending;

  // Las cifras muy grandes o pequeñas se escriben como potencia de 10, común al valor y al margen.
  const magnitude = Math.abs(measurement.value);
  const scientific = magnitude !== 0 && (magnitude >= 1e9 || magnitude < 1e-3);
  const exponent = scientific ? Number(magnitude.toExponential().split('e')[1]) : 0;
  const power = scientific ? ` × 10${toSuperscript(exponent)}` : '';
  const format = (value: number): string =>
    new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 }).format(
      value / 10 ** exponent,
    );

  // Las magnitudes sin unidad se guardan con la unidad 1, que no se escribe.
  const unit = measurement.unit === '1' ? '' : ` ${measurement.unit}`;
  const value = format(measurement.value);
  if (measurement.uncertainty === null) {
    return `${value}${power}${unit} (${t.uncertaintyUnknown})`;
  }
  return `(${value} ± ${format(measurement.uncertainty)})${power}${unit}`;
}

function toSuperscript(exponent: number): string {
  return String(exponent).replace(/[-\d]/g, (char) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(char)] ?? char);
}
