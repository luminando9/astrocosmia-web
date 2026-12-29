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
  expect(treeAction(key, ITEMS, from, false)).toEqual({ type: 'focus', index: to });
});

it('las flechas a los lados despliegan y pliegan', () => {
  expect(treeAction('ArrowRight', ITEMS, MARS, false)).toEqual({ type: 'expand' });
  expect(treeAction('ArrowLeft', ITEMS, EARTH, false)).toEqual({ type: 'collapse' });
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
  expect(treeAction(key, ITEMS, from, false)).toBeNull();
});

/** Como `ITEMS`, con dos satélites en la rama abierta. */
const ROW: TreeItem[] = [
  { level: 1, expanded: null },
  { level: 2, expanded: null },
  { level: 2, expanded: true },
  { level: 3, expanded: null },
  { level: 3, expanded: null },
  { level: 2, expanded: false },
];

it.each([
  ['ArrowRight', 0, 1],
  ['ArrowRight', 2, 5],
  ['ArrowLeft', 5, 2],
  ['ArrowLeft', 1, 0],
  ['Home', 5, 0],
  ['End', 0, 5],
  ['ArrowDown', 2, 3],
  ['ArrowDown', 3, 4],
  ['ArrowUp', 4, 3],
  ['ArrowUp', 3, 2],
  ['Home', 4, 3],
  ['End', 3, 4],
  ['ArrowRight', 3, 5],
  ['ArrowLeft', 4, 1],
])('en la fila, %s desde %i lleva a %i', (key, from, to) => {
  expect(treeAction(key, ROW, from, true)).toEqual({ type: 'focus', index: to });
});

it('en la fila, abajo despliega y arriba pliega', () => {
  expect(treeAction('ArrowDown', ROW, 5, true)).toEqual({ type: 'expand' });
  expect(treeAction('ArrowUp', ROW, 2, true)).toEqual({ type: 'collapse' });
});

it.each([
  ['ArrowDown', 0],
  ['ArrowDown', 1],
  ['ArrowDown', 4],
  ['ArrowUp', 1],
  ['ArrowUp', 5],
  ['ArrowRight', 5],
  ['ArrowLeft', 0],
  ['Enter', 2],
])('en la fila, %s desde %i no hace nada', (key, from) => {
  expect(treeAction(key, ROW, from, true)).toBeNull();
});

it('en la fila, abajo en el último satélite de la última rama no hace nada', () => {
  expect(treeAction('ArrowDown', ROW.slice(0, 5), 4, true)).toBeNull();
});
