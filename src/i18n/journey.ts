import type { Certainty } from '../journey/journey';
import type { CentreId } from '../descent/planets/load';
import { siteUrl } from '../url';
import { DEFAULT_LOCALE, type Locale } from './index';

/** Textos comunes del viaje al centro de un astro. Los de cada uno están junto a sus datos. */
export interface JourneyTexts {
  /** Distintivo que está siempre a la vista. */
  certainty: string;
  /** Lo medido se explica en cada planeta. */
  levels: Record<Certainty, { name: string; meaning: string }> & { measured: string };
  /** Debajo de las medidas y antes del interior. */
  ownCalculation: string;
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
  star: string;
  cut: string;
  onward: string;
  comparison: string;
  summary: { layer: string; depth: string; pressure: string; temperature: string };
  /** Encima de la tabla del final. */
  passed: string;
  /** Lo que se sabe de una capa entera cuando la tabla no da el dato en cada punto. */
  between: (top: string, bottom: string) => string;
  throughout: (value: string) => string;
  atTop: (top: string) => string;
  average: (value: string) => string;
  /** En un astro rocoso, en lugar de los textos de los descensos. */
  rocky: { enter: string; loading: string; fidelity: string };
  back: string;
}

export const journeyTexts: Record<Locale, JourneyTexts> = {
  es: {
    certainty: 'Certeza',
    levels: {
      measured: 'Medido',
      model: { name: 'Modelo científico', meaning: 'Cifras calculadas en un estudio publicado, no medidas.' },
      hypothesis: { name: 'Hipótesis', meaning: 'Hay modelos sin esta capa que también encajan con las medidas.' },
    },
    ownCalculation: 'Cálculo propio de este sitio, sin revisar, a partir de la fuente.',
    source: 'Fuente',
    warning: 'Más abajo, ninguna nave resistiría. El viaje continúa como simulación.',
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
    star: 'Estrella',
    cut: 'Corte del astro, con la superficie arriba, el centro abajo y tu posición',
    onward: 'Seguir hasta el centro',
    comparison: 'Comparación de modelos',
    summary: { layer: 'Capa', depth: 'Empieza a', pressure: 'Presión', temperature: 'Temperatura' },
    passed: 'Lo que has atravesado',
    between: (top, bottom) => `entre ${top} y ${bottom} en esta capa`,
    throughout: (value) => `${value} en toda la capa`,
    atTop: (top) => `${top} al empezar la capa`,
    average: (value) => `${value} de media en la capa`,
    rocky: {
      enter: 'Viajar al centro',
      loading: 'Preparando el viaje…',
      fidelity: 'La presión y la densidad se deducen de las ondas de los terremotos. Nadie ha visto el interior: la imagen es inventada.',
    },
    back: 'Volver al planeta',
  },
  en: {
    certainty: 'Certainty',
    levels: {
      measured: 'Measured',
      model: { name: 'Scientific model', meaning: 'Figures calculated in a published study, not measured.' },
      hypothesis: { name: 'Hypothesis', meaning: 'Some models without this layer also fit the measurements.' },
    },
    ownCalculation: 'Our own calculation, not reviewed, based on the source.',
    source: 'Source',
    warning: 'Farther down, no spacecraft would survive. The journey continues as a simulation.',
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
    star: 'Star',
    cut: 'Section of the body, with the surface at the top, the centre at the bottom and your position',
    onward: 'Continue to the centre',
    comparison: 'Comparison of models',
    summary: { layer: 'Layer', depth: 'Starts at', pressure: 'Pressure', temperature: 'Temperature' },
    passed: 'What you have crossed',
    between: (top, bottom) => `between ${top} and ${bottom} in this layer`,
    throughout: (value) => `${value} throughout the layer`,
    atTop: (top) => `${top} at the top of the layer`,
    average: (value) => `${value} on average in the layer`,
    rocky: {
      enter: 'Travel to the centre',
      loading: 'Preparing the journey…',
      fidelity: 'Pressure and density are deduced from earthquake waves. Nobody has seen the interior: the image is invented.',
    },
    back: 'Back to the planet',
  },
  fr: {
    certainty: 'Certitude',
    levels: {
      measured: 'Mesuré',
      model: { name: 'Modèle scientifique', meaning: 'Chiffres calculés dans une étude publiée, non mesurés.' },
      hypothesis: { name: 'Hypothèse', meaning: 'Des modèles sans cette couche correspondent aussi aux mesures.' },
    },
    ownCalculation: 'Calcul propre à ce site, non relu, à partir de la source.',
    source: 'Source',
    warning: 'Plus bas, aucun engin ne résisterait. Le voyage continue sous forme de simulation.',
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
    star: 'Étoile',
    cut: 'Coupe de l’astre, avec la surface en haut, le centre en bas et votre position',
    onward: 'Continuer jusqu’au centre',
    comparison: 'Comparaison de modèles',
    summary: { layer: 'Couche', depth: 'Commence à', pressure: 'Pression', temperature: 'Température' },
    passed: 'Ce que vous avez traversé',
    between: (top, bottom) => `entre ${top} et ${bottom} dans cette couche`,
    throughout: (value) => `${value} dans toute la couche`,
    atTop: (top) => `${top} au début de la couche`,
    average: (value) => `${value} en moyenne dans la couche`,
    rocky: {
      enter: 'Voyager au centre',
      loading: 'Préparation du voyage…',
      fidelity: 'La pression et la densité se déduisent des ondes des séismes. Personne n’a vu l’intérieur : l’image est inventée.',
    },
    back: 'Retour à la planète',
  },
};

export const centreUrl = (locale: Locale, body: CentreId): string => siteUrl(`${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/${body}/centre/`);
