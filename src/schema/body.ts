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
  // Satélites pequeños e irregulares
  'porousRock',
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

/** Aspecto de una capa en el corte interior, según de qué está hecha y en qué estado. */
export const MATERIALS = [
  'plasma',
  'liquidMetal',
  'solidMetal',
  'rock',
  'ice',
  'gas',
  'metallicHydrogen',
  /** Océanos, y agua y otros compuestos tan calientes y comprimidos que no son ni hielo ni gas. */
  'fluid',
  /** Roca y hielo mezclados, sin separar en capas. */
  'icyRock',
  /** Fragmentos de roca poco unidos, con huecos entre ellos. */
  'rubble',
  /** Roca de una pieza, con grietas abiertas que dejan huecos. */
  'fracturedRock',
] as const;

export const STATES = [
  'plasma',
  'solid',
  /** Sólido que se deforma muy despacio, como el manto terrestre. */
  'deformableSolid',
  /** Roca sólida con algo de magma entre los granos. */
  'partlyMolten',
  'liquid',
  /** Fluido a tanta presión que no hay un paso claro de gas a líquido. */
  'denseFluid',
  'metallicFluid',
  /** Fluido que conduce la electricidad, como el agua a mucha presión. */
  'conductingFluid',
  /** Fluido sin convección: no se mezcla hacia arriba y hacia abajo. */
  'stableFluid',
] as const;

export const SUBSTANCES = [
  'hydrogen',
  'helium',
  'heavyElements',
  'silicates',
  'ironMagnesiumSilicates',
  'iron',
  'nickel',
  'lightElements',
  'sulfur',
  'water',
  'carbon',
  'nitrogen',
  'waterIce',
  'salts',
  /** Rocas con agua en sus minerales. */
  'hydratedSilicates',
] as const;

const SOLID_MATERIALS: readonly string[] = ['solidMetal', 'rock', 'ice', 'icyRock', 'rubble', 'fracturedRock'];
const SOLID_STATES: readonly string[] = ['solid', 'deformableSolid', 'partlyMolten'];

/** De dónde sale un dato que no es una cifra. */
const referenceFields = {
  source: text,
  url: z.url({ protocol: /^https?$/ }),
  date: z.iso.date(),
  confidence: z.enum(CONFIDENCE_LEVELS),
};

const percentage = z.number().min(0).max(100);

/** Valores en los límites de una capa. */
const limitsSchema = z.strictObject({ top: measurementSchema, bottom: measurementSchema });

/** Lo que muestra el corte detallado. `null` = pendiente de verificar. */
const interiorSchema = z
  .strictObject({
    material: z.enum(MATERIALS),
    /** Verdadero si se mueve: solo los fluidos con convección o mezcla. */
    flows: z.boolean(),
    state: z.strictObject({ id: z.enum(STATES), ...referenceFields }).nullable(),
    composition: z
      .strictObject({
        parts: z
          .array(
            z.strictObject({
              substance: z.enum(SUBSTANCES),
              /** Porcentaje de la masa arriba y abajo, o null si no se indica. */
              share: z.tuple([percentage, percentage]).nullable(),
            }),
          )
          .min(1),
        ...referenceFields,
        calculated: z.literal(true).optional(),
      })
      .nullable(),
    temperature: limitsSchema,
    pressure: limitsSchema,
    /** Paso desde la capa de fuera. `width` es lo que mide un paso gradual. */
    outerEdge: z.strictObject({
      kind: z.enum(['sharp', 'gradual']),
      width: measurementSchema,
      ...referenceFields,
    }),
  })
  .refine(
    ({ flows, material, state }) =>
      !flows || !(SOLID_MATERIALS.includes(material) || (state && SOLID_STATES.includes(state.id))),
    { path: ['flows'], message: 'Una capa sólida no fluye' },
  )
  .refine(({ outerEdge: { kind, width } }) => kind === 'gradual' || width.value === null, {
    path: ['outerEdge', 'width'],
    message: 'Un límite nítido no tiene anchura',
  });

const layerSchema = z.strictObject({
  id: z.enum(LAYER_IDS),
  properties: z.record(z.enum(LAYER_PROPERTY_KEYS), measurementSchema),
  /** Solo en los astros con el corte detallado. */
  interior: interiorSchema.optional(),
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
export type Layer = z.infer<typeof layerSchema>;
export type LayerInterior = z.infer<typeof interiorSchema>;
export type LayerMaterial = (typeof MATERIALS)[number];
export type LayerState = (typeof STATES)[number];
export type Substance = (typeof SUBSTANCES)[number];
export type ReferencePlane = (typeof REFERENCE_PLANES)[number];

/** Valida los datos de un astro. Lanza un error que indica el astro y cada campo incorrecto. */
export function parseBody(data: unknown, name: string): Body {
  const result = bodySchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Datos no válidos en "${name}":\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
