import { useRef, useState } from 'react';
import { useMicrophone } from '../audio/useMicrophone';
import { MicPanel, readingMessage } from '../audio/MicPanel';
import { STANDARD_TUNING, nearestOpenString, tuneStatus, IN_TUNE_CENTS } from '../../domain/music/tuning';
import { formatNoteName } from '../../domain/music/notes';
import { playReferenceNote } from '../../services/audio/referenceTones';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';
import { Button } from '../../components/ui/Button';
import type { Reading } from '../../services/audio/pitch/tracker';

const HOLD_MS = 700;

const STATUS_TEXT = {
  in_tune: '¡Afinada!',
  close_flat: 'Casi: un pelín grave. Tensa muy poco.',
  close_sharp: 'Casi: un pelín aguda. Afloja muy poco.',
  flat: 'Grave: tensa la cuerda (gira la clavija poco a poco).',
  sharp: 'Aguda: afloja la cuerda poco a poco.',
} as const;

/**
 * Afinador de cuerdas al aire. Solo marca una cuerda como afinada si el audio
 * la detecta dentro de ±5 cents durante 0,7 s seguidos.
 */
export function TunerView({ onStringTuned }: { onStringTuned?: (stringNumber: number) => void }) {
  const { settings } = useAppStore();
  const [tuned, setTuned] = useState<Set<number>>(new Set());
  const [manualTarget, setManualTarget] = useState<number | null>(null);
  const holdStart = useRef<{ string: number; t: number } | null>(null);
  const tunedRef = useRef(tuned);

  const handleReading = (r: Reading) => {
    if (r.state !== 'pitch' || !r.stable) {
      holdStart.current = null;
      return;
    }
    const match = nearestOpenString(r.stable.targetFrequency * Math.pow(2, r.stable.cents / 1200), settings.a4Frequency);
    if (manualTarget !== null && match.string.number !== manualTarget) {
      holdStart.current = null;
      return;
    }
    if (Math.abs(match.cents) <= IN_TUNE_CENTS) {
      const now = performance.now();
      if (!holdStart.current || holdStart.current.string !== match.string.number) holdStart.current = { string: match.string.number, t: now };
      else if (now - holdStart.current.t >= HOLD_MS) {
        const n = match.string.number;
        if (!tunedRef.current.has(n)) {
          const next = new Set(tunedRef.current).add(n);
          tunedRef.current = next;
          setTuned(next);
          onStringTuned?.(n);
        }
      }
    } else holdStart.current = null;
  };

  const mic = useMicrophone(handleReading);
  usePracticeTimer(mic.listening, 'tuner');
  const r = mic.reading;
  const freq = r?.state === 'pitch' && r.frequency ? r.frequency : null;
  const match = freq ? nearestOpenString(freq, settings.a4Frequency) : null;
  const shown = match && (manualTarget === null || match.string.number === manualTarget) ? match : null;
  const status = shown ? tuneStatus(shown.cents) : null;
  const msg = readingMessage(r);
  const needle = shown ? Math.max(-50, Math.min(50, shown.cents)) : 0;

  return (
    <div className="stack">
      <MicPanel mic={mic}>
        <div className="card center stack-sm" aria-live="polite" style={{ background: status === 'in_tune' ? 'var(--c-teal-soft)' : undefined }}>
          <div className="gauge-note">{shown ? `${shown.string.number}.ª` : '–'}</div>
          <div style={{ fontWeight: 800 }}>
            {shown ? `${shown.string.nameEs} · ${shown.string.pitchClass}` : manualTarget ? `Toca la ${manualTarget}.ª cuerda` : 'Toca una cuerda al aire'}
          </div>
          <svg viewBox="0 0 300 70" className="diagram" role="img" aria-label={shown ? `Desviación: ${Math.round(shown.cents)} cents` : 'Sin lectura'} style={{ maxWidth: 360, margin: '0 auto' }}>
            <rect x="10" y="28" width="280" height="14" rx="7" fill="var(--c-surface-2)" />
            <rect x={150 - 14} y="24" width="28" height="22" rx="6" fill="var(--c-teal-soft)" stroke="var(--c-teal)" />
            {[-50, -25, 0, 25, 50].map((c) => (
              <text key={c} x={150 + c * 2.7} y="64" fontSize="11" textAnchor="middle" fill="var(--c-ink-soft)">{c > 0 ? `+${c}` : c}</text>
            ))}
            {shown && (
              <g style={{ transition: 'transform 0.1s' }} transform={`translate(${needle * 2.7} 0)`}>
                <path d="M150 8 L158 22 L142 22 Z" fill={status === 'in_tune' ? 'var(--c-teal)' : 'var(--c-primary-strong)'} />
                <rect x="148" y="20" width="4" height="30" rx="2" fill={status === 'in_tune' ? 'var(--c-teal)' : 'var(--c-primary-strong)'} />
              </g>
            )}
          </svg>
          <p style={{ fontWeight: 750, margin: 0 }}>
            {status ? STATUS_TEXT[status] : msg.text}
          </p>
          {r?.state === 'pitch' && r.note && (
            <p className="xsmall muted" style={{ margin: 0 }}>
              Oigo {formatNoteName(r.note.nameIntl, settings.chordNotation)}{r.note.octave} · {r.frequency?.toFixed(1)} Hz · confianza {Math.round((r.confidence ?? 0) * 100)} %
            </p>
          )}
        </div>
      </MicPanel>

      <section aria-label="Cuerdas" className="stack-sm">
        <div className="row-between">
          <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Cuerdas ({tuned.size}/6 afinadas)</h2>
          {manualTarget !== null && <Button variant="ghost" size="sm" onClick={() => setManualTarget(null)}>Detectar cuerda automáticamente</Button>}
        </div>
        <div className="string-pills">
          {STANDARD_TUNING.map((s) => (
            <button
              key={s.number}
              type="button"
              className="string-pill"
              data-state={tuned.has(s.number) ? 'done' : manualTarget === s.number || shown?.string.number === s.number ? 'active' : 'idle'}
              aria-pressed={manualTarget === s.number}
              aria-label={`Cuerda ${s.number}, ${s.nameEs} (${s.pitchClass})${tuned.has(s.number) ? ', afinada' : ''}. Elegir y oír sonido de referencia.`}
              onClick={() => {
                setManualTarget(s.number);
                void playReferenceNote(s.midi, settings.volume, settings.a4Frequency);
              }}
            >
              <span>{tuned.has(s.number) ? '✓' : `${s.number}.ª`}</span>
              <small>{s.pitchClass}</small>
            </button>
          ))}
        </div>
        <p className="xsmall muted" style={{ margin: 0 }}>
          Pulsa una cuerda para fijarla y oír un sonido de referencia sintetizado (sirve para afinar de oído si no usas el micrófono).
        </p>
      </section>
    </div>
  );
}
