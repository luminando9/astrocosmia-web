import type { Locale } from '../../i18n';
import type { Colour, Fidelity } from '../../surface/places/place';
import type { ProfileData } from '../profile';
import type { Body, LayerId } from '../../schema/body';
import type { InsideLook } from '../../journey/inside';
import type { Certainty, JourneyTable } from '../../journey/journey';

/** Nombres de las capas que no son nubes. */
export type Region = 'stratosphere' | 'troposphere';
export type CloudId = 'ammonia' | 'hydrosulfide' | 'water' | 'thinMethane' | 'methaneHaze' | 'deepHaze';

/** Una capa de nubes o de bruma. Su altura sale de estudios; su aspecto es inventado. */
export interface CloudLayer {
  id: CloudId;
  /** Presiones, en bar, entre las que se dibuja. */
  top: number;
  base: number;
  /** Parte del cielo que cubre, de 0 a 1. */
  cover: number;
  /** Cuánto tapa: a 1, unos kilómetros de nube son opacos. */
  density: number;
  /** Kilómetros que mide el dibujo de las nubes antes de repetirse, y cuánto se estira de este a oeste. */
  size: number;
  stretch: number;
  /** De 0, un velo liso, a 1, nubes con bultos. */
  relief: number;
  light: Colour;
  shade: Colour;
}

/** El aire sin nubes: arriba es casi negro y con la profundidad toma su color y se oscurece. */
export interface AirColours {
  high: Colour;
  horizon: Colour;
  deep: Colour;
  /** Presión, en bar, a la que el cielo ya tiene su color. */
  thick: number;
  /** Kilómetros a los que la bruma tapa dos tercios de lo que hay detrás. */
  hazeLength: number;
}

/** Lo que se cuenta de una capa del interior. */
export interface DeepLayer {
  certainty: Certainty;
  look: InsideLook;
}

/** Del final de las medidas al centro del planeta. */
export interface Deep {
  layers: Body['layers'];
  table: JourneyTable;
  /** Una entrada por cada capa de `layers`. */
  about: Partial<Record<LayerId, DeepLayer>>;
  /** Número del dibujo de los materiales en el corte de la ficha. */
  seed: number;
  /** Más cerca del centro que estos kilómetros, los modelos no coinciden en lo que hay. */
  disputedCore?: number;
  /** De dónde salen las cifras, y dónde se comparan los modelos. */
  source: { name: string; url: string };
  comparison: { name: string; url: string };
}

export interface DeepTexts {
  /** Dónde dejó de transmitir la sonda, en el corte y en la regla de alturas. */
  probeEnd: string;
  /** Una frase por capa sobre lo que no está claro. */
  debate: Partial<Record<LayerId, string>>;
  /** Lo mismo, dentro de `disputedCore`. */
  coreDebate?: string;
  /** Al llegar al centro. */
  centreTitle: string;
  centre: readonly string[];
}

export interface DescentTexts {
  title: string;
  description: string;
  sceneLabel: string;
  back: string;
  notice: string;
  /** Qué se explica al llegar abajo. */
  end: string;
  about: readonly string[];
  /** Un texto por cada fuente, en el mismo orden. */
  sources: readonly string[];
  licence: string;
  deep?: DeepTexts;
}

/** Todo lo que define un descenso. Añadir otro es escribir un archivo como jupiter.ts. */
export interface Planet {
  fidelity: Fidelity;
  /** Dónde se tomaron las medidas: grados de latitud, norte positivo. */
  latitude: number;
  /** Longitud este, de 0 a 360, en el sistema III. Null si está pendiente de verificar. */
  longitude: number | null;
  /** Decimales con que se saben las dos. */
  decimals: 0 | 1;
  profile: ProfileData;
  /** La tabla no son lecturas sueltas, sino una curva ajustada a ellas. */
  fitted?: true;
  /** Masa de la sonda entre su superficie de frenado, kg/m². */
  dragLoad: number;
  /** Presión, en bar, a la que empieza cada modo, y velocidad de caída en el Realista, en m/s. */
  start: { explore: number; realistic: number; speed: number };
  clouds: readonly CloudLayer[];
  air: AirColours;
  /** Altura del Sol sobre el horizonte y diámetro con que se ve, en grados. */
  sun: { azimuth: number; height: number; size: number; colour: Colour };
  /** Si se puede seguir hasta el centro. */
  deep?: Deep;
  sources: readonly string[];
  terms: readonly { name: string; url: string }[];
  texts: Record<Locale, DescentTexts>;
}

/** Nombre de la capa en la que se está a esa presión. Entre nubes, la región general. */
export function layerAt({ clouds }: Planet, tropopause: number, pressure: number): CloudId | Region {
  const cloud = clouds.find(({ top, base }) => pressure >= top && pressure <= base);
  if (cloud) return cloud.id;
  return pressure < tropopause ? 'stratosphere' : 'troposphere';
}
