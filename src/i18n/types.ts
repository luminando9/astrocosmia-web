import type { BodyId } from '../data';
import type { IMAGE_SOURCES } from '../data/sources';
import type { Confidence, LayerId, LayerPropertyKey, PropertyKey } from '../schema/body';

/** Textos propios de un astro. */
export interface BodyTexts<Id extends BodyId = BodyId> {
  name: string;
  sceneLabel: string;
  scaleNote: string;
  /** Aclaración sobre el corte interior, si hace falta. */
  layersNote?: string;
  /** Nombre más preciso de una propiedad en este astro. */
  properties?: Partial<Record<PropertyKey, string>>;
  /** Nombre más preciso de una propiedad en una capa concreta. */
  layerProperties: Partial<Record<LayerId, Partial<Record<LayerPropertyKey, string>>>>;
  imagesNote: string;
  images: Record<keyof (typeof IMAGE_SOURCES)[Id], string>;
}

/** Si a un idioma le falta un texto, TypeScript lo señala. */
export interface Translation {
  languageName: string;
  description: string;
  chooseLanguage: string;
  chooseBody: string;
  /** Nombre del desplegable de cada planeta. */
  moons: string;
  sceneHint: string;
  axisHint: string;
  /** Sustituye a `axisHint` si la inclinación del eje está pendiente de verificar. */
  uprightAxisHint: string;
  sceneError: string;
  showInterior: string;
  showMoons: string;
  /** Qué es real y qué no en la vista de los satélites. */
  moonsHint: string;
  imagesTitle: string;
  pending: string;
  uncertaintyUnknown: string;
  calculated: string;
  calculatedFrom: string;
  source: string;
  checkedOn: string;
  confidenceLabel: string;
  confidence: Record<Confidence, string>;
  bodies: { [Id in BodyId]: BodyTexts<Id> };
  properties: Record<PropertyKey, string>;
  layersTitle: string;
  layers: Record<LayerId, string>;
  layerProperties: Record<LayerPropertyKey, string>;
}
