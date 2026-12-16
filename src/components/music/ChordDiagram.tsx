import type { ChordShape } from '../../domain/music/chords';
import { formatChordName, FINGER_NAMES } from '../../domain/music/chords';
import type { ChordNotation } from '../../domain/music/notes';
import { STANDARD_TUNING } from '../../domain/music/tuning';
import './music.css';

/** Diagrama vertical: cuerdas de la 6.ª (izquierda) a la 1.ª (derecha), cejuela arriba. */
export function ChordDiagram({ chord, notation = 'both', width = 200 }: { chord: ChordShape; notation?: ChordNotation; width?: number }) {
  const frets = 4;
  const left = 30, top = 46, gapX = 28, gapY = 36;
  const w = left * 2 + gapX * 5;
  const h = top + gapY * frets + 30;
  const description = chord.frets
    .map((f, i) => {
      const s = STANDARD_TUNING[i]!;
      if (f === 'x') return `cuerda ${s.number}: no se toca`;
      if (f === 0) return `cuerda ${s.number}: al aire`;
      const finger = chord.fingers[i];
      return `cuerda ${s.number}: traste ${f}${finger ? `, dedo ${FINGER_NAMES[finger]}` : ''}`;
    })
    .join('; ');
  return (
    <figure style={{ margin: 0, maxWidth: width }}>
      <svg className="diagram" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Diagrama de ${formatChordName(chord, 'both')}. ${description}.`}>
        <rect x={left} y={top} width={gapX * 5} height={gapY * frets} fill="#fdf3e4" />
        <rect x={left - 2} y={top - 6} width={gapX * 5 + 4} height={7} rx="2" fill="var(--c-ink)" />
        {Array.from({ length: frets + 1 }, (_, i) => (
          <line key={`f${i}`} x1={left} x2={left + gapX * 5} y1={top + i * gapY} y2={top + i * gapY} stroke="#9c8a7a" strokeWidth={2} />
        ))}
        {STANDARD_TUNING.map((_s, i) => (
          <line key={`s${i}`} x1={left + i * gapX} x2={left + i * gapX} y1={top} y2={top + gapY * frets} stroke="#6d5a4a" strokeWidth={3 - i * 0.35} />
        ))}
        {chord.frets.map((f, i) => {
          const x = left + i * gapX;
          if (f === 'x')
            return (
              <g key={i} stroke="var(--c-danger)" strokeWidth="3" strokeLinecap="round">
                <line x1={x - 6} y1={20} x2={x + 6} y2={32} />
                <line x1={x + 6} y1={20} x2={x - 6} y2={32} />
              </g>
            );
          if (f === 0) return <circle key={i} cx={x} cy={26} r={7} fill="none" stroke="var(--c-teal)" strokeWidth="3" />;
          const cy = top + (f - 0.5) * gapY;
          return (
            <g key={i}>
              <circle cx={x} cy={cy} r={12} fill="var(--c-primary-strong)" />
              <text x={x} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{chord.fingers[i] ?? ''}</text>
            </g>
          );
        })}
        {STANDARD_TUNING.map((s, i) => (
          <text key={`l${i}`} x={left + i * gapX} y={h - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--c-ink-soft)">{s.number}</text>
        ))}
      </svg>
      <figcaption className="center" style={{ fontWeight: 800, marginTop: 4 }}>{formatChordName(chord, notation)}</figcaption>
      <p className="finger-legend" aria-hidden="true">
        {[...new Set(chord.fingers.filter((f): f is number => typeof f === 'number'))].sort().map((f) => (
          <span key={f}><b className="finger-legend__dot">{f}</b> {FINGER_NAMES[f]}</span>
        ))}
      </p>
    </figure>
  );
}

export function ChordLegend() {
  return (
    <p className="xsmall muted" style={{ margin: 0 }}>
      Números en los círculos = dedo (1 índice, 2 medio, 3 anular, 4 meñique). ○ = cuerda al aire. ✕ = no se toca. Abajo, número de cuerda.
    </p>
  );
}
