import type { ReactNode } from 'react';
import { BRAND } from '../../config/brand';
import './mascot.css';
import { wobble } from './wobble';

/**
 * Plec, la púa. Estilo «boceto vivo» (elegido por Samuel el 13/12/2026):
 * dibujo a tinta sobre crema con trazo ligeramente tembloroso, ojos de punto,
 * brazos de alambre, manos de manopla y zapatillas rojas.
 * Piezas separadas (cuerpo, ojos, boca, brazos, piernas, accesorios) para animarlo con CSS.
 */
export type MascotMood = 'happy' | 'focused' | 'surprised' | 'tired' | 'celebrating' | 'oops';

const MOOD_LABEL: Record<MascotMood, string> = {
  happy: 'contento',
  focused: 'concentrado',
  surprised: 'sorprendido',
  tired: 'con ganas de verte',
  celebrating: 'celebrando',
  oops: 'tras un fallo',
};

const INK = '#1b1712';
const RED = '#c8462a';
const BODY = wobble('M100 214 C88 214 28 150 22 94 C17 50 46 26 100 26 C154 26 183 50 178 94 C172 150 112 214 100 214 Z', 2.2, 7);
const SW = 4.5;

const line = (d: string, cls?: string) => <path className={cls} d={wobble(d)} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />;
const Hand = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 8} ${y + 2} q-2 -12 8 -12 q10 0 8 12 q-2 8 -8 8 q-6 0 -8 -8 Z`} fill="#fff" stroke={INK} strokeWidth="3" />
);

function Arms({ mood }: { mood: MascotMood }): { back: ReactNode; front: ReactNode } {
  switch (mood) {
    case 'celebrating':
    case 'surprised':
      return {
        back: (
          <>
            <g className="mascot__arm-l">{line('M30 110 Q16 86 12 60')}<Hand x={11} y={54} /></g>
            <g className="mascot__arm-r">{line('M170 110 Q184 86 188 60')}<Hand x={189} y={54} /></g>
          </>
        ),
        front: null,
      };
    case 'focused':
      return {
        back: null,
        front: (
          <>
            <g className="mascot__arm-l">{line('M28 120 Q40 150 70 148')}<Hand x={76} y={148} /></g>
            <g className="mascot__arm-r">{line('M172 120 Q160 150 130 148')}<Hand x={124} y={148} /></g>
          </>
        ),
      };
    case 'oops':
    case 'tired':
      // La mano izquierda sube a la cabeza: va por DELANTE del cuerpo para que se vea.
      return {
        back: <g className="mascot__arm-r">{line('M168 120 Q186 140 180 166')}<Hand x={180} y={172} /></g>,
        front: <g className="mascot__arm-l">{line('M24 112 Q14 80 40 62')}<Hand x={46} y={58} /></g>,
      };
    default:
      return {
        back: (
          <>
            <g className="mascot__arm-l">{line('M30 120 Q18 140 14 158')}<Hand x={13} y={163} /></g>
            <g className="mascot__arm-r mascot__wave">{line('M170 116 Q186 104 190 84')}<Hand x={191} y={78} /></g>
          </>
        ),
        front: null,
      };
  }
}

function Face({ mood }: { mood: MascotMood }) {
  const brows =
    mood === 'focused' ? 'M66 80 L92 86 M108 86 L134 80'
    : mood === 'oops' || mood === 'tired' ? 'M68 74 Q80 70 92 78 M108 78 Q120 70 132 74'
    : mood === 'surprised' ? 'M68 70 Q80 62 92 70 M108 70 Q120 62 132 70'
    : 'M68 76 Q80 68 92 76 M108 76 Q120 68 132 76';
  return (
    <>
      {mood !== 'celebrating' && <path d={wobble(brows)} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />}
      <g className="mascot__eyes">
        {mood === 'celebrating' ? (
          <path d="M68 96 Q80 82 92 96 M108 96 Q120 82 132 96" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <circle cx={mood === 'oops' ? 78 : 80} cy="96" r={mood === 'surprised' ? 8 : mood === 'focused' ? 5 : 6.5} fill={INK} />
            <circle cx={mood === 'oops' ? 118 : 120} cy="96" r={mood === 'surprised' ? 8 : mood === 'focused' ? 5 : 6.5} fill={INK} />
            {mood !== 'focused' && (
              <>
                <circle cx={mood === 'oops' ? 80 : 82} cy="94" r="2" fill="#fff" />
                <circle cx={mood === 'oops' ? 120 : 122} cy="94" r="2" fill="#fff" />
              </>
            )}
          </>
        )}
      </g>
      {mood === 'celebrating' && (
        <>
          <path d="M80 116 Q100 148 120 116 Z" fill={RED} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M86 118 H114" stroke="#fff" strokeWidth="3" />
        </>
      )}
      {mood === 'happy' && <path d="M80 116 Q100 140 120 116 Q100 122 80 116 Z" fill={RED} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}
      {mood === 'focused' && (
        <>
          <path d="M88 126 Q100 122 112 126" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />
          <path d="M106 126 q6 8 1 11 q-5 -1 -4 -10" fill={RED} stroke={INK} strokeWidth="2.5" />
        </>
      )}
      {(mood === 'oops' || mood === 'tired') && (
        <>
          <path d="M86 128 Q93 121 100 128 Q107 135 114 128" stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />
          <path d="M142 72 q6 10 0 14 q-6 -4 0 -14 Z" fill="#9fd3b8" stroke={INK} strokeWidth="2.5" />
        </>
      )}
      {mood === 'surprised' && <ellipse cx="100" cy="128" rx="8" ry="10" fill={RED} stroke={INK} strokeWidth={SW} />}
    </>
  );
}

function Accessory({ id }: { id: string }) {
  switch (id) {
    case 'sunglasses':
      return (
        <g>
          <path d="M56 90 H144" stroke={INK} strokeWidth="4.5" />
          <path d="M56 88 Q55 110 77 111 Q95 111 95 94 Q95 86 77 86 Z" fill="#1d2b26" stroke={INK} strokeWidth="3.5" />
          <path d="M105 94 Q105 111 123 111 Q145 110 144 88 L123 86 Q105 86 105 94 Z" fill="#1d2b26" stroke={INK} strokeWidth="3.5" />
          <path d="M64 94 l10 -2 M113 94 l10 -2" stroke="#9fd3b8" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'bandana':
      return (
        <g>
          <path d="M30 64 Q100 30 170 64 L166 78 Q100 48 34 78 Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {[[64, 60], [100, 50], [136, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill="#f6eedb" />)}
          <path d="M168 70 L190 58 L184 78 Z M168 72 L188 86 L170 88 Z" fill={RED} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      );
    case 'hat':
      return (
        <g transform="translate(0 -2)">
          <path d="M44 44 Q100 54 156 44 Q164 50 154 56 Q100 66 46 56 Q36 50 44 44 Z" fill="#2a2420" stroke={INK} strokeWidth="4" />
          <path d="M64 46 Q62 12 100 10 Q138 12 136 46 Q100 54 64 46 Z" fill="#3d332b" stroke={INK} strokeWidth="4" />
          <path d="M65 38 Q100 46 135 38 L136 46 Q100 54 64 46 Z" fill="#c99a3b" stroke={INK} strokeWidth="3" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M26 94 Q24 18 100 16 Q176 18 174 94" stroke={INK} strokeWidth="9" fill="none" />
          <path d="M26 94 Q24 18 100 16 Q176 18 174 94" stroke="#c99a3b" strokeWidth="4" fill="none" />
          <rect x="10" y="80" width="24" height="38" rx="9" fill="#2a2420" stroke={INK} strokeWidth="4" />
          <rect x="166" y="80" width="24" height="38" rx="9" fill="#2a2420" stroke={INK} strokeWidth="4" />
        </g>
      );
    default:
      return null;
  }
}

export function Mascot({
  mood = 'happy',
  size = 120,
  animated = true,
  title,
  accessories = [],
}: {
  mood?: MascotMood;
  size?: number;
  animated?: boolean;
  title?: string;
  /** Accesorios puestos (ids de la tienda de Plec). */
  accessories?: string[];
}) {
  const label = title ?? `${BRAND.mascotName}, la púa, ${MOOD_LABEL[mood]}`;
  const arms = Arms({ mood });
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg className={`mascot mascot--${mood}${animated ? ' mascot--animated' : ''}`} width={size} height={size * 1.31} viewBox="0 -18 200 262" style={{ overflow: 'visible' }} {...a11y}>
      <ellipse className="mascot__shadow" cx="100" cy="242" rx="44" ry="5" fill={INK} opacity="0.12" />
      <g className="mascot__whole">
        {arms.back}
        <g className="mascot__legs">
          {line('M90 204 Q86 220 84 232')}
          {line('M110 204 Q114 220 116 232')}
          <path d="M66 238 q0 -10 18 -8 q8 1 8 8 Z" fill={RED} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M134 238 q0 -10 -18 -8 q-8 1 -8 8 Z" fill={RED} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M64 239 H94 M106 239 H136" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
        <path d={BODY} fill="#fbf6ea" />
        <path d="M128 34 C176 56 176 130 110 206" stroke="#e0892f" strokeWidth="16" fill="none" opacity="0.35" strokeLinecap="round" />
        <path className="mascot__body" d={BODY} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M48 70 C50 56 60 46 74 42" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="62" cy="114" rx="8" ry="4.5" fill={RED} opacity="0.35" />
        <ellipse cx="138" cy="114" rx="8" ry="4.5" fill={RED} opacity="0.35" />
        <Face mood={mood} />
        {accessories.map((a) => <Accessory key={a} id={a} />)}
        {arms.front}
      </g>
    </svg>
  );
}
