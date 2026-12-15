/**
 * Estados de una habilidad. Se separa «lo he visto» de «lo puedo tocar»,
 * y lo practicado sin evaluación de lo verificado por audio.
 */
export type SkillState = 'seen' | 'practiced' | 'verified';

export const SKILL_STATE_ORDER: Record<SkillState, number> = { seen: 1, practiced: 2, verified: 3 };

export const SKILL_STATE_LABEL: Record<SkillState, string> = {
  seen: 'Vista',
  practiced: 'Practicada (sin evaluar)',
  verified: 'Verificada por audio',
};

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  /** Si la app puede verificarla por audio en esta versión. */
  audioVerifiable: boolean;
}

export const SKILLS: SkillDefinition[] = [
  { id: 'guitar_parts', name: 'Partes de la guitarra', description: 'Cuerpo, mástil, trastes, clavijas y pastillas.', audioVerifiable: false },
  { id: 'string_names', name: 'Nombres de las cuerdas', description: 'De la 6.ª a la 1.ª: Mi, La, Re, Sol, Si, Mi.', audioVerifiable: false },
  { id: 'tuning', name: 'Afinar', description: 'Dejar cada cuerda en su nota.', audioVerifiable: true },
  { id: 'single_notes', name: 'Notas sueltas', description: 'Tocar una sola cuerda con la púa y que suene limpia.', audioVerifiable: true },
  { id: 'tablature_basics', name: 'Leer tablatura', description: 'Seis líneas, números de traste y orden de lectura.', audioVerifiable: false },
  { id: 'steady_pulse', name: 'Pulso constante', description: 'Tocar a la vez que el metrónomo sin acelerar ni frenar.', audioVerifiable: false },
  { id: 'muted_strum', name: 'Rasgueo apagado', description: 'Rasguear con las cuerdas apagadas para marcar el ritmo.', audioVerifiable: false },
  { id: 'chord_Em', name: 'Acorde Mi menor · Em', description: 'Primer acorde: dos dedos y seis cuerdas.', audioVerifiable: false },
  { id: 'chord_Am', name: 'Acorde La menor · Am', description: 'Tres dedos y cinco cuerdas: la 6.ª no suena.', audioVerifiable: false },
  { id: 'chord_change_Em_Am', name: 'Cambio Em ↔ Am', description: 'Pasar de Mi menor a La menor a tiempo, sin parar el ritmo.', audioVerifiable: false },
  { id: 'strum_down_up', name: 'Rasgueo abajo-arriba', description: 'La mano como un péndulo: abajo en el pulso, arriba entre pulsos.', audioVerifiable: false },
  { id: 'first_song', name: 'Tu primera canción', description: 'Acompañar una canción conocida de principio a fin.', audioVerifiable: false },
];

export function getSkill(id: string): SkillDefinition | undefined {
  return SKILLS.find((s) => s.id === id);
}

/** Nunca se baja de estado: solo se sube. */
export function upgradeSkill(current: SkillState | undefined, next: SkillState): SkillState {
  if (!current) return next;
  return SKILL_STATE_ORDER[next] > SKILL_STATE_ORDER[current] ? next : current;
}
