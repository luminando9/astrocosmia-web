import type { DistanceInfo } from '../distance';
import type { StoneSettings } from '../stones';
import type { TerrainInfo } from '../terrain';
import type { Bounds } from '../walk';
import type { Locale } from '../../i18n';

export type Colour = readonly [number, number, number];

/**
 * Cuánto hay de medido en lo que se ve a tamaño de persona.
 * - measured: relieve medido desde órbita con detalle de pocos metros.
 * - partial: hay datos, pero no bastan para caminar.
 * - recreated: el relieve es inventado a partir de lo que se sabe del astro.
 */
export type Fidelity = 'measured' | 'partial' | 'recreated';

export const GROUND_KINDS = ['fine', 'coarse', 'rock'] as const;
export type GroundKind = (typeof GROUND_KINDS)[number];

export interface GroundSettings {
  /**
   * Cómo se reparten los materiales de cerca. `slabs`: arena, grava y placas de roca con grietas.
   * `regolith`: polvo y terrones, con cráteres pequeños. `desert`: tierra y grava, y roca en las paredes.
   * `ice`: hielo donde la foto es clara y en las cuestas, y escarcha o polvo en el resto.
   */
  pattern: 'slabs' | 'regolith' | 'desert' | 'ice';
  /** Tono medio de cada textura, el mismo que en el script que la prepara, y repeticiones por metro. */
  kinds: Record<GroundKind, { colour: Colour; scale: number; texture: string; relief: string }>;
  /** Tono que se da a la foto, si es en gris: de más oscuro a más claro, con el brillo al que corresponde. */
  tones: readonly [Tone, Tone, Tone, Tone];
  /** Brillo que se da al relieve lejano donde no hay foto. */
  distantTone: number;
}

export interface Tone {
  at: number;
  colour: Colour;
}

/** Cielo con aire o polvo. Sin él, es negro y no hay bruma. */
export interface HazySky {
  horizon: Colour;
  middle: Colour;
  high: Colour;
  nearSun: Colour;
  /** Metros a los que la bruma tapa dos tercios de lo que hay detrás. */
  hazeLength: number;
  /** Las nubes tapan el sol: no se ve el disco. */
  overcast?: true;
  /** Hasta dónde llega el resplandor del sol: el coseno del ángulo donde empieza. Si falta, 0,35. */
  glow?: number;
  /** Cuánto cielo tapan unas nubes altas y dispersas, de 0 a 1. Son ilustrativas. */
  clouds?: number;
}

export interface LightSettings {
  /** De dónde viene el sol, en grados desde el norte hacia el este, y su altura sobre el horizonte. */
  azimuth: number;
  height: number;
  /** Diámetro con que se ve, en grados. */
  sunSize: number;
  colour: Colour;
  strength: number;
  /** La luz que llega del cielo y la que devuelve el suelo. */
  fill: { sky: Colour; ground: Colour; strength: number };
  /** Desenfoque del borde de las sombras y cuánto oscurecen, de 0 a 1. */
  shadow: { blur: number; darkness: number };
}

/** Un astro que se ve en el cielo, iluminado por el mismo sol. */
export interface SkyBody {
  azimuth: number;
  height: number;
  /** Diámetro con que se ve, en grados. */
  size: number;
  texture: string;
  /** Cuánto se aclara su mapa. Sin decirlo, 7: lo justo para uno oscuro o casi en sombra. */
  brightness?: number;
  /** Latitud desde la que se mira, si el eje del astro es paralelo al de este: lo inclina como se vería. */
  latitude?: number;
}

/** Parte del horizonte que ocupa una foto, en grados: azimut del borde izquierdo (0 es el norte), ancho y alturas. */
export interface PhotoFrame {
  left: number;
  width: number;
  top: number;
  bottom: number;
}

/** Un sitio desde el que una misión tomó una foto que se puede abrir a su alrededor. */
export interface Stop {
  x: number;
  z: number;
  frame: PhotoFrame;
  /** De izquierda a derecha, todas del mismo ancho. */
  images: { low: readonly string[]; high: readonly string[] };
  source: string;
}

