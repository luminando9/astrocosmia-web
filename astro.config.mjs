import { defineConfig } from 'astro/config';

// PUBLIC_SITE_URL es la dirección completa donde se publica, con su carpeta si la tiene. Sin ella, la web está en la raíz.
const address = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL) : undefined;

export default defineConfig({
  ...(address && { site: address.origin, base: address.pathname }),
  output: 'static',
  vite: {
    // Three.js y MapLibre pesan más de 500 kB por sí solos; el aviso por defecto no aporta nada.
    build: { chunkSizeWarningLimit: 1100 },
    // Se importa al abrir el mapa: sin esto, la primera vez el servidor de desarrollo recarga la página.
    optimizeDeps: { include: ['maplibre-gl'] },
  },
});
