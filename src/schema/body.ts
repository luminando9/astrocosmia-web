import { z } from 'astro/zod';

/** Propiedades de la ficha, en el orden en que se muestran. */
export const PROPERTY_KEYS = [
  'meanRadius',
  'mass',
  'meanDensity',
  'surfaceGravity',
  'rotationPeriod',
  'orbitalPeriod',
  /** Distancia media al astro alrededor del que gira. En el Sol, al centro de la galaxia. */
  'orbitalDistance',
  'axialTilt',
] as const;

/** Capas internas, de fuera hacia dentro. */
export const LAYER_IDS = [
  // Estrellas
  'convectionZone',
  'radiativeZone',
  'fusionCore',
  // Lunas con hielo o volcanes
  'iceShell',
  'ocean',
  'highPressureIce',
  'lithosphere',
  // Astros rocosos. `core` es un núcleo sin dividir.
  'crust',
  'mantle',
  'core',
  'outerCore',
  'innerCore',
  // Gigantes gaseosos y helados
  'molecularHydrogen',
  'heliumRain',
  'metallicHydrogen',
  'coreTransition',
  'envelope',
  'diluteCore',
  'waterLayer',
  'carbonLayer',
  // Mundos de hielo
  'iceMantle',
  'rockyCore',
  'iceRockMix',
  'iceInterior',
] as const;

export const LAYER_PROPERTY_KEYS = ['thickness', 'meanDensity'] as const;

export const CONFIDENCE_LEVELS = ['high', 'medium', 'low'] as const;

/** Lo que acompaña a un valor y no tiene sentido sin él. */
const VALUE_DETAILS = ['uncertainty', 'source', 'url', 'date', 'confidence'] as const;

/** Sin esto, un valor no se puede verificar. El margen de error sí puede faltar en la fuente. */
const REQUIRED_WITH_VALUE = ['source', 'url', 'date', 'confidence'] as const;

const text = z.string().trim().min(1);

export const measurementSchema = z
  .strictObject({
    /** null = pendiente de verificar. */
    value: z.number().nullable(),
    unit: text,
    /** Margen de error (±), en la misma unidad que el valor. */
    uncertainty: z.number().nonnegative().nullable(),
    source: text.nullable(),
    url: z.url({ protocol: /^https?$/ }).nullable(),
    /** Día en que se comprobó el valor en la fuente (AAAA-MM-DD). */
    date: z.iso.date().nullable(),
    confidence: z.enum(CONFIDENCE_LEVELS).nullable(),
    /** true = la cifra no está en la fuente: se ha calculado con datos de ella. */
    calculated: z.literal(true).optional(),
  })
  .superRefine((measurement, ctx) => {
    if (measurement.value === null) {
      if (measurement.calculated) {
        ctx.addIssue({ code: 'custom', path: ['calculated'], message: 'Sobra si no hay valor' });
      }
      for (const field of VALUE_DETAILS) {
        if (measurement[field] !== null) {
          ctx.addIssue({ code: 'custom', path: [field], message: 'Debe ser null si no hay valor' });
        }
      }
      return;
    }
    for (const field of REQUIRED_WITH_VALUE) {
      if (measurement[field] === null) {
        ctx.addIssue({ code: 'custom', path: [field], message: 'Obligatorio si hay valor' });
      }
    }
  });

const layerSchema = z.strictObject({
  id: z.enum(LAYER_IDS),
  properties: z.record(z.enum(LAYER_PROPERTY_KEYS), measurementSchema),
});

/** Plano desde el que la fuente mide la inclinación de la órbita. */
export const REFERENCE_PLANES = ['ecliptic', 'equator', 'laplace'] as const;

const orbitSchema = z.strictObject({
  referencePlane: z.enum(REFERENCE_PLANES),
  eccentricity: measurementSchema.refine(({ value }) => value === null || (value >= 0 && value < 1), {
    message: 'La excentricidad de una órbita cerrada va de 0 a 1',
  }),
  inclination: measurementSchema.refine(({ value }) => value === null || (value >= 0 && value <= 180), {
    message: 'La inclinación va de 0° a 180°',
  }),
});

export const SATELLITE_PROPERTY_KEYS = ['meanRadius', 'orbitalPeriod', 'orbitalDistance'] as const;

/** Satélite sin ficha propia: solo lo necesario para dibujarlo junto a su planeta. */
export const satelliteSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  properties: z.record(z.enum(SATELLITE_PROPERTY_KEYS), measurementSchema),
  orbit: orbitSchema,
});

export const bodySchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  properties: z.record(z.enum(PROPERTY_KEYS), measurementSchema),
  /** Solo en los satélites. */
  orbit: orbitSchema.optional(),
  /** De fuera hacia dentro. Vacío si el astro aún no tiene corte interior. */
  layers: z
    .array(layerSchema)
    .refine((layers) => new Set(layers.map(({ id }) => id)).size === layers.length, {
      message: 'Hay capas repetidas',
    }),
});

export type PropertyKey = (typeof PROPERTY_KEYS)[number];
export type LayerId = (typeof LAYER_IDS)[number];
export type LayerPropertyKey = (typeof LAYER_PROPERTY_KEYS)[number];
export type Confidence = (typeof CONFIDENCE_LEVELS)[number];
export type Measurement = z.infer<typeof measurementSchema>;
export type Body = z.infer<typeof bodySchema>;
export type Satellite = z.infer<typeof satelliteSchema>;
export type ReferencePlane = (typeof REFERENCE_PLANES)[number];

/** Valida los datos de un astro. Lanza un error que indica el astro y cada campo incorrecto. */
export function parseBody(data: unknown, name: string): Body {
  return parse(bodySchema, data, name);
}

export function parseSatellite(data: unknown, name: string): Satellite {
  return parse(satelliteSchema, data, name);
}

function parse<T>(schema: z.ZodType<T>, data: unknown, name: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Datos no válidos en "${name}":\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
