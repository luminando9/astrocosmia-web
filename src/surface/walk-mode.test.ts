import { afterEach, expect, it, vi } from 'vitest';
import { lockPointer, walkMode, within } from './walk-mode';

afterEach(() => void vi.useRealTimers());

it('en un móvil nunca pide capturar el cursor, aunque el clic no diga con qué se ha tocado', () => {
  // iPhone con Safari anterior al 18.2: el clic no trae `pointerType` y no hay `requestPointerLock`.
  expect(walkMode(undefined, true, false)).toBe('touch');
  expect(walkMode('touch', true, false)).toBe('touch');
  // Android: puede haberlo, pero no se usa. Vacío, si el clic lo da un lector de pantalla.
  expect(walkMode('touch', true, true)).toBe('touch');
  expect(walkMode('', true, true)).toBe('touch');
  expect(walkMode('pen', true, true)).toBe('touch');
});

it('con ratón o teclado captura el cursor, salvo si el navegador no puede', () => {
  expect(walkMode('mouse', false, true)).toBe('lock');
  expect(walkMode(undefined, false, true)).toBe('lock');
  expect(walkMode('mouse', false, false)).toBe('touch');
  // Pantalla táctil de un portátil, y ratón conectado a una tableta.
  expect(walkMode('touch', false, true)).toBe('touch');
  expect(walkMode('mouse', true, true)).toBe('lock');
});

function fakeView(request: ((page: EventTarget & { pointerLockElement: unknown }, view: object) => unknown) | undefined): HTMLElement {
  const page = Object.assign(new EventTarget(), { pointerLockElement: null as unknown });
  const view: Record<string, unknown> = { ownerDocument: page };
  if (request) view.requestPointerLock = () => request(page, view);
  return view as unknown as HTMLElement;
}

it('avisa de que no se ha capturado el cursor sin fallar ni quedarse esperando', async () => {
  expect(await lockPointer(fakeView(undefined))).toBe(false);
  expect(await lockPointer(fakeView(() => Promise.reject(new Error('denegado'))))).toBe(false);
  expect(await lockPointer(fakeView((page) => void queueMicrotask(() => page.dispatchEvent(new Event('pointerlockerror')))))).toBe(false);
  vi.useFakeTimers();
  const silent = lockPointer(fakeView(() => undefined));
  await vi.advanceTimersByTimeAsync(1000);
  expect(await silent).toBe(false);
});

it('avisa de que se ha capturado, devuelva o no una promesa', async () => {
  for (const answer of [undefined, Promise.resolve()]) {
    expect(await lockPointer(fakeView((page, view) => {
      queueMicrotask(() => {
        page.pointerLockElement = view;
        page.dispatchEvent(new Event('pointerlockchange'));
      });
      return answer;
    }))).toBe(true);
  }
});

it('no espera para siempre algo que no llega', async () => {
  expect(await within(Promise.resolve(1), 100, 2)).toBe(1);
  expect(await within(Promise.reject(new Error('red')), 100, 2)).toBe(2);
  vi.useFakeTimers();
  const late = within(new Promise<number>(() => {}), 100, 2);
  await vi.advanceTimersByTimeAsync(100);
  expect(await late).toBe(2);
});
