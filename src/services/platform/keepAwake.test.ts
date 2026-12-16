import { describe, expect, it } from 'vitest';
import { isPracticeRoute } from './keepAwake';

describe('pantalla encendida', () => {
  it('se mantiene en lecciones, canciones y ejercicios, no en el resto', () => {
    for (const p of ['/leccion/lesson_0005', '/canciones/song_trad_001', '/entrenar/afinador', '/entrenar/metronomo']) expect(isPracticeRoute(p), p).toBe(true);
    for (const p of ['/', '/canciones', '/entrenar', '/progreso', '/plec', '/perfil']) expect(isPracticeRoute(p), p).toBe(false);
  });
});
