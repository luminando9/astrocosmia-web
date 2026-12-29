import { expect, it } from 'vitest';
import { treeAction, type TreeItem } from './keyboard';

/** El Sol, Mercurio, la Tierra abierta con la Luna y Marte plegado. */
const ITEMS: TreeItem[] = [
  { level: 1, expanded: null },
  { level: 2, expanded: null },
  { level: 2, expanded: true },
  { level: 3, expanded: null },
  { level: 2, expanded: false },
];
const [SUN, MERCURY, EARTH, MOON, MARS] = [0, 1, 2, 3, 4];

it.each([
  ['ArrowDown', EARTH, MOON],
  ['ArrowUp', EARTH, MERCURY],
  ['Home', MARS, SUN],
  ['End', SUN, MARS],
  ['ArrowRight', EARTH, MOON],
  ['ArrowRight', SUN, MERCURY],
  ['ArrowLeft', MOON, EARTH],
  ['ArrowLeft', MARS, SUN],
  ['ArrowLeft', MERCURY, SUN],
])('%s desde %i lleva a %s', (key, from, to) => {
  expect(treeAction(key, ITEMS, from)).toEqual({ type: 'focus', index: to });
});

it('las flechas a los lados despliegan y pliegan', () => {
  expect(treeAction('ArrowRight', ITEMS, MARS)).toEqual({ type: 'expand' });
  expect(treeAction('ArrowLeft', ITEMS, EARTH)).toEqual({ type: 'collapse' });
});

it.each([
  ['ArrowUp', SUN],
  ['ArrowLeft', SUN],
  ['ArrowDown', MARS],
  ['ArrowRight', MERCURY],
  ['ArrowRight', MOON],
  ['Enter', EARTH],
  ['a', EARTH],
])('%s desde %i no hace nada', (key, from) => {
  expect(treeAction(key, ITEMS, from)).toBeNull();
});
