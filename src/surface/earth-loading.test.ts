import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { earthData } from './earth-data';

const windhoek = { latitude: -22.5609, longitude: 17.0658 };
const hang = (signal: AbortSignal) => new Promise<Response>((_, reject) => {
  signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
});
let signals: AbortSignal[] = [];

beforeEach(() => {
  signals = [];
  vi.useFakeTimers();
  vi.stubGlobal('document', { documentElement: { lang: 'es' } });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('si la red no contesta, deja de esperar y se puede caminar sin esos datos', async () => {
  vi.stubGlobal('fetch', (_: string, { signal }: { signal: AbortSignal }) => (signals.push(signal), hang(signal)));
  const progress: number[][] = [];
  const visit = earthData(windhoek, undefined, (done, total) => progress.push([done, total]));
  await vi.advanceTimersByTimeAsync(8000);
  const { data, coverage, height } = await visit;
  expect([data, coverage, height]).toEqual([[], false, null]);
  expect(signals.every(({ aborted }) => aborted)).toBe(true);
  const total = progress[0]![1]!;
  expect(progress.at(-1)).toEqual([total, total]);
});

it('cancela las descargas al salir de la página', async () => {
  vi.stubGlobal('fetch', (_: string, { signal }: { signal: AbortSignal }) => (signals.push(signal), hang(signal)));
  const leaving = new AbortController();
  const visit = earthData(windhoek, leaving.signal);
  leaving.abort();
  await visit;
  expect(signals.length).toBeGreaterThan(0);
  expect(signals.every(({ aborted }) => aborted)).toBe(true);
});

it('si falla el catálogo del mapa una vez, lo pide de nuevo', async () => {
  let catalogue = 0;
  vi.stubGlobal('fetch', (url: string) => {
    if (url.endsWith('/planet')) catalogue++;
    return Promise.reject(new Error('red'));
  });
  await earthData(windhoek);
  expect(catalogue).toBe(2);
});
