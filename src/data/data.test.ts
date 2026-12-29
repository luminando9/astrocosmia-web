import { expect, it } from 'vitest';
import { parseBody } from '../schema/body';

const files = Object.entries(import.meta.glob('./*.json', { eager: true, import: 'default' }));

it('encuentra los archivos de datos', () => {
  expect(files.length).toBeGreaterThan(0);
});

it.each(files)('%s es válido y su id coincide con el nombre del archivo', (path, data) => {
  expect(`./${parseBody(data, path).id}.json`).toBe(path);
});
