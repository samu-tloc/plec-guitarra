import { describe, expect, it } from 'vitest';
import { nextFlourishDelay, parseManifest } from './appSound';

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
});
