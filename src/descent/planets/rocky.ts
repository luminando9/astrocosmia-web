import type { BodyId } from '../../data';
import { LAYERS_NOTE_SOURCES } from '../../data/sources';
import { translations, type Locale } from '../../i18n';
import type { Body, Measurement } from '../../schema/body';
import type { JourneyPageTexts, CentreBody } from './planet';

const copy = {
  es: {
    title: 'Viaje al centro', back: 'Volver', start: 'Superficie', end: 'Has llegado al centro',
    model: 'La presión se estima por interpolación lineal entre límites conocidos. La densidad es la media de cada capa.',
    reality: 'Simulación de un posible interior. El túnel, la luz y los colores son ilustrativos.',
    licence: 'Recreación 3D propia de Astrocosmia.',
  },
  en: {
    title: 'Journey to the centre', back: 'Back', start: 'Surface', end: 'You reached the centre',
    model: 'Pressure is estimated by linear interpolation between known boundaries. Density is the average for each layer.',
    reality: 'Simulation of a possible interior. The tunnel, lighting and colours are illustrative.',
    licence: '3D recreation by Astrocosmia.',
  },
  fr: {
    title: 'Voyage au centre', back: 'Retour', start: 'Surface', end: 'Vous avez atteint le centre',
    model: 'La pression est estimée par interpolation linéaire entre les limites connues. La masse volumique est la moyenne de chaque couche.',
    reality: 'Simulation d’un intérieur possible. Le tunnel, la lumière et les couleurs sont illustratifs.',
    licence: 'Reconstitution 3D par Astrocosmia.',
  },
};

function bars(point: Measurement): number | null {
  if (point.value === null) return null;
  switch (point.unit) {
    case 'Pa': return point.value / 1e5;
    case 'MPa': return point.value * 10;
    case 'GPa': return point.value * 1e4;
    default: throw new Error(point.unit);
  }
}

// Los JSON ya se validan al compilar las fichas. El navegador solo carga el del destino.
export function fromLayers(data: unknown): CentreBody {
  const { id, layers, properties } = data as Body & { id: BodyId };
  const radius = properties.meanRadius.value!;
  const depth = [0];
  const pressure = [bars(layers[0]!.interior!.pressure.top)];
  const references = new Map<string, string>();
  const about: CentreBody['deep']['about'] = {};
  let checked = '';
  for (const [i, layer] of layers.entries()) {
    const { thickness, meanDensity } = layer.properties;
    const { temperature, pressure: boundary, flows, state, composition } = layer.interior!;
    depth.push(i === layers.length - 1 ? radius : depth[i]! + thickness!.value!);
    pressure.push(bars(boundary.bottom));
    for (const ref of [thickness, meanDensity, temperature.top, temperature.bottom, boundary.top, boundary.bottom, state, composition]) {
      if (ref?.url && ref.source) references.set(ref.url, ref.source);
      if (ref?.date && ref.date > checked) checked = ref.date;
    }
    about[layer.id] = {
      certainty: thickness?.confidence === 'low' || !state ? 'hypothesis' : 'model',
      look: { strata: 0, drops: 0, specks: 0, flow: flows ? 1 : 0, clear: flows ? 0.6 : 0 },
    };
  }
  // Marte y Venus carecen de presión en la base de la corteza. Solo se interpola
  // entre dos datos; no se extrapola hacia el centro de la Luna.
  for (let i = 1; i < pressure.length; i++) {
    if (pressure[i] !== null) continue;
    const j = pressure.findIndex((p, k) => k > i && p !== null);
    if (j < 0) break;
    const fraction = (depth[i]! - depth[i - 1]!) / (depth[j]! - depth[i - 1]!);
    pressure[i] = pressure[i - 1]! + fraction * (pressure[j]! - pressure[i - 1]!);
  }
  const note = LAYERS_NOTE_SOURCES[id];
  const [url, name] = [...references][0]!;
  const source = { name, url };
  const comparison = note ? { name: note.label, url: note.url } : source;
  if (note) references.set(note.url, note.label);

  function page(locale: Locale): JourneyPageTexts {
    const t = translations[locale];
    const body = t.bodies[id];
    const words = copy[locale];
    const path = layers.map(layer => t.layers[layer.id]).join(' → ');
    const description = body.layersNote ?? body.scaleNote ?? path;
    const debate = Object.fromEntries(layers.map(({ id }) => [id, body.interiorNotes?.[id] ?? description]));
    return {
      title: `${words.title} · ${body.name}`, description, sceneLabel: `${body.name} · ${path}`,
      back: `${words.back} · ${body.name}`, about: [description, words.model, words.reality],
      sources: [...references.values()], licence: words.licence,
      deep: {
        probeEnd: words.start, warning: words.model, reality: words.reality, debate,
        centreTitle: `${words.end} · ${body.name}`, centre: [path, description],
      },
    };
  }
  return {
    fidelity: 'recreated', terms: [], sources: [...references.keys()],
    texts: { es: page('es'), en: page('en'), fr: page('fr') },
    deep: {
      layers, about, source, comparison, seed: id.charCodeAt(0) + id.length,
      table: { radius, checked, depth, pressure, linearPressure: true, density: depth.map(() => null), temperature: depth.map(() => null) },
    },
  };
}
