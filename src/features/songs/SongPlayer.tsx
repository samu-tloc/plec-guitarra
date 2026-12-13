import { useEffect, useMemo, useState } from 'react';
import { useLatest } from '../../utils/useLatest';
import type { Song } from '../../types/content';
import { TabLegend, TabView } from '../../components/music/TabView';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Notice } from '../../components/ui/Notice';
import { useMetronome } from '../audio/useMetronome';
import { BeatDots } from '../training/BeatDots';
import { flattenEvents, totalBeats } from '../../domain/music/tablature';
import { midiAt } from '../../domain/music/tuning';
import { chordMidis, getChord } from '../../data/chords/chords';
import { scheduleMutedStrum, schedulePluck, scheduleStrum } from '../../services/audio/referenceTones';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';

/**
 * Reproductor de piezas propias: cuenta de entrada, tablatura que avanza con el
 * metrónomo y guía sonora opcional. Es práctica guiada: no evalúa lo que tocas.
 */
export function SongPlayer({ song, onPlayedThrough }: { song: Song; onPlayedThrough?: () => void }) {
  const { settings, markSongPracticed } = useAppStore();
  const [speed, setSpeed] = useState(1);
  const [guide, setGuide] = useState(true);
  const [finished, setFinished] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const bars = useMemo(() => song.bars ?? [], [song.bars]);
  const ts = song.timeSignature;
  const countIn = ts.beatsPerBar;
  const total = totalBeats(bars, ts);
  const events = useMemo(() => flattenEvents(bars, ts), [bars, ts]);
  const bpm = Math.round(song.tempoBpm * speed);
  const { metronome, running, beat, start, stop, error } = useMetronome({ bpm, beatsPerBar: ts.beatsPerBar, volume: settings.volume });
  const guideRef = useLatest(guide);
  usePracticeTimer(running, 'song', song.id);

  useEffect(() => {
    metronome.set({ bpm, volume: settings.volume * 0.8 });
  }, [bpm, settings.volume, metronome]);

  useEffect(() => {
    metronome.setBeatScheduler((b, ctx) => {
      const pieceBeat = b.index - countIn;
      if (!guideRef.current || pieceBeat < 0) return;
      const vol = settings.volume;
      for (const e of events) {
        if (e.absoluteBeat !== pieceBeat) continue;
        if (e.kind === 'note') schedulePluck(ctx, midiAt(e.string, e.fret), b.time, vol, settings.a4Frequency);
        else if (e.kind === 'mute_strum') scheduleMutedStrum(ctx, b.time, vol);
        else scheduleStrum(ctx, chordMidis(getChord(e.chordId)), b.time, e.direction, vol, settings.a4Frequency);
      }
    });
    return () => metronome.setBeatScheduler(null);
  }, [metronome, events, countIn, settings.volume, settings.a4Frequency, guideRef]);

  const pieceBeat = running && beat ? beat.index - countIn : null;

  // Al llegar al final, se para sola.
  useEffect(
    () =>
      metronome.onBeat((b) => {
        if (b.index - countIn >= total) {
          stop();
          setFinished(true);
        }
      }),
    [metronome, countIn, total, stop],
  );

  const play = () => {
    setFinished(false);
    void start(0);
  };

  const confirm = () => {
    setConfirmed(true);
    void markSongPracticed(song.id);
    onPlayedThrough?.();
  };

  return (
    <div className="stack">
      <Notice tone="info" icon="🧭">
        <strong>Práctica guiada.</strong> La app marca el tempo y te muestra qué tocar; en esta pieza todavía no escucha ni evalúa lo que tocas.
      </Notice>
      <div className="card" style={{ padding: 'var(--space-3)' }}>
        <TabView bars={bars} timeSignature={ts} currentBeat={pieceBeat} notation={settings.chordNotation} label={`Tablatura de ${song.title}`} />
        <TabLegend />
      </div>
      <div className="card stack-sm center">
        <BeatDots beatsPerBar={ts.beatsPerBar} current={running && beat ? beat.beatInBar : null} />
        <p style={{ margin: 0, fontWeight: 800 }} aria-live="polite">
          {running && pieceBeat !== null && pieceBeat < 0 ? `Preparado… ${countIn + pieceBeat + 1}` : running ? `Compás ${Math.floor((pieceBeat ?? 0) / ts.beatsPerBar) + 1} de ${bars.length}` : `${bpm} BPM`}
        </p>
        <Button size="lg" block variant={running ? 'secondary' : 'primary'} onClick={() => (running ? stop() : play())}>
          {running ? '⏹ Parar' : finished ? '↻ Tocar otra vez' : '▶ Tocar con la app'}
        </Button>
        <div className="field" style={{ textAlign: 'left' }}>
          <span style={{ fontWeight: 750 }} id={`speed-${song.id}`}>Velocidad</span>
          <Segmented label="Velocidad" value={speed} onChange={setSpeed} options={[{ value: 0.5, label: 'Lenta' }, { value: 0.75, label: 'Media' }, { value: 1, label: 'Original' }]} />
        </div>
        <label className="row" style={{ minHeight: 44, textAlign: 'left', flexWrap: 'nowrap' }}>
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} />
          Guía sonora (la app toca contigo con sonido sintetizado)
        </label>
      </div>
      {error && <Notice tone="danger" live>{error}</Notice>}
      {finished && !confirmed && (
        <div className="card card--teal stack-sm" role="status">
          <p style={{ margin: 0, fontWeight: 800 }}>¿La has tocado de principio a fin?</p>
          <p className="small muted" style={{ margin: 0 }}>Es una autoevaluación: tú decides. Contará como «practicada», no como verificada por audio.</p>
          <div className="row">
            <Button variant="teal" onClick={confirm}>Sí, la he tocado</Button>
            <Button variant="secondary" onClick={play}>Quiero repetir</Button>
          </div>
        </div>
      )}
      {confirmed && <Notice tone="success" live>¡Anotado! Has practicado «{song.title}».</Notice>}
    </div>
  );
}
