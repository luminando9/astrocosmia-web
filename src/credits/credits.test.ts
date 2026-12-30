import { expect, test } from 'vitest';
import { IMAGE_SOURCES } from '../data/sources';
import { loadDestination } from '../descent/planets/load';
import { LOCALES } from '../i18n';
import { loadPlace, PLACE_IDS } from '../surface/places/load';
import { libraries, licenceTexts } from './libraries';
import { IMAGE_LICENCES, PLACE_LICENCES, TABLE_LICENCES } from './licences';
import { collectCredits, figureSources } from './sources';

test('cada fuente de una superficie tiene su licencia', async () => {
  for (const id of PLACE_IDS) expect([id, PLACE_LICENCES[id].length]).toEqual([id, (await loadPlace(id)).sources.length]);
});

test('cada tabla con licencia existe en su descenso', async () => {
  for (const [id, licences] of Object.entries(TABLE_LICENCES)) {
    const { sources } = await loadDestination(id as keyof typeof TABLE_LICENCES);
    for (const index of Object.keys(licences)) expect(sources[Number(index)]).toBeDefined();
  }
});

test('las licencias CC BY de las tablas corresponden a los modelos del interior', async () => {
  for (const [id, licences] of Object.entries(TABLE_LICENCES)) {
    const { sources } = await loadDestination(id as keyof typeof TABLE_LICENCES);
    for (const [index, licence] of Object.entries(licences)) {
      if (licence === 'ccBy') expect(sources[Number(index)]).toMatch(/zenodo|10\.7291\/D1P07G/);
    }
  }
});

test.each(LOCALES)('todos los créditos tienen texto y enlace en %s', async (locale) => {
  const { globes, surfaces, tables, references } = await collectCredits(locale);
  expect(globes).toHaveLength(Object.keys(IMAGE_SOURCES).length);
  const items = [...globes, ...surfaces, ...tables].flatMap((group) => group.items);
  for (const { text, url } of [...items, ...references, ...figureSources()]) {
    expect(text?.trim()).toBeTruthy();
    expect(url).toMatch(/^https?:\/\//);
  }
});

test('cada imagen de un globo tiene su licencia', () => {
  for (const [id, urls] of Object.entries(IMAGE_SOURCES)) {
    const expected = Object.keys(urls).filter((key) => key !== 'licence').sort();
    expect([id, Object.keys(IMAGE_LICENCES[id as keyof typeof IMAGE_LICENCES]).sort()]).toEqual([id, expected]);
  }
});

test('el archivo de licencias trae el texto de todas las bibliotecas que llegan al navegador', () => {
  const texts = licenceTexts();
  const { shipped, inMapLibre } = libraries();
  for (const { name, url } of [...shipped, ...inMapLibre]) {
    expect(texts).toContain(name);
    expect(texts).toContain(url);
  }
  expect(texts).toContain('Binomial LLC');
  expect(texts).toContain('Gary Court');
});
