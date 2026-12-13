import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

/**
 * Pruebas end-to-end en Chrome real. El micrófono se simula con un archivo WAV
 * sintético (tests/fixtures/strings-sequence.wav): sirve para probar la cadena
 * completa navegador → Web Audio → detector, NO sustituye la prueba con guitarra real.
 *
 * CHROME_PATH permite indicar el ejecutable de Chrome; si no, usa el canal «chrome» instalado.
 */
const fakeMic = resolve('tests/fixtures/strings-sequence.wav');
const launchOptions = {
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: [
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${fakeMic}`,
    '--autoplay-policy=no-user-gesture-required',
  ],
};

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', permissions: ['microphone'], launchOptions },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: 'movil', use: { ...devices['Pixel 7'], launchOptions } },
    { name: 'escritorio', use: { viewport: { width: 1280, height: 860 }, launchOptions } },
  ],
});
