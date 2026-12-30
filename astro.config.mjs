import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  vite: {
    // Three.js y MapLibre pesan más de 500 kB por sí solos; el aviso por defecto no aporta nada.
    build: { chunkSizeWarningLimit: 1100 },
    // Se importa al abrir el mapa: sin esto, la primera vez el servidor de desarrollo recarga la página.
    optimizeDeps: { include: ['maplibre-gl'] },
  },
});
