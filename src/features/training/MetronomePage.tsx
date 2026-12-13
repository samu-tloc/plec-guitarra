import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/ui/Icon';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Notice } from '../../components/ui/Notice';
import { useMetronome } from '../audio/useMetronome';
import { BeatDots } from './BeatDots';
import { clampBpm, MAX_BPM, MIN_BPM, tapTempo } from '../../services/audio/metronomeScheduler';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';
import { Term } from '../../components/ui/Term';

export function MetronomePage() {
  const { settings } = useAppStore();
  const [bpm, setBpm] = useState(60);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [accent, setAccent] = useState(true);
  const { running, beat, start, stop, set, error } = useMetronome({ bpm, beatsPerBar, volume: settings.volume });
  const taps = useRef<number[]>([]);
  usePracticeTimer(running, 'metronome');

  useEffect(() => set({ bpm, beatsPerBar, accentFirstBeat: accent, volume: settings.volume }), [bpm, beatsPerBar, accent, settings.volume, set]);

  const onTap = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 3000), now];
    const t = tapTempo(taps.current);
    if (t) setBpm(t);
  };

  return (
    <div className="stack">
      <PageHeader title="Metrónomo" backTo="/entrenar" />
      <p className="muted">El <Term id="metronomo" /> marca el <Term id="pulso" /> para que no aceleres ni frenes. Empieza lento: la velocidad llega sola.</p>
      <section className="card card--sun stack center" aria-label="Controles del metrónomo">
        <div>
          <div style={{ fontSize: '4rem', fontWeight: 900, lineHeight: 1 }} aria-live="off">{bpm}</div>
          <div className="muted small">pulsos por minuto (BPM)</div>
        </div>
        <BeatDots beatsPerBar={beatsPerBar} current={running && beat ? beat.beatInBar : null} />
        <div className="field">
          <label htmlFor="bpm">Tempo</label>
          <input id="bpm" type="range" min={MIN_BPM} max={MAX_BPM} value={bpm} onChange={(e) => setBpm(clampBpm(Number(e.target.value)))} aria-valuetext={`${bpm} pulsos por minuto`} />
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Button variant="secondary" onClick={() => setBpm((b) => clampBpm(b - 5))} aria-label="Bajar 5 BPM">−5</Button>
          <Button variant="secondary" onClick={() => setBpm((b) => clampBpm(b - 1))} aria-label="Bajar 1 BPM">−1</Button>
          <Button variant="secondary" onClick={() => setBpm((b) => clampBpm(b + 1))} aria-label="Subir 1 BPM">+1</Button>
          <Button variant="secondary" onClick={() => setBpm((b) => clampBpm(b + 5))} aria-label="Subir 5 BPM">+5</Button>
        </div>
        <Button size="lg" block variant={running ? 'secondary' : 'primary'} onClick={() => (running ? stop() : void start())}>
          <Icon name={running ? 'pause' : 'play'} />
          {running ? 'Parar' : 'Empezar'}
        </Button>
        <Button variant="ghost" onClick={onTap}><Icon name="tap" /> Marcar tempo tocando aquí</Button>
      </section>
      {error && <Notice tone="danger" live>{error}</Notice>}
      <section className="card stack-sm" aria-label="Compás">
        <h2 style={{ fontSize: 'var(--fs-md)' }}>Pulsos por <Term id="compas" /></h2>
        <Segmented label="Pulsos por compás" value={beatsPerBar} onChange={setBeatsPerBar} options={[2, 3, 4, 6].map((n) => ({ value: n, label: `${n}` }))} />
        <label className="row" style={{ minHeight: 44 }}>
          <input type="checkbox" checked={accent} onChange={(e) => setAccent(e.target.checked)} style={{ width: 22, height: 22 }} />
          Acentuar el primer pulso
        </label>
      </section>
    </div>
  );
}
