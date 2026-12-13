/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { BRAND } from './src/config/brand.ts';

/** Genera el manifest de la PWA y el título a partir de la marca centralizada (src/config/brand.ts). */
function brandPlugin(): Plugin {
  const manifest = JSON.stringify(
    {
      name: `${BRAND.appName} · ${BRAND.appTagline}`,
      short_name: BRAND.appName,
      description: 'App personal para aprender guitarra eléctrica desde cero (uso privado).',
      lang: 'es-ES',
      start_url: './',
      display: 'standalone',
      background_color: '#fff6ea',
      theme_color: '#fff6ea',
      icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
    },
    null,
    2,
  );
  return {
    name: 'brand',
    transformIndexHtml: (html) => html.replace('<title>Guitarra</title>', `<title>${BRAND.appName} · ${BRAND.appTagline}</title>`),
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json');
        res.end(manifest);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest });
    },
  };
}

// Configuración de Vite (servidor de desarrollo y build) y de Vitest (pruebas).
export default defineConfig({
  plugins: [react(), brandPlugin()],
  base: './',
  server: { host: 'localhost', port: 5173 },
  preview: { host: 'localhost', port: 4173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
