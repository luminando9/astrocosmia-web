import type { CloudId, Region } from '../descent/planets/planet';
import type { PlanetId } from '../descent/planets/load';
import { DEFAULT_LOCALE, type Locale } from './index';

/** Textos comunes de las páginas de descenso. Los de cada planeta están en src/descent/planets. */
export interface DescentPageTexts {
  /** Botón de la ficha del planeta que lleva a esta página. */
  enter: string;
  loading: string;
  start: string;
  resume: string;
  pause: string;
  controls: string;
  mode: string;
  modes: Record<'explore' | 'realistic', { name: string; meaning: string; keys: readonly string[]; touch: readonly string[] }>;
  /** Significado de «Parcial» en estas páginas. */
  fidelity: string;
  panel: string;
  altitude: string;
  /** Desde dónde se cuenta la altitud. */
  altitudeNote: string;
  pressure: string;
  temperature: string;
  speed: string;
  falling: string;
  rising: string;
  still: string;
  layer: string;
  wind: string;
  elapsed: string;
  source: Record<'measured' | 'fitted' | 'modelled', string>;
  layers: Record<CloudId | Region, string>;
  /** Detrás del nombre de una nube. */
  layerNote: string;
  up: string;
  down: string;
  stop: string;
  pace: string;
  timeRate: string;
  endTitle: string;
  restart: string;
  gauge: string;
  sun: { title: string; text: string; source: string };
}

