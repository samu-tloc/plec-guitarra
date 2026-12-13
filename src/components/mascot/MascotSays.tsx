import type { ReactNode } from 'react';
import { Mascot, type MascotMood } from './Mascot';

export function MascotSays({ mood = 'happy', size = 84, children }: { mood?: MascotMood; size?: number; children: ReactNode }) {
  return (
    <div className="mascot-say">
      <Mascot mood={mood} size={size} />
      <div className="speech" aria-live="polite">{children}</div>
    </div>
  );
}
