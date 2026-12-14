/**
 * Marca centralizada. Cambia aquí el nombre visible.
 *
 * 14/12/2026: Samuel eligió publicar con el nombre neutro «Plec» (sin la marca Squier,
 * que pertenece a Fender). No usar logotipos de marcas de guitarras ni sugerir afiliación.
 * Los identificadores internos (base de datos «squier-guitarra», copias de seguridad)
 * NO cambian, para conservar el progreso guardado.
 */
export const BRAND = {
  appName: 'Plec',
  appTagline: 'Aprende guitarra desde el primer día',
  mascotName: 'Plec',
  isWorkingName: false,
  trademarkNotice:
    'App independiente para aprender guitarra eléctrica. No está afiliada a ningún fabricante de guitarras.',
} as const;

export type Brand = typeof BRAND;
