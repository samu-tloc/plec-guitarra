import { describe, expect, it } from 'vitest';
import { loopBounds, nextFlourishDelay, parseManifest } from './appSound';
import manifest from '../../../public/sounds/sounds.json';

describe('música de la app', () => {
  it('sin manifiesto o vacío no hay música', () => {
    expect(parseManifest(null)).toEqual({ jingle: null, ambient: [], flourishes: [] });
    expect(parseManifest({ jingle: null, ambient: [], flourishes: [] }).ambient).toHaveLength(0);
  });

  it('solo acepta archivos con procedencia y licencia', () => {
    const m = parseManifest({
      jingle: { file: 'jingle.mp3', title: 'Plec', source: 'Grabación propia', license: 'Propia' },
      ambient: [
        { file: 'base.mp3', title: 'Base', source: 'Suno (plan Pro)', license: 'Uso comercial según condiciones de Suno' },
        { file: 'sin-licencia.mp3', title: 'X', source: 'Internet', license: '' },
      ],
      flourishes: [{ file: 'riff.mp3', title: 'Riff' }],
    });
    expect(m.jingle?.file).toBe('jingle.mp3');
    expect(m.ambient.map((a) => a.file)).toEqual(['base.mp3']);
    expect(m.flourishes).toHaveLength(0);
  });

  it('los detalles sonoros se espacian entre 70 y 160 s', () => {
    expect(nextFlourishDelay(() => 0)).toBe(70);
    expect(nextFlourishDelay(() => 1)).toBe(160);
  });

  it('el bucle de fondo salta el silencio de relleno del mp3', () => {
    const a = new Float32Array(100);
    for (let i = 10; i < 90; i++) a[i] = 0.5;
    expect(loopBounds(a, 100)).toEqual({ start: 0.1, end: 0.9 });
    expect(loopBounds(new Float32Array(50), 100)).toEqual({ start: 0, end: 0.5 });
  });

  it('el manifiesto incluido tiene la marca y el fondo con licencia', () => {
    const m = parseManifest(manifest);
    expect(m.jingle?.file).toBe('marca-plec-riff.mp3');
    expect(m.ambient.map((e) => e.license)).toEqual(['CC0 (dominio público)']);
  });
});
