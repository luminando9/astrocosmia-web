import { bodies, BODY_IDS, type BodyId } from '../data';
import { IMAGE_SOURCES, LAYERS_NOTE_SOURCES } from '../data/sources';
import { CENTRE_IDS, loadDestination, PLANET_IDS } from '../descent/planets/load';
import { translations, type Locale } from '../i18n';
import { creditsTexts } from '../i18n/credits';
import { loadPlace, PLACE_IDS } from '../surface/places/load';
import { IMAGE_LICENCES, PLACE_LICENCES, TABLE_LICENCES, type LicenceId } from './licences';

export interface Credit {
  text: string;
  url: string;
  licence: LicenceId;
}

export interface CreditGroup {
  body: BodyId;
  items: Credit[];
}

/** Las fuentes de los globos, las superficies y los descensos: salen de los mismos textos que muestran sus páginas. */
export async function collectCredits(locale: Locale) {
  const globes: CreditGroup[] = BODY_IDS.map((body) => {
    const texts: Record<string, string> = translations[locale].bodies[body].images;
    const urls: Record<string, string> = IMAGE_SOURCES[body];
    const licences = Object.entries(IMAGE_LICENCES[body]) as [string, LicenceId][];
    return { body, items: licences.map(([key, licence]) => ({ text: texts[key]!, url: urls[key]!, licence })) };
  });
  const surfaces: CreditGroup[] = await Promise.all(PLACE_IDS.map(async (body) => {
    const place = await loadPlace(body);
    return {
      body,
      items: place.texts[locale].sources.map((text, i) => ({ text, url: place.sources[i]!, licence: PLACE_LICENCES[body][i]! })),
    };
  }));
  const tables: CreditGroup[] = await Promise.all([...new Set([...PLANET_IDS, ...CENTRE_IDS])].map(async (body) => {
    const planet = await loadDestination(body);
    return {
      body,
      items: planet.texts[locale].sources.map((text, i) => (
        { text, url: planet.sources[i]!, licence: TABLE_LICENCES[body]?.[i] ?? 'reference' }
      )),
    };
  }));
  /** La página añade la licencia detrás de cada texto: se quita de los que ya terminan con ella. */
  const withoutLicence = (credit: Credit): Credit => {
    const ending = ` (${creditsTexts[locale].licences[credit.licence]})`;
    return credit.text.endsWith(ending) ? { ...credit, text: credit.text.slice(0, -ending.length) } : credit;
  };
  /** Lo que se incluye en la web. */
  const used = (groups: CreditGroup[]): CreditGroup[] => groups
    .map(({ body, items }) => ({ body, items: items.filter(({ licence }) => licence !== 'reference').map(withoutLicence) }))
    .filter(({ items }) => items.length > 0);
  const notes = Object.values(LAYERS_NOTE_SOURCES).map(({ label, url }) => ({ text: label, url }));
  const references = [globes, surfaces, tables].flat().flatMap(({ items }) => items).filter(({ licence }) => licence === 'reference');
  return { globes: used(globes), surfaces: used(surfaces), tables: used(tables), references: unique([...references, ...notes]) };
}

interface Link {
  text: string;
  url: string;
}

/** Una vez cada dirección. */
const unique = (links: readonly Link[]): Link[] => [...new Map(links.map(({ text, url }) => [url, { text, url }])).values()];

/** Las fuentes de todas las cifras de las fichas, sin repetir. */
export function figureSources(): Link[] {
  const found: Link[] = [];
  const visit = (value: unknown): void => {
    if (typeof value !== 'object' || value === null) return;
    if ('source' in value && 'url' in value && typeof value.source === 'string' && typeof value.url === 'string') {
      found.push({ text: value.source, url: value.url });
    }
    Object.values(value).forEach(visit);
  };
  visit(bodies);
  return unique(found).sort((a, b) => a.text.localeCompare(b.text));
}
