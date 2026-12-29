import type { BodyId, SatelliteId } from '../data';
import type { IMAGE_SOURCES } from '../data/sources';
import type {
  Confidence,
  LayerId,
  LayerPropertyKey,
  PropertyKey,
  ReferencePlane,
} from '../schema/body';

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
  /** Aclaración sobre las imágenes de los satélites sin ficha. */
  satellitesNote?: string;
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
  noMoons: string;
  moonsHint: string;
  /** Nombre de la lista de casillas para los lectores de pantalla. */
  moonList: string;
  openMoon: string;
  scale: string;
  visualScale: string;
  realScale: string;
  visualScaleNote: string;
  realScaleNote: string;
  pause: string;
  resume: string;
  /** Nombres de los satélites sin ficha. */
  satellites: Record<SatelliteId, string>;
  satelliteImages: Record<SatelliteId, string>;
  jplImagePolicy: string;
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
  eccentricity: string;
  inclination: Record<ReferencePlane, string>;
  layersTitle: string;
  layers: Record<LayerId, string>;
  layerProperties: Record<LayerPropertyKey, string>;
}
