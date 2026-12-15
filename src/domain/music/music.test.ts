import { describe, expect, it } from 'vitest';
import { formatNoteName, midiToFrequency, nearestNote, spanishNoteName } from './notes';
import { STANDARD_TUNING, midiAt, nearestOpenString, tuneStatus } from './tuning';
import { chordIntlName, chordSpanishName, formatChordName } from './chords';
import { CHORDS, chordMidis, getChord } from '../../data/chords/chords';
import { expectedMidiSequence } from './tablature';
import { SONGS } from '../../data/songs/songs';

describe('nombres de notas', () => {
  it('traduce la notación internacional al español', () => {
    expect(['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((n) => spanishNoteName(n))).toEqual(['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
    expect(spanishNoteName('C#', true)).toBe('Do sostenido');
    expect(spanishNoteName('Db', true)).toBe('Re bemol');
  });
  it('respeta la preferencia de notación', () => {
    expect(formatNoteName('E')).toBe('Mi · E');
    expect(formatNoteName('E', 'es')).toBe('Mi');
    expect(formatNoteName('E', 'international')).toBe('E');
  });
  it('B es Si natural', () => {
    expect(spanishNoteName('B')).toBe('Si');
  });
});

describe('frecuencias', () => {
  it('La4 = 440 Hz y Mi2 ≈ 82,41 Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440);
    expect(midiToFrequency(40)).toBeCloseTo(82.41, 1);
  });
  it('calcula la nota más cercana y los cents', () => {
    const n = nearestNote(445);
    expect(n.nameIntl).toBe('A');
    expect(n.octave).toBe(4);
    expect(n.cents).toBeCloseTo(19.56, 1);
  });
  it('respeta la referencia de La configurable', () => {
    expect(nearestNote(432, 432).cents).toBeCloseTo(0);
  });
});

describe('afinación estándar', () => {
  it('es E A D G B E de la 6.ª a la 1.ª', () => {
    expect(STANDARD_TUNING.map((s) => s.pitchClass).join('')).toBe('EADGBE');
    expect(STANDARD_TUNING.map((s) => s.number)).toEqual([6, 5, 4, 3, 2, 1]);
  });
  it('encuentra la cuerda al aire más cercana', () => {
    expect(nearestOpenString(110).string.number).toBe(5);
    expect(nearestOpenString(80).string.number).toBe(6);
    expect(nearestOpenString(80).cents).toBeLessThan(0);
  });
  it('clasifica la desviación', () => {
    expect(tuneStatus(2)).toBe('in_tune');
    expect(tuneStatus(-10)).toBe('close_flat');
    expect(tuneStatus(30)).toBe('sharp');
  });
  it('calcula notas por traste', () => {
    expect(midiAt(6, 5)).toBe(midiAt(5, 0));
  });
});

describe('acordes', () => {
  it('muestra nombre español e internacional', () => {
    expect(formatChordName(getChord('Em'))).toBe('Mi menor · Em');
    expect(formatChordName(getChord('A'))).toBe('La mayor · A');
    expect(chordSpanishName('C#', 'minor')).toBe('Do sostenido menor');
    expect(chordIntlName('C#', 'minor')).toBe('C#m');
  });
  it('Em suena con las seis cuerdas: E2 B2 E3 G3 B3 E4', () => {
    expect(chordMidis(getChord('Em'))).toEqual([40, 47, 52, 55, 59, 64]);
  });
  it('todos los acordes tienen 6 posiciones y digitación coherente', () => {
    for (const c of CHORDS) {
      expect(c.frets).toHaveLength(6);
      c.frets.forEach((f, i) => {
        if (typeof f === 'number' && f > 0) expect(c.fingers[i]).not.toBeNull();
      });
    }
  });
});

describe('piezas de la app', () => {
  it('todas son originales o de dominio público verificado, y mostrables', () => {
    for (const s of SONGS) {
      expect(['original', 'public_domain_verified']).toContain(s.rightsStatus);
      if (s.rightsStatus === 'original') expect(s.isOriginal).toBe(true);
      else expect(s.rightsNote).toMatch(/dominio público/);
      expect(s.embeddedContentAllowed).toBe(true);
    }
  });
  it('cada compás suma exactamente los pulsos del compás', () => {
    for (const s of SONGS) {
      for (const bar of s.bars ?? []) {
        const sum = bar.events.reduce((a, e) => a + e.duration, 0);
        expect(sum).toBe(s.timeSignature.beatsPerBar);
      }
    }
  });
  it('«Paseo por las cuerdas» recorre las seis cuerdas al aire', () => {
    const seq = expectedMidiSequence(SONGS[0]!.bars!);
    expect(new Set(seq)).toEqual(new Set([40, 45, 50, 55, 59, 64]));
  });
});
