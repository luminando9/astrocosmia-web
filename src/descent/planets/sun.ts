import table from '../../assets/sun-centre/interior.json';
import sun from '../../data/sun.json';
import { translations, type Locale } from '../../i18n';
import { SUN_SOURCE } from '../../i18n/descent';
import type { Body } from '../../schema/body';
import type { CentreBody, JourneyPageTexts } from './planet';

const source = { name: 'B23 / SF-III · Herrera & Serenelli (2023)', url: 'https://doi.org/10.5281/zenodo.10822316' };
const citation = 'Standard Solar Models B23 / SF-III, MB22p · Y. Herrera & A. Serenelli (2023), Zenodo';
const comparison = { name: 'Basu & Antia (2004)', url: 'https://doi.org/10.1086/421110' };
const stable = { strata: 0, drops: 0, specks: 0, flow: 0, clear: 0.25 };

const copy = {
  es: {
    title: 'Viaje al centro del Sol', back: 'Volver al Sol', start: 'Fotosfera',
    model: 'La presión, la densidad y la temperatura se interpolan entre puntos del modelo solar B23, con la composición de Magg y otros (2022). Los modelos solares se contrastan con las oscilaciones del Sol.',
    reality: 'El plasma es opaco en el interior. Los colores y el movimiento ilustran cómo se transporta la energía.',
    warning: 'Desde la fotosfera seguimos un modelo. Ninguna sonda ha recorrido este camino.',
    centreTitle: 'Has llegado al centro del Sol',
    centre: 'A unos 15,6 millones de kelvin, la fusión de hidrógeno produce helio y libera energía. La fusión disminuye gradualmente al alejarse del centro.',
    licence: 'Visualización propia. La tabla del interior, de Y. Herrera y A. Serenelli (ICE-CSIC), tiene licencia CC BY 4.0; aquí se ha reducido y convertido.',
  },
  en: {
    title: 'Journey to the centre of the Sun', back: 'Back to the Sun', start: 'Photosphere',
    model: 'Pressure, density and temperature are interpolated between points in the B23 solar model, with the composition of Magg and others (2022). Solar models are tested against solar oscillations.',
    reality: 'Plasma deep inside the Sun is opaque. Colours and motion illustrate how energy travels.',
    warning: 'From the photosphere we follow a model. No probe has travelled this path.',
    centreTitle: 'You reached the centre of the Sun',
    centre: 'At about 15.6 million kelvin, hydrogen fusion produces helium and releases energy. Fusion gradually decreases away from the centre.',
    licence: 'Original visualisation. The table of the interior, by Y. Herrera and A. Serenelli (ICE-CSIC), has a CC BY 4.0 licence; here it is reduced and converted.',
  },
  fr: {
    title: 'Voyage au centre du Soleil', back: 'Retour au Soleil', start: 'Photosphère',
    model: 'La pression, la masse volumique et la température sont interpolées entre les points du modèle solaire B23, avec la composition de Magg et d’autres auteurs (2022). Les modèles solaires sont confrontés aux oscillations du Soleil.',
    reality: 'Le plasma est opaque à l’intérieur du Soleil. Les couleurs et les mouvements illustrent le transport de l’énergie.',
    warning: 'Dès la photosphère, nous suivons un modèle. Aucune sonde n’a parcouru ce chemin.',
    centreTitle: 'Vous avez atteint le centre du Soleil',
    centre: 'À environ 15,6 millions de kelvins, la fusion de l’hydrogène produit de l’hélium et libère de l’énergie. La fusion diminue progressivement en s’éloignant du centre.',
    licence: 'Visualisation originale. La table de l’intérieur, de Y. Herrera et A. Serenelli (ICE-CSIC), est sous licence CC BY 4.0 ; elle est ici réduite et convertie.',
  },
};

function page(locale: Locale): JourneyPageTexts {
  const { title, back, start, model, reality, warning, centreTitle, centre, licence } = copy[locale];
  const body = translations[locale].bodies.sun;
  return {
    title, back, sceneLabel: body.sceneLabel, description: body.layersNote!,
    about: [body.layersNote!, model, reality],
    sources: [citation, comparison.name, 'Charbonneau et al. (1999)', 'NASA Science · Sun Facts'],
    licence,
    deep: {
      probeEnd: start, warning, reality, debate: body.interiorNotes!,
      centreTitle, centre: [centre, model],
    },
  };
}

export const planet: CentreBody = {
  fidelity: 'partial',
  deep: {
    layers: sun.layers as unknown as Body['layers'], table, seed: 11, source, comparison,
    about: {
      convectionZone: { certainty: 'model', look: { ...stable, flow: 1.2 } },
      radiativeZone: { certainty: 'model', look: stable },
      fusionCore: { certainty: 'model', look: { ...stable, clear: 0 } },
    },
  },
  sources: [source.url, comparison.url, 'https://doi.org/10.1086/308050', SUN_SOURCE],
  terms: [{ name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }],
  texts: { es: page('es'), en: page('en'), fr: page('fr') },
};
