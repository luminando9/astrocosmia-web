import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  // Three.js pesa más de 500 kB por sí solo; el aviso por defecto no aporta nada.
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
