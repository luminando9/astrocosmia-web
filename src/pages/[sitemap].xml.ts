import type { APIRoute, GetStaticPaths } from 'astro';
import { BODY_IDS } from '../data';
import { CENTRE_IDS, PLANET_IDS } from '../descent/planets/load';
import { DEFAULT_LOCALE, LOCALES, pageUrl, type Locale } from '../i18n';
import { creditsUrl } from '../i18n/credits';
import { descentUrl } from '../i18n/descent';
import { centreUrl } from '../i18n/journey';
import { surfaceUrl } from '../i18n/surface';
import { PLACE_IDS } from '../surface/places/load';
import { systemUrl } from '../system/text';

/** Un mapa del sitio necesita direcciones completas: sin PUBLIC_SITE_URL no se crea. */
export const getStaticPaths: GetStaticPaths = () => (import.meta.env.SITE ? [{ params: { sitemap: 'sitemap' } }] : []);

const pages: ((locale: Locale) => string)[] = [
  ...BODY_IDS.map((id) => (locale: Locale) => pageUrl(locale, id)),
  systemUrl,
  creditsUrl,
  ...PLACE_IDS.map((id) => (locale: Locale) => surfaceUrl(locale, id)),
  ...PLANET_IDS.map((id) => (locale: Locale) => descentUrl(locale, id)),
  ...CENTRE_IDS.map((id) => (locale: Locale) => centreUrl(locale, id)),
];

export const GET: APIRoute = ({ site }) => {
  const entries = pages.flatMap((urlIn) => {
    const full = (locale: Locale) => new URL(urlIn(locale), site).href;
    const versions = [...LOCALES.map((locale) => [locale, full(locale)]), ['x-default', full(DEFAULT_LOCALE)]]
      .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
      .join('');
    return LOCALES.map((locale) => `<url><loc>${full(locale)}</loc>${versions}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
