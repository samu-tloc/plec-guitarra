import { describe, expect, it } from 'vitest';
import { LESSONS, LEVELS, getLesson, nextLesson } from './lessons/lessons';
import { SONGS, getSong } from './songs/songs';
import { CHORDS, CHORD_LESSON } from './chords/chords';
import { getSkill } from '../domain/learning/skills';
import { GLOSSARY } from './glossary';
import { flattenEvents, totalBeats } from '../domain/music/tablature';

describe('contenido: coherencia de lecciones, canciones y acordes', () => {
  it('cada lección tiene id único, prerrequisitos existentes y está en un nivel', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LESSONS) {
      for (const p of l.prerequisites) expect(getLesson(p), `${l.id} → ${p}`).toBeDefined();
      expect(LEVELS.some((lv) => lv.id === l.levelId && lv.lessonIds.includes(l.id)), l.id).toBe(true);
      for (const s of l.skills) expect(getSkill(s), `${l.id} skill ${s}`).toBeDefined();
    }
  });

  it('los pasos apuntan a canciones, acordes, habilidades y términos que existen', () => {
    const glossaryIds = new Set(GLOSSARY.map((g) => g.id));
    for (const l of LESSONS) {
      for (const step of l.steps) {
        if ('skillId' in step && step.skillId) expect(getSkill(step.skillId), `${l.id} ${step.skillId}`).toBeDefined();
        if (step.type === 'play_song') expect(getSong(step.songId), step.songId).toBeDefined();
        if (step.type === 'chord_shape') expect(CHORDS.some((c) => c.id === step.chordId)).toBe(true);
        if (step.type === 'rhythm_practice' && step.chordId) expect(CHORDS.some((c) => c.id === step.chordId)).toBe(true);
        if (step.type === 'explain') for (const t of step.terms ?? []) expect(glossaryIds.has(t), `término ${t}`).toBe(true);
      }
    }
  });

  it('la ruta se recorre en orden: cada lección desbloquea la siguiente', () => {
    const done: Record<string, true> = {};
    const order: string[] = [];
    for (let next = nextLesson(done); next; next = nextLesson(done)) {
      order.push(next.id);
      done[next.id] = true;
    }
    expect(order).toEqual([...LESSONS].sort((a, b) => a.order - b.order).map((l) => l.id));
  });

  it('las canciones caben en sus compases, y usan acordes conocidos', () => {
    for (const song of SONGS) {
      expect(song.rightsStatus === 'original' || song.rightsStatus === 'public_domain_verified', song.id).toBe(true);
      if (song.unlockedByLessonId) expect(getLesson(song.unlockedByLessonId), song.id).toBeDefined();
      const bars = song.bars ?? [];
      const ts = song.timeSignature;
      for (const bar of bars) for (const e of bar.events) {
        expect(e.beat).toBeGreaterThanOrEqual(0);
        expect(e.beat + e.duration, `${song.id} evento fuera del compás`).toBeLessThanOrEqual(ts.beatsPerBar);
        if (e.kind === 'chord_strum') expect(CHORDS.some((c) => c.id === e.chordId), e.chordId).toBe(true);
      }
      const total = totalBeats(bars, ts);
      for (const n of song.melody ?? []) expect(n.beat + n.duration, `${song.id} melodía`).toBeLessThanOrEqual(total);
      expect(flattenEvents(bars, ts).length).toBeGreaterThan(0);
    }
  });

  it('cada canción usa solo acordes que ya se han enseñado al desbloquearla', () => {
    const lessonOrder = (id: string) => getLesson(id)!.order;
    for (const song of SONGS) {
      if (!song.unlockedByLessonId) continue;
      const chords = new Set((song.bars ?? []).flatMap((b) => b.events.flatMap((e) => (e.kind === 'chord_strum' ? [e.chordId] : []))));
      for (const ch of chords) {
        expect(CHORD_LESSON[ch], `${song.id} usa ${ch} sin lección`).toBeDefined();
        expect(lessonOrder(CHORD_LESSON[ch]!)).toBeLessThanOrEqual(lessonOrder(song.unlockedByLessonId));
      }
    }
  });

  it('la canción tradicional lleva letra en cada compás cantado y melodía', () => {
    const sailor = getSong('song_trad_001')!;
    expect(sailor.melody!.length).toBeGreaterThan(40);
    expect(sailor.bars!.slice(0, 16).every((b) => b.lyric)).toBe(true);
  });
});
