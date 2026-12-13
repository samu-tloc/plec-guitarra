import { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { useMicrophone } from '../audio/useMicrophone';
import { MicPanel, readingMessage } from '../audio/MicPanel';
import { formatNoteName, type NearestNote } from '../../domain/music/notes';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';
import { Notice } from '../../components/ui/Notice';

/** Detector libre de notas sueltas: muestra solo notas confirmadas por varias lecturas. */
export function NoteDetectorPage() {
  const { settings } = useAppStore();
  const [history, setHistory] = useState<NearestNote[]>([]);
  const mic = useMicrophone((r) => {
    if (r.state === 'pitch' && r.stable) {
      const n = r.stable;
      setHistory((h) => (h[0]?.midi === n.midi ? h : [n, ...h].slice(0, 12)));
    }
  });
  usePracticeTimer(mic.listening, 'notes');
  const r = mic.reading;
  const msg = readingMessage(r);
  const current = r?.state === 'pitch' ? r.stable : null;
  return (
    <div className="stack">
      <PageHeader title="Detector de notas" backTo="/entrenar" />
      <Notice tone="info">Escucha <strong>una nota cada vez</strong>. Con acordes (varias cuerdas a la vez) dirá que no está seguro: eso es correcto, no un fallo.</Notice>
      <MicPanel mic={mic}>
        <div className="card center" aria-live="polite">
          <div className="gauge-note">{current ? `${formatNoteName(current.nameIntl, settings.chordNotation === 'both' ? 'es' : settings.chordNotation)}${current.octave}` : '–'}</div>
          {current && settings.chordNotation === 'both' && <div style={{ fontWeight: 800 }}>{current.nameIntl}{current.octave}</div>}
          <p style={{ margin: 0, fontWeight: 700 }}>{msg.text}</p>
          {r?.confidence != null && <p className="xsmall muted" style={{ margin: 0 }}>Confianza {Math.round(r.confidence * 100)} % {r.frequency ? `· ${r.frequency.toFixed(1)} Hz` : ''}</p>}
        </div>
      </MicPanel>
      {history.length > 0 && (
        <section className="card" aria-label="Últimas notas detectadas">
          <h2 style={{ fontSize: 'var(--fs-md)' }}>Últimas notas</h2>
          <div className="row">
            {history.map((n, i) => (
              <span key={i} className="chip">{formatNoteName(n.nameIntl, settings.chordNotation)}{n.octave}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
