import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../../components/ui/Icon';
import { useLatest } from '../../utils/useLatest';
import type { Song } from '../../types/content';
import { TabLegend, TabView } from '../../components/music/TabView';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Notice } from '../../components/ui/Notice';
import { useMetronome } from '../audio/useMetronome';
import { BeatDots } from '../training/BeatDots';
import { eventsInBeat, flattenEvents, totalBeats, type TabEvent } from '../../domain/music/tablature';
import { formatChordName } from '../../domain/music/chords';
import type { ChordNotation } from '../../domain/music/notes';
import { midiAt } from '../../domain/music/tuning';
import { chordMidis, getChord } from '../../data/chords/chords';
import { scheduleMutedStrum, schedulePluck, scheduleStrum, scheduleVoice } from '../../services/audio/referenceTones';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';

/**
 * Reproductor de piezas propias: cuenta de entrada, tablatura que avanza con el
 * metrónomo y guía sonora opcional. Es práctica guiada: no evalúa lo que tocas.
 */
export function SongPlayer({ song, onPlayedThrough, challenge }: { song: Song; onPlayedThrough?: () => void; challenge?: { speed: number; withoutGuide: boolean; done: boolean } }) {
  const { settings, markSongPracticed } = useAppStore();
  const [speed, setSpeed] = useState(challenge && !challenge.done ? challenge.speed : 1);
  const [guide, setGuide] = useState(!(challenge && !challenge.done && challenge.withoutGuide));
  const hasMelody = (song.melody?.length ?? 0) > 0;
  const [melodyOn, setMelodyOn] = useState(true);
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
  const melodyRef = useLatest(melodyOn);
  const melody = useMemo(() => (song.melody ?? []).map((n) => ({ ...n, absoluteBeat: n.beat })), [song.melody]);
  usePracticeTimer(running, 'song', song.id);

  useEffect(() => {
    metronome.set({ bpm, volume: settings.volume * 0.8 });
  }, [bpm, settings.volume, metronome]);

  useEffect(() => {
    metronome.setBeatScheduler((b, ctx) => {
      const pieceBeat = b.index - countIn;
      if (pieceBeat < 0) return;
      const vol = settings.volume;
      const spb = 60 / metronome.options.bpm;
      if (melodyRef.current) {
        for (const n of eventsInBeat(melody, pieceBeat)) scheduleVoice(ctx, n.midi, b.time + n.offset * spb, n.duration * spb, vol, settings.a4Frequency);
      }
      if (!guideRef.current) return;
      // Incluye los medios pulsos (p. ej. el rasgueo hacia arriba entre clics).
      for (const e of eventsInBeat(events, pieceBeat)) {
        const t = b.time + e.offset * spb;
        if (e.kind === 'note') schedulePluck(ctx, midiAt(e.string, e.fret), t, vol, settings.a4Frequency);
        else if (e.kind === 'mute_strum') scheduleMutedStrum(ctx, t, vol * (e.direction === 'up' ? 0.7 : 1));
        else scheduleStrum(ctx, chordMidis(getChord(e.chordId)), t, e.direction, vol * (e.direction === 'up' ? 0.75 : 1), settings.a4Frequency);
      }
    });
    return () => metronome.setBeatScheduler(null);
  }, [metronome, events, melody, countIn, settings.volume, settings.a4Frequency, guideRef, melodyRef]);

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

  const stageRef = useRef<HTMLDivElement>(null);
  const play = () => {
    setFinished(false);
    stageRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
    void start(0);
  };

  // Qué toca ahora y qué viene después, en grande. Se agrupa por pulso: un
  // rasgueo abajo + arriba dentro del mismo pulso se muestra como «↓↑».
  const beatGroups = useMemo(() => {
    const groups: { beat: number; events: TabEvent[] }[] = [];
    for (const e of events) {
      const b = Math.floor(e.absoluteBeat);
      const last = groups[groups.length - 1];
      if (last && last.beat === b) last.events.push(e);
      else groups.push({ beat: b, events: [e] });
    }
    return groups;
  }, [events]);
  const nowIdx = pieceBeat !== null && pieceBeat >= 0 ? beatGroups.findIndex((g, i) => pieceBeat >= g.beat && pieceBeat < (beatGroups[i + 1]?.beat ?? total)) : -1;
  const nowEvent = nowIdx >= 0 ? beatGroups[nowIdx]!.events : null;
  const nextEvent = nowIdx >= 0 ? beatGroups[nowIdx + 1]?.events ?? null : beatGroups[0]?.events ?? null;
  const currentBar = pieceBeat !== null && pieceBeat >= 0 ? Math.floor(pieceBeat / ts.beatsPerBar) : -1;
  const hasLyrics = bars.some((b) => b.lyric);
  const lyricNow = hasLyrics ? (currentBar >= 0 ? bars[currentBar]?.lyric : bars[0]?.lyric) ?? '' : null;
  const lyricNext = hasLyrics ? bars[currentBar + 1]?.lyric ?? '' : null;

  const confirm = () => {
    setConfirmed(true);
    void markSongPracticed(song.id, { speed, guide });
    onPlayedThrough?.();
  };

  return (
    <div className="stack">
      <div ref={stageRef} className="card card--stage stage stack-sm" style={{ padding: 'var(--space-3)', scrollMarginTop: 72 }}>
        <div className="now-next" aria-live="polite">
          <EventBox title={nowEvent ? 'Ahora' : running ? 'Preparado' : 'Empiezas con'} event={nowEvent ?? (running ? null : nextEvent)} notation={settings.chordNotation} countdown={running && pieceBeat !== null && pieceBeat < 0 ? countIn + pieceBeat + 1 : null} highlight />
          <EventBox title="Después" event={nowEvent ? nextEvent : running ? beatGroups[0]?.events ?? null : beatGroups[1]?.events ?? null} notation={settings.chordNotation} />
        </div>
        {lyricNow !== null && (
          <p className="stage__lyric" aria-live="off">
            <span className="stage__lyric-now">{lyricNow || '…'}</span>
            {lyricNext && <span className="stage__lyric-next">{lyricNext}</span>}
          </p>
        )}
        <TabView bars={bars} timeSignature={ts} currentBeat={pieceBeat} notation={settings.chordNotation} label={`Tablatura de ${song.title}`} />
        <BeatDots beatsPerBar={ts.beatsPerBar} current={running && beat ? beat.beatInBar : null} />
        <p className="center label" style={{ margin: 0, opacity: 0.85 }}>
          {running && pieceBeat !== null && pieceBeat >= 0 ? `Compás ${Math.floor(pieceBeat / ts.beatsPerBar) + 1} de ${bars.length}` : `${bpm} BPM · ${bars.length} compases`}
        </p>
        <Button size="lg" block variant={running ? 'secondary' : 'primary'} className="stage__play" onClick={() => (running ? stop() : play())}>
          <Icon name={running ? 'stop' : finished ? 'replay' : 'play'} />
          {running ? 'Parar' : finished ? 'Tocar otra vez' : 'Tocar con la app'}
        </Button>
        <TabLegend />
      </div>
      <div className="card stack-sm">
        <div className="field" style={{ textAlign: 'left' }}>
          <span style={{ fontWeight: 750 }} id={`speed-${song.id}`}>Velocidad</span>
          <Segmented label="Velocidad" value={speed} onChange={setSpeed} options={[{ value: 0.5, label: 'Lenta' }, { value: 0.75, label: 'Media' }, { value: 1, label: 'Original' }]} />
        </div>
        <label className="row" style={{ minHeight: 44, textAlign: 'left', flexWrap: 'nowrap' }}>
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} />
          Guía sonora (la app toca contigo con sonido sintetizado)
        </label>
        {hasMelody && (
          <label className="row" style={{ minHeight: 44, textAlign: 'left', flexWrap: 'nowrap' }}>
            <input type="checkbox" checked={melodyOn} onChange={(e) => setMelodyOn(e.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} />
            Melodía de la canción (suena de fondo mientras acompañas)
          </label>
        )}
      </div>
      <Notice tone="info" icon="compass">
        <strong>Práctica guiada.</strong> La app marca el tempo y te muestra qué tocar; en esta pieza todavía no escucha ni evalúa lo que tocas.
      </Notice>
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

function describe(group: TabEvent[], notation: ChordNotation): { big: string; text: string } {
  const e = group[0]!;
  const arrows = group.map((x) => (x.kind === 'note' ? '' : x.direction === 'down' ? '↓' : '↑')).join('');
  if (e.kind === 'note') return { big: `${e.string}`, text: e.fret === 0 ? `Cuerda ${e.string}.ª al aire` : `Cuerda ${e.string}.ª, traste ${e.fret}` };
  if (e.kind === 'mute_strum') return { big: group.length > 1 ? `✕${arrows}` : '✕', text: group.length > 1 ? `Apagado ${arrows} («chk-chk»)` : 'Rasgueo apagado («chk»)' };
  return { big: formatChordName(getChord(e.chordId), 'international'), text: `Rasguea ${formatChordName(getChord(e.chordId), notation)} ${arrows}` };
}

function EventBox({ title, event, notation, highlight, countdown }: { title: string; event: TabEvent[] | null; notation: ChordNotation; highlight?: boolean; countdown?: number | null }) {
  const d = event ? describe(event, notation) : null;
  return (
    <div className={`event-box${highlight ? ' event-box--now' : ''}`}>
      <span className="event-box__title">{title}</span>
      <span className="event-box__big" aria-hidden="true">{countdown ?? d?.big ?? '–'}</span>
      <span className="event-box__text">{countdown ? 'Cuenta y prepárate' : d?.text ?? 'Fin'}</span>
    </div>
  );
}
