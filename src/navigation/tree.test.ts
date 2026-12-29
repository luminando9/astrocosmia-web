import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, it } from 'vitest';
import BodyTree from '../components/BodyTree.astro';
import { BODY_IDS, MOONLESS, moonsOf, type BodyId } from '../data';
import { LOCALES, pageUrl, translations, type Locale } from '../i18n';
import { BODY_TREE } from './tree';

const container = await AstroContainer.create();

/** Atributos de cada astro del árbol, en el orden de la página. */
async function render(bodyId: BodyId, locale: Locale = 'es') {
  const html = await container.renderToString(BodyTree, { props: { bodyId, locale } });
  const items = [...html.matchAll(/<a\b([^>]*role="treeitem"[^>]*)>(.*?)<\/a>/gs)].map(([, tag = '', content = '']) => ({
    ...Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, name, value]) => [name, value ?? ''])),
    text: content.replace(/<[^>]*>/g, '').trim(),
  })) as Record<string, string>[];
  return { html, items, item: (id: BodyId) => items.find((item) => item['data-body'] === id) ?? {} };
}

it('el árbol va del Sol a los planetas y de estos a sus satélites', () => {
  expect(BODY_TREE.id).toBe('sun');
  expect(BODY_TREE.children.map(({ id }) => id)).toEqual([
    'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto',
  ]);
  for (const { id, children } of BODY_TREE.children) {
    expect(children.map((moon) => moon.id)).toEqual(moonsOf(id));
    expect(children.every(({ kind }) => kind === 'moon')).toBe(true);
  }
});

it('solo Plutón es un planeta enano', () => {
  const dwarfs = BODY_TREE.children.filter(({ kind }) => kind === 'dwarfPlanet');
  expect(dwarfs.map(({ id }) => id)).toEqual(['pluto']);
});

it.each(LOCALES)('en %s están todos los astros, con su nombre y su enlace', async (locale) => {
  const t = translations[locale];
  const { items } = await render('earth', locale);
  expect(items.map(({ href }) => href)).toEqual(BODY_IDS.map((id) => pageUrl(locale, id)));
  expect(items.map(({ text }) => text)).toEqual(
    BODY_IDS.map((id) => (id === 'pluto' ? `${t.bodies.pluto.name} ${t.dwarfPlanet}` : t.bodies[id].name)),
  );
});

it('tienen flecha los planetas con satélites y ningún otro astro', async () => {
  const { html, items } = await render('earth');
  const foldable = items.filter((item) => 'data-foldable' in item).map((item) => item['data-body']);
  expect(foldable).toEqual(['earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']);
  expect(html.match(/class="arrow"/g)).toHaveLength(foldable.length);
  for (const id of MOONLESS) expect(foldable).not.toContain(id);
});

it.each([
  ['jupiter', 'jupiter'],
  ['titan', 'saturn'],
  ['venus', null],
  ['sun', null],
] as const)('en la página de %s solo está abierta la rama de %s', async (bodyId, branch) => {
  const { items } = await render(bodyId);
  const open = items.filter((item) => 'data-foldable' in item && item['aria-expanded'] === 'true');
  expect(open.map((item) => item['data-body'])).toEqual(branch ? [branch] : []);
});

it('marca el astro actual, el único al que se llega con el tabulador', async () => {
  const { items } = await render('titan');
  expect(items.filter((item) => 'aria-current' in item).map((item) => item['data-body'])).toEqual(['titan']);
  expect(items.filter(({ tabindex }) => tabindex === '0').map((item) => item['data-body'])).toEqual(['titan']);
});

it('los atributos ARIA describen los niveles y las ramas', async () => {
  const { html, item, items } = await render('earth');
  expect([item('sun'), item('earth'), item('moon')].map((node) => node['aria-level'])).toEqual(['1', '2', '3']);
  expect(html).toContain('role="tree"');
  for (const node of items) {
    const isParent = 'aria-owns' in node;
    expect('aria-expanded' in node).toBe(isParent);
    if (isParent) expect(html).toMatch(new RegExp(`<ul[^>]*role="group"[^>]*id="${node['aria-owns']}"`));
  }
});

it('los nombres en español llevan sus tildes', () => {
  const { bodies } = translations.es;
  const accented = BODY_IDS.map((id) => bodies[id].name).filter((name) => /[áéíóú]/i.test(name));
  expect(accented).toEqual([
    'Júpiter', 'Ío', 'Ganímedes', 'Encélado', 'Titán', 'Jápeto', 'Oberón', 'Tritón', 'Plutón',
  ]);
});
