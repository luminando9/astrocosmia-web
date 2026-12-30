import type { BodyId } from '../data';
import { siteUrl } from '../url';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';

export const translations = { fr, en, es };

export type Locale = keyof typeof translations;

export const LOCALES: readonly Locale[] = ['fr', 'en', 'es'];
/** Idioma sin prefijo en la dirección. Los demás están en /fr/ y /en/. */
export const DEFAULT_LOCALE: Locale = 'es';

/** Astro de la página de inicio. Los demás tienen su nombre en la dirección, como /mars/. */
export const DEFAULT_BODY: BodyId = 'earth';

/** Dirección de la ficha de un astro en un idioma, sin la barra inicial: '', 'mars', 'fr/mars'... */
export function pagePath(locale: Locale, body: BodyId): string {
  return [locale === DEFAULT_LOCALE ? '' : locale, body === DEFAULT_BODY ? '' : body]
    .filter(Boolean)
    .join('/');
}

export function pageUrl(locale: Locale, body: BodyId): string {
  const path = pagePath(locale, body);
  return siteUrl(path ? `/${path}/` : '/');
}
