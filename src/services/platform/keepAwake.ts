import { KeepAwake } from '@capacitor-community/keep-awake';

/**
 * Mantiene la pantalla encendida mientras practicas (lecciones, canciones,
 * afinador, metrónomo…). En la APK usa la bandera de Android; en el navegador,
 * la API Screen Wake Lock si existe. Si no está disponible, no hace nada.
 */
let wanted = false;

export async function setKeepAwake(on: boolean): Promise<void> {
  if (on === wanted) return;
  wanted = on;
  try {
    const { isSupported } = await KeepAwake.isSupported();
    if (!isSupported) return;
    if (on) await KeepAwake.keepAwake();
    else await KeepAwake.allowSleep();
  } catch {
    // Sin soporte o el navegador lo ha denegado (p. ej. batería baja): la app sigue funcionando.
  }
}

/** Pantallas de práctica donde la pantalla no debe apagarse. */
export function isPracticeRoute(pathname: string): boolean {
  return /^\/(leccion\/|canciones\/[^/]+|entrenar\/)/.test(pathname);
}
