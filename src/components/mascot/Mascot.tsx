import { useId } from 'react';
import { BRAND } from '../../config/brand';
import './mascot.css';

export type MascotMood = 'happy' | 'focused' | 'surprised' | 'tired' | 'celebrating';

const MOOD_LABEL: Record<MascotMood, string> = {
  happy: 'contento',
  focused: 'concentrado',
  surprised: 'sorprendido',
  tired: 'cansado',
  celebrating: 'celebrando',
};

/**
 * Mascota original: una púa redondeada con ojos, boca y extremidades pequeñas.
 * Pocas piezas separadas (cuerpo, ojos, boca, brazos, piernas) para animarla fácilmente.
 */
export function Mascot({ mood = 'happy', size = 120, animated = true, title }: { mood?: MascotMood; size?: number; animated?: boolean; title?: string }) {
  const gid = useId().replace(/:/g, '');
  const label = title ?? `${BRAND.mascotName}, la púa, ${MOOD_LABEL[mood]}`;
  const armsUp = mood === 'celebrating' || mood === 'surprised';
  return (
    <svg
      className={`mascot mascot--${mood}${animated ? ' mascot--animated' : ''}`}
      width={size}
      height={size * 1.17}
      viewBox="0 0 120 140"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`body-${gid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="0.55" stopColor="#f2643d" />
          <stop offset="1" stopColor="#d9442a" />
        </linearGradient>
      </defs>
      <g className="mascot__shadow"><ellipse cx="60" cy="136" rx="26" ry="3.5" fill="#2b1a3f" opacity="0.12" /></g>
      <g className="mascot__whole">
        {/* Piernas */}
        <g className="mascot__legs" stroke="#2b1a3f" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M53 118 L50 131" />
          <path d="M67 118 L70 131" />
          <path d="M45 132 h8" />
          <path d="M67 132 h8" />
        </g>
        {/* Brazos */}
        <g className="mascot__arms" stroke="#2b1a3f" strokeWidth="4" strokeLinecap="round" fill="none">
          {armsUp ? (
            <>
              <path className="mascot__arm-l" d="M16 62 Q6 50 8 36" />
              <path className="mascot__arm-r" d="M104 62 Q114 50 112 36" />
            </>
          ) : (
            <>
              <path className="mascot__arm-l" d="M16 66 Q4 74 8 88" />
              <path className="mascot__arm-r" d="M104 66 Q116 74 112 88" />
            </>
          )}
        </g>
        {/* Cuerpo: silueta de púa */}
        <path
          className="mascot__body"
          d="M60 126 C50 126 12 76 12 46 C12 20 34 8 60 8 C86 8 108 20 108 46 C108 76 70 126 60 126 Z"
          fill={`url(#body-${gid})`}
          stroke="#2b1a3f"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M30 30 C36 20 48 16 58 16" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* Mejillas */}
        <ellipse cx="32" cy="66" rx="7" ry="4.5" fill="#ff8fa3" opacity="0.55" />
        <ellipse cx="88" cy="66" rx="7" ry="4.5" fill="#ff8fa3" opacity="0.55" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === 'tired' && <path d="M96 30 q5 8 0 11 q-5 -3 0 -11 Z" fill="#7cc6ff" stroke="#2b1a3f" strokeWidth="1.5" />}
        {mood === 'celebrating' && (
          <g className="mascot__sparkles" fill="#ffc23d" stroke="#2b1a3f" strokeWidth="1.2">
            <path d="M8 18 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5 Z" />
            <path d="M110 14 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 Z" />
          </g>
        )}
      </g>
    </svg>
  );
}

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'celebrating') {
    return (
      <g stroke="#2b1a3f" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M36 52 Q44 42 52 52" />
        <path d="M68 52 Q76 42 84 52" />
      </g>
    );
  }
  const big = mood === 'surprised';
  const rx = big ? 9 : 8;
  const ry = big ? 11 : 9.5;
  return (
    <g className="mascot__eyes">
      <ellipse cx="44" cy="50" rx={rx} ry={ry} fill="#fff" stroke="#2b1a3f" strokeWidth="3" />
      <ellipse cx="76" cy="50" rx={rx} ry={ry} fill="#fff" stroke="#2b1a3f" strokeWidth="3" />
      <circle cx={mood === 'focused' ? 46 : 45} cy={mood === 'tired' ? 54 : 51} r={big ? 4 : 4.5} fill="#2b1a3f" />
      <circle cx={mood === 'focused' ? 78 : 77} cy={mood === 'tired' ? 54 : 51} r={big ? 4 : 4.5} fill="#2b1a3f" />
      <circle cx="47" cy="48" r="1.6" fill="#fff" />
      <circle cx="79" cy="48" r="1.6" fill="#fff" />
      {(mood === 'focused' || mood === 'tired') && (
        <g fill="#f2643d" stroke="#2b1a3f" strokeWidth="3" strokeLinejoin="round">
          <path d={mood === 'focused' ? 'M35 44 L53 47 L53 40 L35 40 Z' : 'M35 49 Q44 45 53 49 L53 40 L35 40 Z'} />
          <path d={mood === 'focused' ? 'M85 44 L67 47 L67 40 L85 40 Z' : 'M67 49 Q76 45 85 49 L85 40 L67 40 Z'} />
        </g>
      )}
    </g>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  const common = { stroke: '#2b1a3f', strokeWidth: 3.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (mood) {
    case 'happy':
      return <path d="M48 72 Q60 84 72 72" fill="none" {...common} />;
    case 'focused':
      return <path d="M52 76 Q60 73 68 76" fill="none" {...common} />;
    case 'surprised':
      return <ellipse cx="60" cy="78" rx="6" ry="7.5" fill="#7a1f2b" {...common} />;
    case 'tired':
      return <path d="M50 78 q5 -4 10 0 t10 0" fill="none" {...common} />;
    case 'celebrating':
      return <path d="M45 70 Q60 92 75 70 Z" fill="#7a1f2b" {...common} />;
  }
}
