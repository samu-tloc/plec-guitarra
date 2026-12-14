import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Empaquetado Android (APK) con Capacitor.
 * La app web compilada (dist/) va dentro de la APK: funciona sin conexión.
 * appId es el identificador fijo del paquete Android: no cambiarlo, o Android
 * lo trataría como otra app y no se conservaría el progreso al actualizar.
 */
const config: CapacitorConfig = {
  appId: 'app.plec.guitarra',
  appName: 'Plec',
  webDir: 'dist',
  android: {
    backgroundColor: '#f3ead6',
  },
  plugins: {
    SystemBars: {
      // Pantalla completa con márgenes seguros vía CSS (--safe-area-inset-*).
      insetsHandling: 'css',
      // Fondo claro: iconos oscuros en la barra de estado, también con el móvil en modo oscuro.
      style: 'LIGHT',
    },
  },
};

export default config;