export interface StopTexts {
  name: string;
  /** Fecha, día de la misión, cámara y crédito. */
  facts: readonly (readonly [label: string, value: string])[];
  /** Siempre a la vista: qué es original, si se ajustó el color y qué falta. */
  notice: string;
  about: string;
}

export interface PlaceTexts {
  title: string;
  description: string;
  sceneLabel: string;
  back: string;
  /** Aviso permanente sobre los datos. */
  notice: string;
  /** Párrafos de «Fuentes y licencias»: lugar, resolución, qué está recreado, luz y cielo. */
  about: readonly string[];
  /** Un texto por cada fuente, en el mismo orden. */
  sources: readonly string[];
  licence: string;
  /** Uno por parada, en el mismo orden. */
  stops: readonly StopTexts[];
}

/** Un nombre de la UAI, con su número en https://planetarynames.wr.usgs.gov/Feature/. */
export interface OfficialName {
  name: string;
  id: number;
  /** El sitio no está dentro, sino cerca. */
  near?: true;
}

/** Dónde está el lugar y con qué margen se sabe. */
export interface PlaceLocation {
  /** Nombres oficiales. Null si ninguno cubre el sitio. En la Tierra no hay: usa `earth`. */
  region: OfficialName | null;
  feature: OfficialName | null;
  earth?: Record<Locale, { continent: string; country: string; region: string }>;
  /** El nombre propio del título se usa mucho, pero la UAI no lo ha aprobado. */
  informal?: string;
  /**
   * Metros que puede estar movido el sitio en el mapa del astro. `published`: lo dice la fuente de los datos.
   * `estimated`: estimación propia; el README explica cada una.
   */
  margin: { metres: number; basis: 'published' | 'estimated' };
  /** Desde dónde se cuentan las alturas del relieve, y a cuántos metros se redondean. */
  altitude: { from: 'sea' | 'mola' | 'ellipsoid' | 'start' | { radius: number }; step: 1 | 10 | 100 };
  /** Cómo se pasa de metros a grados. Sin decirlo, como en una esfera. */
  shape?: 'cylindrical' | 'ellipsoid' | 'globe';
  /** Fobos y Deimos: metros del centro del astro al sitio, según el modelo de su forma. */
  siteRadius?: number;
}

/** Todo lo que define un lugar. Añadir uno es escribir un archivo como mars.ts o moon.ts. */
export interface Place {
  fidelity: Fidelity;
  /** m/s², de src/data. */
  gravity: number;
  /** Con tan poca gravedad que no se puede caminar, se vuela despacio. */
  movement?: 'fly';
  /** Radio del astro en metros: decide cuánto baja lo lejano. */
  radius: number;
  terrain: TerrainInfo & {
    heights: string;
    walkable: Bounds;
    start: { x: number; z: number };
    /** Coordenadas del centro de la zona transitable, no del origen de la escena. */
    centre: { latitude: number; longitude: number };
    /** La vertical del sitio, si no es la de una esfera. */
    up?: { latitude: number; longitude: number };
    /** Día en que se consultaron las fuentes. */
    checked: string;
  };
  location: PlaceLocation;
  distance: DistanceInfo & { heights: string };
  photo: {
    whole: string;
    /** Mapa vectorial rasterizado para los destinos terrestres. */
    mapped?: boolean;
    /** Las fotos son en color y se ven tal cual. Si no, son grises y su color sale de `ground.tones`. */
    colour?: true;
    closer: { url: string; minX: number; minZ: number; size: number };
    /** La de los alrededores, si la hay. Fuera de ella, un solo tono. */
    far?: { url: string; minX: number; minZ: number; width: number; depth: number };
  };
  /** Hacia dónde se mira al empezar, en radianes: con yaw 0, al norte; aumenta hacia el oeste. */
  view: { yaw: number; pitch: number };
  ground: GroundSettings;
  stones: StoneSettings & { map: string; colours: { light: Colour; dark: Colour } };
  light: LightSettings;
  sky: HazySky | null;
  bodies: readonly SkyBody[];
  stops: readonly Stop[];
  sources: readonly string[];
  /** Condiciones de uso: nombre y dirección. */
  terms: readonly { name: string; url: string }[];
  texts: Record<Locale, PlaceTexts>;
}
