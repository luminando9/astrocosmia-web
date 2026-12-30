import type { BodyId } from '../data';
import type { IMAGE_SOURCES } from '../data/sources';
import type {
  Confidence,
  LayerId,
  LayerPropertyKey,
  LayerState,
  PropertyKey,
  ReferencePlane,
  Substance,
} from '../schema/body';

/** Textos propios de un astro. */
export interface BodyTexts<Id extends BodyId = BodyId> {
  name: string;
  sceneLabel: string;
  scaleNote: string;
  /** Aclaración sobre el corte interior, si hace falta. */
  layersNote?: string;
  /** Aclaración sobre los datos de una capa en el corte detallado. */
  interiorNotes?: Partial<Record<LayerId, string>>;
  /** Nombre más preciso de una propiedad en este astro. */
  properties?: Partial<Record<PropertyKey, string>>;
  /** Nombre más preciso de una propiedad en una capa concreta. */
  layerProperties: Partial<Record<LayerId, Partial<Record<LayerPropertyKey, string>>>>;
  imagesNote: string;
  /** Partes de la superficie que ninguna foto del mapa enseña. */
  unseenArea?: string;
  /** Aclaración sobre las imágenes de sus satélites. */
  satellitesNote?: string;
  images: Record<keyof (typeof IMAGE_SOURCES)[Id], string>;
}

/** Si a un idioma le falta un texto, TypeScript lo señala. */
export interface Translation {
  languageName: string;
  description: string;
  home: {
    title: string;
    introduction: string;
    introductionLabel: string;
    startExploring: string;
    closeIntroduction: string;
  };
  author: {
    by: string;
    github: string;
    linkedin: string;
    credits: string;
  };
  chooseLanguage: string;
  /** Nombre del árbol de astros. */
  navigation: string;
  toggleNavigation: string;
  dwarfPlanet: string;
  /** Título de los créditos de los satélites. */
  moons: string;
  sceneHint: string;
  sceneLoading: string;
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
  imagesTitle: string;
  /** Etiqueta de `unseenArea`. */
  unseenArea: string;
  /** Aviso si a la superficie se le ha añadido un grano inventado, y su explicación. */
  approximateSurface: string;
  approximateSurfaceNote: string;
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
  interior: InteriorTexts;
}

/** Textos del corte detallado. */
export interface InteriorTexts {
  notice: string;
  /** Aviso si el astro se dibuja con una sola capa. */
  estimated: string;
  hint: string;
  composition: string;
  state: string;
  temperature: string;
  pressure: string;
  depth: string;
  depthNote: string;
  /** Confianza de la capa: la más baja de sus datos. */
  confidence: string;
  top: string;
  bottom: string;
  /** Los porcentajes de la composición son de la masa. */
  byMass: string;
  edge: string;
  sharp: string;
  gradual: string;
  edgeWidth: string;
  close: string;
  quality: string;
  low: string;
  high: string;
  magnified: string;
  states: Record<LayerState, string>;
  substances: Record<Substance, string>;
}
