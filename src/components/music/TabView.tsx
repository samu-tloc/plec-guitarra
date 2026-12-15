import { useEffect, useRef } from 'react';
import type { TabBar, TimeSignature } from '../../domain/music/tablature';
import { flattenEvents } from '../../domain/music/tablature';
import { STANDARD_TUNING } from '../../domain/music/tuning';
import { getChord } from '../../data/chords/chords';
import { formatChordName } from '../../domain/music/chords';
import type { ChordNotation } from '../../domain/music/notes';
import './music.css';

/**
 * Tablatura visual: la línea de arriba es la 1.ª cuerda (la más fina).
 * Los rasgueos se muestran con flechas y los apagados con «✕».
 */
export function TabView({ bars, timeSignature, currentBeat = null, notation = 'both', label }: {
  bars: TabBar[]; timeSignature: TimeSignature; currentBeat?: number | null; notation?: ChordNotation; label: string;
}) {
  const beatW = 56, left = 46, top = 34, gapY = 20;
  const scroller = useRef<HTMLDivElement>(null);
  // Sigue al metrónomo: mantiene el pulso actual a un tercio del ancho visible.
  useEffect(() => {
    const el = scroller.current;
    if (!el || currentBeat === null) return;
    const x = left + Math.max(0, currentBeat) * beatW;
    const target = Math.max(0, x - el.clientWidth / 3);
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof el.scrollTo === 'function') el.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
    else el.scrollLeft = target;
  }, [currentBeat]);
  const total = bars.length * timeSignature.beatsPerBar;
  const width = left + total * beatW + 16;
  const height = top + gapY * 5 + 34;
  const events = flattenEvents(bars, timeSignature);
  const yFor = (stringNumber: number) => top + (stringNumber - 1) * gapY;
  const textAlt = events
    .map((e) =>
      e.kind === 'note' ? `cuerda ${e.string} ${e.fret === 0 ? 'al aire' : `traste ${e.fret}`}` : e.kind === 'mute_strum' ? 'rasgueo apagado' : `rasgueo ${e.chordId}`,
    )
    .join(', ');
  return (
    <div className="tab-scroll" ref={scroller}>
      <svg className="tab-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label}. ${textAlt}.`}>
        {currentBeat !== null && currentBeat >= 0 && currentBeat < total && (
          <rect x={left + currentBeat * beatW - 4} y={6} width={beatW} height={height - 12} rx={10} fill="var(--c-sun-soft)" stroke="var(--c-sun)" strokeWidth={2} />
        )}
        {STANDARD_TUNING.slice().reverse().map((s) => (
          <g key={s.number}>
            <text x={8} y={yFor(s.number) + 4} fontSize="11" fontWeight="800" fill="var(--c-ink-soft)">{s.number}·{s.pitchClass}</text>
            <line x1={left - 8} x2={width - 8} y1={yFor(s.number)} y2={yFor(s.number)} stroke="#b8a796" strokeWidth={1 + (s.number - 1) * 0.25} />
          </g>
        ))}
        {bars.map((_, i) => (
          <g key={`bar${i}`}>
            <line x1={left - 8 + i * timeSignature.beatsPerBar * beatW} x2={left - 8 + i * timeSignature.beatsPerBar * beatW} y1={top} y2={yFor(6)} stroke="var(--c-ink)" strokeWidth={2} />
            <text x={left - 4 + i * timeSignature.beatsPerBar * beatW} y={height - 6} fontSize="10" fill="var(--c-ink-soft)">{i + 1}</text>
          </g>
        ))}
        <line x1={width - 8} x2={width - 8} y1={top} y2={yFor(6)} stroke="var(--c-ink)" strokeWidth={3} />
        {events.map((e, i) => {
          const x = left + e.absoluteBeat * beatW + beatW / 2 - 4;
          const half = e.absoluteBeat % 1 !== 0;
          if (e.kind === 'note') {
            const y = yFor(e.string);
            return (
              <g key={i}>
                <rect x={x - 10} y={y - 10} width={20} height={20} rx={6} fill="var(--c-surface)" stroke="var(--c-primary-strong)" strokeWidth={2} />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="var(--c-primary-strong)">{e.fret}</text>
              </g>
            );
          }
          const mid = (yFor(1) + yFor(6)) / 2;
          if (e.kind === 'mute_strum') {
            return (
              <g key={i}>
                <line x1={x} x2={x} y1={yFor(1) - 4} y2={yFor(6) + 4} stroke="var(--c-ink-soft)" strokeWidth={2} strokeDasharray="3 3" />
                <rect x={x - 10} y={mid - 10} width={20} height={20} rx={6} fill="var(--c-surface)" stroke="var(--c-ink-soft)" strokeWidth={2} />
                <text x={x} y={mid + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="var(--c-ink-soft)">✕</text>
                <text x={x} y={yFor(6) + 18} textAnchor="middle" fontSize="12" fontWeight="900" fill="var(--c-ink-soft)">{e.direction === 'down' ? '↓' : '↑'}</text>
              </g>
            );
          }
          const showName = i === 0 || events[i - 1]?.kind !== 'chord_strum' || (events[i - 1] as { chordId?: string }).chordId !== e.chordId || e.beat === 0;
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={yFor(1) - 2} y2={yFor(6) + 2} stroke="var(--c-teal)" strokeWidth={half ? 2 : 3} strokeLinecap="round" opacity={half ? 0.8 : 1} />
              <path d={e.direction === 'down' ? `M${x - 5} ${yFor(6) - 4} L${x} ${yFor(6) + 4} L${x + 5} ${yFor(6) - 4}` : `M${x - 5} ${yFor(1) + 4} L${x} ${yFor(1) - 4} L${x + 5} ${yFor(1) + 4}`} fill="none" stroke="var(--c-teal)" strokeWidth={3} strokeLinecap="round" />
              {showName && e.beat === 0 && (
                <text x={x - 6} y={18} fontSize="12" fontWeight="800" fill="var(--c-teal)">{formatChordName(getChord(e.chordId), notation === 'both' ? 'international' : notation)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function TabLegend() {
  return (
    <p className="xsmall muted" style={{ margin: 0 }}>
      Línea de arriba = 1.ª cuerda (la más fina). Número = traste (0 = al aire). ✕ = rasgueo apagado. Flecha verde = rasgueo del acorde: hacia abajo (↓) o hacia arriba (↑).
    </p>
  );
}
