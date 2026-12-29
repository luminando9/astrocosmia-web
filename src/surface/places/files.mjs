// Solo para los tests: lee del disco los archivos de cada lugar.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** @param {string} url */
const path = (url) => join(process.cwd(), url.split('?')[0] ?? '');

/** @type {(url: string) => boolean} */
export const exists = (url) => existsSync(path(url));

/** @type {(url: string) => ArrayBuffer} */
export const read = (url) => {
  const { buffer, byteOffset, length } = readFileSync(path(url));
  return buffer.slice(byteOffset, byteOffset + length);
};

/** Lo que pesa, en bytes, la carpeta de ese archivo. @type {(url: string) => number} */
export const folderSize = (url) => {
  const folder = dirname(path(url));
  return readdirSync(folder).reduce((sum, name) => sum + statSync(join(folder, name)).size, 0);
};
