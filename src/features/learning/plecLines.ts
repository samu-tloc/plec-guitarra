import type { MascotMood } from '../../components/mascot/Mascot';

export interface PlecLine {
  text: string;
  mood: MascotMood;
}

/** Saludo según la hora del día. */
export function greeting(hour: number): string {
  if (hour < 6) return '¿Ensayo de madrugada? Me apunto.';
  if (hour < 13) return '¡Buenos días! ¿Afinamos y a tocar?';
  if (hour < 21) return '¡Buenas tardes! El escenario está listo.';
  return '¡Buenas noches! Un ratito de guitarra y a dormir.';
}

/** Lo que Plec dice al tocarlo: consejos cortos de guitarra y ánimo. Se recorren en orden. */
export const PLEC_TIPS: PlecLine[] = [
  { text: 'Pisa justo detrás del traste metálico: suena más limpio y cuesta menos.', mood: 'focused' },
  { text: 'Si duelen las yemas, para un momento. Salen callos en unas semanas, prometido.', mood: 'happy' },
  { text: '¡Eh, que me haces cosquillas!', mood: 'surprised' },
  { text: 'Mejor despacio y a tiempo que rápido y a trompicones.', mood: 'focused' },
  { text: 'Cinco minutos cada día valen más que una hora el domingo.', mood: 'happy' },
  { text: 'Cuenta en voz alta: «UNO, dos, tres, cuatro». Parece tonto, pero funciona.', mood: 'focused' },
  { text: 'Sin amplificador, acerca el móvil a las cuerdas para que te oiga.', mood: 'happy' },
  { text: 'Fallar un acorde y seguir es de músicos. Pararse es de ensayos.', mood: 'oops' },
  { text: '¡Hoy toca rockear!', mood: 'celebrating' },
];