export const descentTexts: Record<Locale, DescentPageTexts> = {
  es: {
    enter: 'Descender a la atmósfera',
    loading: 'Preparando las nubes…',
    start: 'Descender',
    resume: 'Seguir',
    pause: 'Pausa',
    controls: 'Controles',
    mode: 'Modo',
    modes: {
      explore: {
        name: 'Exploración',
        meaning: 'Subes, bajas y te paras cuando quieras.',
        keys: ['Espacio: subir', 'C: bajar', 'X: parar', 'Rueda, + y −: cambiar la velocidad', 'W A S D: moverse de lado', 'Arrastrar o flechas: mirar', 'P o Escape: pausa'],
        touch: ['Botones de abajo: subir, parar y bajar', 'Deslizador: velocidad', 'Arrastrar por la pantalla: mirar'],
      },
      realistic: {
        name: 'Realista',
        meaning: 'Una sonda con paracaídas cae por su peso y el aire la frena.',
        keys: ['1, 2 y 3: velocidad del tiempo', 'Arrastrar o flechas: mirar', 'P o Escape: pausa'],
        touch: ['Botones de abajo: velocidad del tiempo', 'Arrastrar por la pantalla: mirar'],
      },
    },
    fidelity: 'Hay medidas de la presión y la temperatura, pero no imágenes desde dentro: las nubes son inventadas.',
    panel: 'Datos del descenso',
    altitude: 'Altitud',
    altitudeNote: 'desde el nivel de 1 bar',
    pressure: 'Presión',
    temperature: 'Temperatura',
    speed: 'Velocidad',
    falling: 'bajando',
    rising: 'subiendo',
    still: 'parado',
    layer: 'Capa',
    wind: 'Viento medido',
    elapsed: 'Tiempo de caída',
    source: { measured: 'Medido', fitted: 'Ajustado a medidas', modelled: 'Modelado' },
    layers: {
      stratosphere: 'Estratosfera',
      troposphere: 'Troposfera, fuera de las nubes',
      ammonia: 'Nubes de amoníaco',
      hydrosulfide: 'Nubes de hidrosulfuro de amonio',
      water: 'Nubes de agua',
      thinMethane: 'Nubes finas de hielo de metano',
      methaneHaze: 'Bruma y hielo de metano',
      deepHaze: 'Capa profunda de bruma',
    },
    layerNote: 'según modelos',
    up: 'Subir',
    down: 'Bajar',
    stop: 'Parar',
    pace: 'Velocidad',
    timeRate: 'Tiempo',
    endTitle: 'Fin del descenso',
    restart: 'Volver arriba',
    gauge: 'Altura en la atmósfera',
    sun: {
      title: '¿Se puede explorar su superficie?',
      text: 'No. El Sol no tiene suelo: es una bola de plasma, un gas muy caliente con carga eléctrica. Lo que llamamos superficie es la fotosfera, la capa que vemos desde la Tierra, a unos 5500 °C.',
      source: 'Fuente: NASA',
    },
  },
  en: {
    enter: 'Descend into the atmosphere',
    loading: 'Preparing the clouds…',
    start: 'Descend',
    resume: 'Continue',
    pause: 'Pause',
    controls: 'Controls',
    mode: 'Mode',
    modes: {
      explore: {
        name: 'Exploration',
        meaning: 'Go up, go down and stop whenever you like.',
        keys: ['Space: go up', 'C: go down', 'X: stop', 'Wheel, + and −: change the speed', 'W A S D: move sideways', 'Drag or arrow keys: look around', 'P or Escape: pause'],
        touch: ['Buttons at the bottom: go up, stop and go down', 'Slider: speed', 'Drag across the screen: look around'],
      },
      realistic: {
        name: 'Realistic',
        meaning: 'A probe with a parachute falls under its weight and the air slows it down.',
        keys: ['1, 2 and 3: speed of time', 'Drag or arrow keys: look around', 'P or Escape: pause'],
        touch: ['Buttons at the bottom: speed of time', 'Drag across the screen: look around'],
      },
    },
    fidelity: 'There are measurements of pressure and temperature, but no images from inside: the clouds are invented.',
    panel: 'Descent data',
    altitude: 'Altitude',
    altitudeNote: 'from the 1 bar level',
    pressure: 'Pressure',
    temperature: 'Temperature',
    speed: 'Speed',
    falling: 'going down',
    rising: 'going up',
    still: 'stopped',
    layer: 'Layer',
    wind: 'Measured wind',
    elapsed: 'Time falling',
    source: { measured: 'Measured', fitted: 'Fitted to measurements', modelled: 'Modelled' },
    layers: {
      stratosphere: 'Stratosphere',
      troposphere: 'Troposphere, outside the clouds',
      ammonia: 'Ammonia clouds',
      hydrosulfide: 'Ammonium hydrosulfide clouds',
      water: 'Water clouds',
      thinMethane: 'Thin methane ice clouds',
      methaneHaze: 'Haze and methane ice',
      deepHaze: 'Deep haze layer',
    },
    layerNote: 'according to models',
    up: 'Up',
    down: 'Down',
    stop: 'Stop',
    pace: 'Speed',
    timeRate: 'Time',
    endTitle: 'End of the descent',
    restart: 'Back to the top',
    gauge: 'Height in the atmosphere',
    sun: {
      title: 'Can its surface be explored?',
      text: 'No. The Sun has no ground: it is a ball of plasma, a very hot gas with an electric charge. What we call its surface is the photosphere, the layer we see from Earth, at about 5,500 °C.',
      source: 'Source: NASA',
    },
  },
  fr: {
    enter: 'Descendre dans l’atmosphère',
    loading: 'Préparation des nuages…',
    start: 'Descendre',
    resume: 'Continuer',
    pause: 'Pause',
    controls: 'Commandes',
    mode: 'Mode',
    modes: {
      explore: {
        name: 'Exploration',
        meaning: 'Montez, descendez et arrêtez-vous quand vous voulez.',
        keys: ['Espace : monter', 'C : descendre', 'X : s’arrêter', 'Molette, + et − : changer la vitesse', 'Z Q S D (W A S D sur un clavier QWERTY) : se déplacer sur le côté', 'Glisser ou flèches : regarder', 'P ou Échap : pause'],
        touch: ['Boutons du bas : monter, s’arrêter et descendre', 'Curseur : vitesse', 'Glisser sur l’écran : regarder'],
      },
      realistic: {
        name: 'Réaliste',
        meaning: 'Une sonde avec parachute tombe sous son poids et l’air la freine.',
        keys: ['1, 2 et 3 : vitesse du temps', 'Glisser ou flèches : regarder', 'P ou Échap : pause'],
        touch: ['Boutons du bas : vitesse du temps', 'Glisser sur l’écran : regarder'],
      },
    },
    fidelity: 'Il existe des mesures de la pression et de la température, mais pas d’images de l’intérieur : les nuages sont inventés.',
    panel: 'Données de la descente',
    altitude: 'Altitude',
    altitudeNote: 'depuis le niveau de 1 bar',
    pressure: 'Pression',
    temperature: 'Température',
    speed: 'Vitesse',
    falling: 'en descente',
    rising: 'en montée',
    still: 'à l’arrêt',
    layer: 'Couche',
    wind: 'Vent mesuré',
    elapsed: 'Temps de chute',
    source: { measured: 'Mesuré', fitted: 'Ajusté aux mesures', modelled: 'Modélisé' },
    layers: {
      stratosphere: 'Stratosphère',
      troposphere: 'Troposphère, hors des nuages',
      ammonia: 'Nuages d’ammoniac',
      hydrosulfide: 'Nuages d’hydrosulfure d’ammonium',
      water: 'Nuages d’eau',
      thinMethane: 'Fins nuages de glace de méthane',
      methaneHaze: 'Brume et glace de méthane',
      deepHaze: 'Couche profonde de brume',
    },
    layerNote: 'selon des modèles',
    up: 'Monter',
    down: 'Descendre',
    stop: 'Arrêter',
    pace: 'Vitesse',
    timeRate: 'Temps',
    endTitle: 'Fin de la descente',
    restart: 'Revenir en haut',
    gauge: 'Hauteur dans l’atmosphère',
    sun: {
      title: 'Peut-on explorer sa surface ?',
      text: 'Non. Le Soleil n’a pas de sol : c’est une boule de plasma, un gaz très chaud chargé électriquement. Ce que nous appelons sa surface est la photosphère, la couche que nous voyons depuis la Terre, à environ 5 500 °C.',
      source: 'Source : NASA',
    },
  },
};

export const SUN_SOURCE = 'https://science.nasa.gov/sun/facts/';

export function descentUrl(locale: Locale, planet: PlanetId): string {
  return `${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/${planet}/descent/`;
}
