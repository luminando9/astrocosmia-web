import { afterEach, expect, test, vi } from 'vitest';
import { pageUrl } from './i18n';
import { creditsUrl } from './i18n/credits';
import { descentUrl } from './i18n/descent';
import { centreUrl } from './i18n/journey';
import { surfaceUrl } from './i18n/surface';
import { systemUrl } from './system/text';
import { siteUrl } from './url';

afterEach(() => vi.unstubAllEnvs());

test('sin carpeta, las direcciones empiezan en la raíz', () => {
  expect(siteUrl('/favicon.svg')).toBe('/favicon.svg');
  expect(creditsUrl('es')).toBe('/credits/');
  expect(creditsUrl('fr')).toBe('/fr/credits/');
});

test.each(['/astrocosmia-web', '/astrocosmia-web/'])('todas incluyen la carpeta %s', (base) => {
  vi.stubEnv('BASE_URL', base);
  expect(siteUrl('/earth-data/cities.json')).toBe('/astrocosmia-web/earth-data/cities.json');
  expect(pageUrl('es', 'earth')).toBe('/astrocosmia-web/');
  expect(pageUrl('fr', 'mars')).toBe('/astrocosmia-web/fr/mars/');
  expect(systemUrl('en')).toBe('/astrocosmia-web/en/system/');
  expect(creditsUrl('es')).toBe('/astrocosmia-web/credits/');
  expect(surfaceUrl('en', 'earth')).toBe('/astrocosmia-web/en/earth/surface/');
  expect(descentUrl('es', 'jupiter')).toBe('/astrocosmia-web/jupiter/descent/');
  expect(centreUrl('fr', 'earth')).toBe('/astrocosmia-web/fr/earth/centre/');
});
