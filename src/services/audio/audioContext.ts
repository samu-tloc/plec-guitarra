/**
 * Un único AudioContext para toda la app. Los navegadores solo permiten
 * arrancarlo tras un gesto del usuario (toque o clic), así que se crea bajo demanda.
 */
let ctx: AudioContext | null = null;

export function isWebAudioSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.AudioContext !== 'undefined';
}

export async function getAudioContext(): Promise<AudioContext> {
  if (!isWebAudioSupported()) throw new Error('Este navegador no permite generar sonido (Web Audio no disponible).');
  if (!ctx) ctx = new AudioContext({ latencyHint: 'interactive' });
  if (ctx.state === 'suspended') await ctx.resume();
  return ctx;
}

export function peekAudioContext(): AudioContext | null {
  return ctx;
}
