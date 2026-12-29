import { expect, it } from 'vitest';
import type { Measurement } from '../schema/body';
import { formatDepths, formatMeasurement, formatShare } from './format';

// Cifras inventadas para las pruebas.
const measurement: Measurement = {
  value: 12.5,
  unit: 'km',
  uncertainty: 0.5,
  source: 'Fuente de prueba',
  url: 'https://example.org',
  date: '2024-01-01',
  confidence: 'low',
};

it('muestra el aviso de pendiente en cada idioma', () => {
  const pending: Measurement = {
    ...measurement,
    value: null,
    uncertainty: null,
    source: null,
    url: null,
    date: null,
    confidence: null,
  };
  expect(formatMeasurement(pending, 'es')).toBe('Pendiente de verificar');
  expect(formatMeasurement(pending, 'fr')).toBe('À vérifier');
  expect(formatMeasurement(pending, 'en')).toBe('Awaiting verification');
});

it('no confunde el cero con un valor pendiente', () => {
  expect(formatMeasurement({ ...measurement, value: 0 }, 'es')).toBe('(0 ± 0,5) km');
});

it('usa el formato numérico del idioma', () => {
  expect(formatMeasurement(measurement, 'es')).toBe('(12,5 ± 0,5) km');
  expect(formatMeasurement(measurement, 'en')).toBe('(12.5 ± 0.5) km');
});

it('avisa si la fuente no indica el margen de error', () => {
  expect(formatMeasurement({ ...measurement, uncertainty: null }, 'es')).toBe(
    '12,5 km (margen de error no indicado)',
  );
});

it('escribe las cifras extremas como potencia de 10, común al margen de error', () => {
  expect(formatMeasurement({ ...measurement, value: 1.2345e24, uncertainty: 6e20 }, 'es')).toBe(
    '(1,2345 ± 0,0006) × 10²⁴ km',
  );
  expect(formatMeasurement({ ...measurement, value: 2.5e-5, uncertainty: null }, 'en')).toBe(
    '2.5 × 10⁻⁵ km (margin of error not stated)',
  );
});

it('no escribe la unidad de una magnitud que no la tiene', () => {
  const eccentricity = { ...measurement, value: 0.029, unit: '1' };
  expect(formatMeasurement({ ...eccentricity, uncertainty: 0.001 }, 'es')).toBe('(0,029 ± 0,001)');
  expect(formatMeasurement({ ...eccentricity, uncertainty: null }, 'es')).toBe('0,029 (margen de error no indicado)');
});

it('en el corte interior escribe solo la cifra, sin avisar del margen', () => {
  expect(formatMeasurement({ ...measurement, uncertainty: null }, 'es', true)).toBe('12,5 km');
});

it('redondea las profundidades y une los porcentajes que no cambian', () => {
  expect(formatDepths([40.52, 2899.6], 'es')).toBe('40,5–2900 km');
  expect(formatShare([74, 34], 'es')).toBe('74 → 34\u00a0%');
  expect(formatShare([1.8, 1.8], 'en')).toBe('1.8%');
});
