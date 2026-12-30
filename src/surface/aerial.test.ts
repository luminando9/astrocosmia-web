import { afterEach, expect, it, vi } from 'vitest';
import { endpoint, failure } from './aerial';

afterEach(() => vi.unstubAllGlobals());

it('resolves a Google session through ion and keeps credentials out of the root URL', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({
    options: { url: 'https://tile.googleapis.com/v1/3dtiles/root.json?key=mock&v=1' },
  }));
  vi.stubGlobal('fetch', request);
  const signal = new AbortController().signal;
  const result = await endpoint(crypto.randomUUID(), signal);
  expect(request).toHaveBeenCalledExactlyOnceWith('https://api.cesium.com/v1/assets/2275207/endpoint',
    expect.objectContaining({ signal, cache: 'no-store' }));
  expect(result).toEqual({ url: 'https://tile.googleapis.com/v1/3dtiles/root.json?v=1', apiToken: 'mock', credits: [] });
});

it.each([
  [429, '', 'quota'], [403, 'Quota exceeded', 'quota'], [401, '', 'denied'], [503, '', 'network'],
] as const)('handles HTTP %i', async (status, body, reason) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })));
  await expect(endpoint(crypto.randomUUID(), new AbortController().signal)).rejects.toThrow(reason);
});

it('distinguishes graphics failures from network errors', () => {
  expect(failure('WebGL context lost')).toBe('memory');
  expect(failure('out of memory')).toBe('memory');
  expect(failure('Failed to fetch')).toBe('network');
});

it('reports an offline endpoint without retrying', async () => {
  const request = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  vi.stubGlobal('fetch', request);
  const reason = await endpoint(crypto.randomUUID(), new AbortController().signal)
    .catch(error => failure(String(error)));
  expect(reason).toBe('network');
  expect(request).toHaveBeenCalledTimes(1);
});
