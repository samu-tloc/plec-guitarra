/**
 * Marca centralizada. Cambia aquí el nombre visible antes de cualquier publicación.
 *
 * "Squier" es una marca registrada de Fender Musical Instruments Corporation.
 * Se usa solo como nombre de trabajo privado (la guitarra del usuario es una Squier).
 * No usar logotipos de Fender/Squier ni sugerir afiliación oficial.
 */
export const BRAND = {
  appName: 'Squier',
  appTagline: 'Tu guitarra, desde el primer día',
  mascotName: 'Plec',
  isWorkingName: true,
  trademarkNotice:
    '«Squier» es una marca de Fender. Aquí es solo un nombre de trabajo privado: esta app no está afiliada, patrocinada ni aprobada por Fender.',
} as const;

export type Brand = typeof BRAND;
