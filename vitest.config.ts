/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Mantener separados los tests unitarios de Vitest y las pruebas E2E de Playwright.
export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts'],
    testTimeout: 15000,
  },
});
