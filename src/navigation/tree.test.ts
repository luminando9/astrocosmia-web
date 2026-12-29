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

it.each(['earth', 'titan', 'sun'] as const)('la página de %s empieza con todas las ramas cerradas', async (bodyId) => {
  const { html, items } = await render(bodyId);
  const foldable = items.filter((item) => 'data-foldable' in item);
  expect(foldable.every((item) => item['aria-expanded'] === 'false')).toBe(true);
  expect(html.match(/<ul[^>]*role="group"[^>]*\shidden/g)).toHaveLength(foldable.length);
});

it.each([
  ['jupiter', 'jupiter', 0],
  ['titan', 'saturn', 1],
  ['venus', 'venus', 0],
] as const)('en la página de %s se resalta y se alcanza con el tabulador %s', async (bodyId, inRow, planets) => {
  const { html, items } = await render(bodyId);
  expect(items.filter((item) => 'aria-current' in item).map((item) => item['data-body'])).toEqual([bodyId]);
  expect(items.filter(({ tabindex }) => tabindex === '0').map((item) => item['data-body'])).toEqual([inRow]);
  expect(html.match(/holds-current/g) ?? []).toHaveLength(planets);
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
