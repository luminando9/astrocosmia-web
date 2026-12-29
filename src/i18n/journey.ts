import type { Certainty } from '../journey/journey';
import type { Locale } from './index';

/** Textos comunes del viaje al centro de un astro. Los de cada uno están junto a sus datos. */
export interface JourneyTexts {
  /** Distintivo que está siempre a la vista. */
  certainty: string;
  levels: Record<Certainty | 'measured', { name: string; meaning: string }>;
  source: string;
  warning: string;
  toCentre: string;
  density: string;
  state: string;
  gas: string;
  /** En un paso gradual. */
  towards: (layer: string) => string;
  acceleration: string;
  next: string;
  previous: string;
  keys: readonly string[];
  touch: string;
  /** Debajo de la imagen, en el interior. */
  notice: string;
  reality: string;
  cut: string;
  onward: string;
  comparison: string;
  summary: { layer: string; depth: string; pressure: string; temperature: string };
  /** Encima de la tabla del final. */
  passed: string;
  back: string;
}

export const journeyTexts: Record<Locale, JourneyTexts> = {
  es: {
    certainty: 'Certeza',
    levels: {
      measured: { name: 'Medido', meaning: 'Curva ajustada a las medidas de una sonda.' },
      model: { name: 'Modelo científico', meaning: 'Cifras calculadas en un estudio publicado, no medidas.' },
      hypothesis: { name: 'Hipótesis', meaning: 'Hay modelos sin esta capa que también encajan con las medidas.' },
    },
    source: 'Fuente',
    warning: 'Ninguna nave resistiría aquí. El viaje continúa como simulación.',
    toCentre: 'Hasta el centro',
    density: 'Densidad',
    state: 'Estado',
    gas: 'Gas',
    towards: (layer) => `paso gradual: ${layer}`,
    acceleration: 'Aceleración',
    next: 'Capa siguiente',
    previous: 'Capa anterior',
    keys: ['N y B: capa siguiente y anterior'],
    touch: 'Capa siguiente y anterior: saltar de capa',
    notice: 'Imagen ilustrativa: en la realidad no se vería casi nada.',
    reality: 'En la realidad no se vería casi nada. La luz del Sol no llega tan abajo y, en el laboratorio, el hidrógeno muy comprimido se vuelve opaco y después brilla como un metal. Los colores, las formas, las gotas y las motas de esta parte son ilustrativos.',
    cut: 'Corte del planeta, con la superficie arriba, el centro abajo y tu posición',
    onward: 'Seguir hasta el centro',
    comparison: 'Comparación de modelos',
    summary: { layer: 'Capa', depth: 'Empieza a', pressure: 'Presión', temperature: 'Temperatura' },
    passed: 'Lo que has atravesado',
    back: 'Volver al planeta',
  },
  en: {
    certainty: 'Certainty',
    levels: {
      measured: { name: 'Measured', meaning: 'Curve fitted to the measurements of a probe.' },
      model: { name: 'Scientific model', meaning: 'Figures calculated in a published study, not measured.' },
      hypothesis: { name: 'Hypothesis', meaning: 'Some models without this layer also fit the measurements.' },
    },
    source: 'Source',
    warning: 'No spacecraft would survive here. The journey continues as a simulation.',
    toCentre: 'Way to the centre',
    density: 'Density',
    state: 'State',
    gas: 'Gas',
    towards: (layer) => `gradual change: ${layer}`,
    acceleration: 'Acceleration',
    next: 'Next layer',
    previous: 'Previous layer',
    keys: ['N and B: next and previous layer'],
    touch: 'Next and previous layer: jump between layers',
    notice: 'Illustrative image: in reality almost nothing would be visible.',
    reality: 'In reality almost nothing would be visible. Sunlight does not reach this far down and, in the laboratory, highly compressed hydrogen turns opaque and then shines like a metal. The colours, shapes, drops and specks in this part are illustrative.',
    cut: 'Section of the planet, with the surface at the top, the centre at the bottom and your position',
    onward: 'Continue to the centre',
    comparison: 'Comparison of models',
    summary: { layer: 'Layer', depth: 'Starts at', pressure: 'Pressure', temperature: 'Temperature' },
    passed: 'What you have crossed',
    back: 'Back to the planet',
  },
  fr: {
    certainty: 'Certitude',
    levels: {
      measured: { name: 'Mesuré', meaning: 'Courbe ajustée aux mesures d’une sonde.' },
      model: { name: 'Modèle scientifique', meaning: 'Chiffres calculés dans une étude publiée, non mesurés.' },
      hypothesis: { name: 'Hypothèse', meaning: 'Des modèles sans cette couche correspondent aussi aux mesures.' },
    },
    source: 'Source',
    warning: 'Aucun engin ne résisterait ici. Le voyage continue sous forme de simulation.',
    toCentre: 'Jusqu’au centre',
    density: 'Densité',
    state: 'État',
    gas: 'Gaz',
    towards: (layer) => `passage graduel : ${layer}`,
    acceleration: 'Accélération',
    next: 'Couche suivante',
    previous: 'Couche précédente',
    keys: ['N et B : couche suivante et précédente'],
    touch: 'Couche suivante et précédente : changer de couche',
    notice: 'Image illustrative : en réalité, on ne verrait presque rien.',
    reality: 'En réalité, on ne verrait presque rien. La lumière du Soleil n’arrive pas si bas et, en laboratoire, l’hydrogène très comprimé devient opaque puis brille comme un métal. Les couleurs, les formes, les gouttes et les grains de cette partie sont illustratifs.',
    cut: 'Coupe de la planète, avec la surface en haut, le centre en bas et votre position',
    onward: 'Continuer jusqu’au centre',
    comparison: 'Comparaison de modèles',
    summary: { layer: 'Couche', depth: 'Commence à', pressure: 'Pression', temperature: 'Température' },
    passed: 'Ce que vous avez traversé',
    back: 'Retour à la planète',
  },
};

/** El hidrógeno comprimido se vuelve opaco y luego refleja como un metal: experimento con deuterio. */
export const OPACITY_SOURCE = { name: 'Lawrence Livermore National Laboratory (2018)', url: 'https://lasers.llnl.gov/news/nif-reveals-how-hydrogen-becomes-metallic-giant-planets' };
