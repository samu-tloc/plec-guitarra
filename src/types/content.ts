import type { MelodyNote, TabBar, TimeSignature } from '../domain/music/tablature';
import type { SkillState } from '../domain/learning/skills';

export type IllustrationId = 'guitar_parts' | 'strings' | 'posture' | 'pick_grip' | 'tab_explained' | 'muted_strum' | 'volume_safety';

export type RightsStatus = 'original' | 'public_domain_verified' | 'licensed' | 'external_link_only';

export interface Song {
  id: string;
  title: string;
  artist: string;
  isOriginal: boolean;
  rightsStatus: RightsStatus;
  /** Nota visible sobre la procedencia. */
  rightsNote: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tuningId: 'standard_e';
  tempoBpm: number;
  timeSignature: TimeSignature;
  skillsRequired: string[];
  description: string;
  howToPlay: string[];
  /** Solo para piezas originales/licenciadas: contenido mostrable en la app. */
  bars?: TabBar[];
  /** Melodía de la canción (opcional): la app la toca de fondo para que suene a canción. */
  melody?: MelodyNote[];
  embeddedContentAllowed: boolean;
  /** Lección que la desbloquea (o null si está disponible desde el inicio). */
  unlockedByLessonId: string | null;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
}

export type Step =
  | { type: 'explain'; title: string; body: string[]; illustration?: IllustrationId; terms?: string[] }
  | {
      type: 'multiple_choice';
      question: string;
      illustration?: IllustrationId;
      options: { id: string; label: string }[];
      correctId: string;
      explanation: string;
      skillId?: string;
    }
  | { type: 'tuner'; title: string; intro: string }
  | {
      type: 'play_notes';
      title: string;
      instruction: string;
      targets: { string: number; fret: number }[];
      skillId: string;
    }
  | {
      type: 'rhythm_practice';
      title: string;
      instruction: string;
      bpm: number;
      beatsPerBar: number;
      bars: number;
      strum: 'muted' | 'chord';
      chordId?: string;
      skillId: string;
    }
  | { type: 'chord_shape'; chordId: string; instruction: string; checklist: string[]; skillId: string }
  | { type: 'play_song'; songId: string; intro: string; skillId: string };

export interface Lesson {
  id: string;
  levelId: string;
  order: number;
  title: string;
  /** "Hoy aprenderás a…" */
  goal: string;
  durationMinutes: number;
  prerequisites: string[];
  skills: string[];
  xp: number;
  steps: Step[];
}

export interface Level {
  id: string;
  title: string;
  subtitle: string;
  /** Lecciones disponibles en esta versión. */
  lessonIds: string[];
  /** Lo que llegará en próximas fases (texto, no interactivo). */
  comingSoon: string[];
}

/** Resultado de un paso: distingue claramente lo evaluado por audio de lo guiado. */
export type StepOutcome =
  | { kind: 'seen' }
  | { kind: 'answered'; correct: boolean; attempts: number }
  | { kind: 'audio_verified' }
  | { kind: 'guided' };

export function outcomeToSkillState(o: StepOutcome): SkillState {
  if (o.kind === 'audio_verified') return 'verified';
  if (o.kind === 'guided') return 'practiced';
  return 'seen';
}
