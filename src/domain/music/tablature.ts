import { midiAt } from './tuning';

export type StrumDirection = 'down' | 'up';

export type TabEvent =
  | { kind: 'note'; beat: number; duration: number; string: number; fret: number }
  | { kind: 'mute_strum'; beat: number; duration: number; direction: StrumDirection }
  | { kind: 'chord_strum'; beat: number; duration: number; chordId: string; direction: StrumDirection };

export interface TabBar {
  events: TabEvent[];
  /** Letra que se canta en este compás (solo en canciones con letra de dominio público). */
  lyric?: string;
}

/** Nota de la melodía que la app puede tocar de fondo mientras acompañas. */
export interface MelodyNote {
  /** Pulso absoluto desde el inicio de la pieza (admite medios pulsos). */
  beat: number;
  duration: number;
  midi: number;
}

/** Eventos que empiezan dentro del pulso [beat, beat + 1), con su desfase en pulsos. */
export function eventsInBeat<T extends { absoluteBeat: number }>(events: T[], beat: number): Array<T & { offset: number }> {
  return events.filter((e) => e.absoluteBeat >= beat && e.absoluteBeat < beat + 1).map((e) => ({ ...e, offset: e.absoluteBeat - beat }));
}

export interface TimeSignature {
  beatsPerBar: number;
  beatUnit: 4;
}

export function totalBeats(bars: TabBar[], ts: TimeSignature): number {
  return bars.length * ts.beatsPerBar;
}

/** Eventos con su pulso absoluto desde el inicio de la pieza. */
export function flattenEvents(bars: TabBar[], ts: TimeSignature): Array<TabEvent & { absoluteBeat: number; bar: number }> {
  return bars.flatMap((bar, i) =>
    bar.events.map((e) => ({ ...e, absoluteBeat: i * ts.beatsPerBar + e.beat, bar: i })),
  );
}

/** Notas MIDI esperadas (solo eventos de nota suelta), útil para la evaluación por audio. */
export function expectedMidiSequence(bars: TabBar[]): number[] {
  return bars.flatMap((b) => b.events.filter((e) => e.kind === 'note').map((e) => midiAt(e.string, e.fret)));
}

export function secondsPerBeat(bpm: number): number {
  return 60 / bpm;
}
