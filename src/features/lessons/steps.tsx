import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/ui/Icon';
import type { Step, StepOutcome } from '../../types/content';
import { Illustration } from '../../components/music/Illustration';
import { TermList } from '../../components/ui/Term';
import { Button } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Notice';
import { MascotSays } from '../../components/mascot/MascotSays';
import { TunerView } from '../training/TunerView';
import { useMicrophone } from '../audio/useMicrophone';
import { MicPanel, readingMessage } from '../audio/MicPanel';
import { midiAt, getString } from '../../domain/music/tuning';
import { formatNoteName, midiToNote, midiToFrequency } from '../../domain/music/notes';
import { useAppStore } from '../../app/providers/AppStore';
import { playChord, playReferenceNote } from '../../services/audio/referenceTones';
import { useMetronome } from '../audio/useMetronome';
import { BeatDots } from '../training/BeatDots';
import { ChordDiagram, ChordLegend } from '../../components/music/ChordDiagram';
import { chordMidis, getChord } from '../../data/chords/chords';
import { formatChordName } from '../../domain/music/chords';
import { getSong } from '../../data/songs/songs';
import { SongPlayer } from '../songs/SongPlayer';
import type { Reading } from '../../services/audio/pitch/tracker';
import { useStrumListener } from '../audio/useStrumListener';
import { useLatest } from '../../utils/useLatest';

export interface StepProps<S extends Step> {
  step: S;
  onDone: (o: StepOutcome) => void;
}

type Of<T extends Step['type']> = Extract<Step, { type: T }>;

export function StepView({ step, onDone }: StepProps<Step>) {
  switch (step.type) {
    case 'explain':
      return <ExplainStep step={step} onDone={onDone} />;
    case 'multiple_choice':
      return <MultipleChoiceStep step={step} onDone={onDone} />;
    case 'tuner':
      return <TunerStep step={step} onDone={onDone} />;
    case 'play_notes':
      return <PlayNotesStep step={step} onDone={onDone} />;
    case 'rhythm_practice':
      return <RhythmStep step={step} onDone={onDone} />;
    case 'chord_shape':
      return <ChordShapeStep step={step} onDone={onDone} />;
    case 'play_song':
      return <SongStep step={step} onDone={onDone} />;
  }
}

function ExplainStep({ step, onDone }: StepProps<Of<'explain'>>) {
  return (
    <div className="stack">
      <h2>{step.title}</h2>
      {step.illustration && <Illustration id={step.illustration} />}
      {step.body.map((p, i) => <p key={i}>{p}</p>)}
      {step.terms && <TermList ids={step.terms} />}
      <Button size="lg" block onClick={() => onDone({ kind: 'seen' })}>Entendido</Button>
    </div>
  );
}

function MultipleChoiceStep({ step, onDone }: StepProps<Of<'multiple_choice'>>) {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [attempts, setAttempts] = useState(0);
  const check = () => {
    if (!selected) return;
    setAttempts((a) => a + 1);
    setChecked(selected === step.correctId);
  };
  return (
    <div className="stack">
      <h2 id="mc-q">{step.question}</h2>
      {step.illustration && <Illustration id={step.illustration} />}
      <div role="radiogroup" aria-labelledby="mc-q" className={`stack-sm${checked === false ? ' shake' : ''}`}>
        {step.options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected === o.id}
            className="card"
            disabled={checked === true}
            onClick={() => { setSelected(o.id); setChecked(null); }}
            style={{
              minHeight: 'var(--tap)', fontWeight: 750,
              borderColor: selected === o.id ? 'var(--c-plum)' : undefined,
              borderWidth: 2,
              background: checked === true && o.id === step.correctId ? 'var(--c-success-soft)' : selected === o.id ? 'var(--c-plum-soft)' : undefined,
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
      {checked === true && <div className="pop-in"><Notice tone="success" live>¡Correcto! {step.explanation}</Notice></div>}
      {checked === false && (
        <Notice tone="warning" live>
          No es esa, pero no pasa nada. {attempts >= 2 ? step.explanation : 'Piénsalo otra vez.'}
        </Notice>
      )}
      {checked === true ? (
        <Button size="lg" block onClick={() => onDone({ kind: 'answered', correct: attempts === 1, attempts })}>Continuar</Button>
      ) : (
        <Button size="lg" block onClick={check} disabled={!selected}>Comprobar</Button>
      )}
    </div>
  );
}

function TunerStep({ step, onDone }: StepProps<Of<'tuner'>>) {
  const [tunedCount, setTunedCount] = useState(0);
  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <p>{step.intro}</p>
      <TunerView onStringTuned={() => setTunedCount((n) => n + 1)} />
      {tunedCount >= 6 ? (
        <Button size="lg" block onClick={() => onDone({ kind: 'audio_verified' })}>¡Seis cuerdas afinadas! Continuar</Button>
      ) : (
        <div className="stack-sm">
          <p className="small muted center" style={{ margin: 0 }}>{tunedCount}/6 cuerdas afinadas, comprobadas por el micrófono.</p>
          <Button variant="secondary" block onClick={() => onDone({ kind: 'guided' })}>
            He afinado de oído o con otro afinador (sin evaluar)
          </Button>
        </div>
      )}
    </div>
  );
}

/** Ejercicio evaluado por audio: avanza nota a nota solo si el micrófono la reconoce. */
function PlayNotesStep({ step, onDone }: StepProps<Of<'play_notes'>>) {
  const { settings } = useAppStore();
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const lastWrong = useRef<number | null>(null);
  const target = step.targets[index];
  const targetMidi = target ? midiAt(target.string, target.fret) : 0;
  const done = index >= step.targets.length;

  const onReading = (r: Reading) => {
    if (done || !target || r.state !== 'pitch' || !r.stable || !r.frequency) return;
    const cents = 1200 * Math.log2(r.frequency / midiToFrequency(targetMidi, settings.a4Frequency));
    if (Math.abs(cents) <= 50) {
      setHint(null);
      lastWrong.current = null;
      setIndex((i) => i + 1);
      return;
    }
    if (lastWrong.current === r.stable.midi) return;
    lastWrong.current = r.stable.midi;
    const heard = `${formatNoteName(r.stable.nameIntl, settings.chordNotation)}${r.stable.octave}`;
    const sameClassOctave = r.stable.pitchClass === midiToNote(targetMidi).pitchClass;
    if (sameClassOctave) setHint(`Oigo ${heard}: la nota correcta pero en otra octava. Puede ser un armónico: pulsa la cuerda más suave, cerca de las pastillas, y déjala sonar.`);
    else if (Math.abs(cents) < 150) setHint(`Oigo ${heard}, muy cerca. ¿Está afinada la cuerda ${target.string}.ª?`);
    else setHint(`Oigo ${heard}. Buscaba la cuerda ${target.string}.ª ${target.fret === 0 ? 'al aire' : `en el traste ${target.fret}`}.`);
  };

  const mic = useMicrophone(onReading);
  const msg = readingMessage(mic.reading);

  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <p>{step.instruction}</p>
      <ol className="row" style={{ listStyle: 'none', padding: 0, margin: 0 }} aria-label="Notas del ejercicio">
        {step.targets.map((t, i) => {
          const s = getString(t.string);
          const state = i < index ? 'done' : i === index ? 'active' : 'idle';
          return (
            <li key={i} className="string-pill" data-state={state} style={{ minWidth: 92, cursor: 'default' }}>
              <span>{i < index ? '✓ ' : ''}Cuerda {t.string}.ª</span>
              <small>{t.fret === 0 ? 'al aire' : `traste ${t.fret}`} · {formatNoteName(midiToNote(midiAt(t.string, t.fret)).nameIntl, settings.chordNotation)} ({s.description})</small>
            </li>
          );
        })}
      </ol>
      {!done && target && (
        <Button variant="secondary" size="sm" onClick={() => void playReferenceNote(targetMidi, settings.volume, settings.a4Frequency)}>
          <Icon name="speaker" /> Oír cómo debe sonar
        </Button>
      )}
      {done ? (
        <>
          <MascotSays mood="celebrating">¡Te he oído! {step.targets.length > 1 ? 'Todas las notas, ' : 'La nota, '}reconocidas por el micrófono.</MascotSays>
          <Button size="lg" block onClick={() => onDone({ kind: 'audio_verified' })}>Continuar</Button>
        </>
      ) : (
        <>
          <MicPanel mic={mic} compact>
            <p className="small" style={{ margin: 0, fontWeight: 700 }} aria-live="polite">{hint ?? msg.text}</p>
          </MicPanel>
          <details className="card">
            <summary style={{ cursor: 'pointer', fontWeight: 750, minHeight: 32 }}>No puedo usar el micrófono ahora</summary>
            <p className="small">Puedes hacer el ejercicio como práctica guiada. Contará como «practicado», no como verificado por audio.</p>
            <Button variant="secondary" onClick={() => onDone({ kind: 'guided' })}>Lo he tocado (sin evaluar)</Button>
          </details>
        </>
      )}
    </div>
  );
}

function RhythmStep({ step, onDone }: StepProps<Of<'rhythm_practice'>>) {
  const { settings } = useAppStore();
  const [listen, setListen] = useState(false);
  const mic = useMicrophone();
  const listening = listen && mic.listening;
  const { metronome, running, beat, start, stop, error } = useMetronome({ bpm: step.bpm, beatsPerBar: step.beatsPerBar, volume: settings.volume });
  const [finished, setFinished] = useState(false);
  const countIn = step.beatsPerBar;
  const total = step.bars * step.beatsPerBar;
  const pos = running && beat ? beat.index - countIn : null;
  const strums = useStrumListener({ metronome, enabled: listening, countIn, totalBeats: total });
  const finishRef = useLatest(strums.finish);
  useEffect(() => {
    // Con la escucha activa, clic agudo y algo más bajo: así no se confunde con la guitarra.
    metronome.set({ clickTone: listening ? 'high' : 'normal', volume: settings.volume * (listening ? 0.6 : 1) });
  }, [metronome, listening, settings.volume]);
  useEffect(
    () =>
      metronome.onBeat((b) => {
        if (b.index - countIn >= total) {
          stop();
          finishRef.current();
          setFinished(true);
        }
      }),
    [metronome, countIn, total, stop, finishRef],
  );
  const begin = () => {
    setFinished(false);
    if (listening) strums.reset();
    void start(0);
  };
  const halt = () => {
    strums.cancel();
    stop();
  };
  const chord = step.chordId ? getChord(step.chordId) : null;
  const r = strums.result;
  const hitCount = r ? r.hits.filter(Boolean).length : 0;
  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <p>{step.instruction}</p>
      {chord && (
        <div className="row" style={{ justifyContent: 'center' }}>
          <ChordDiagram chord={chord} notation={settings.chordNotation} width={150} />
        </div>
      )}
      <section className="card stack-sm">
        <label className="row" style={{ minHeight: 44, textAlign: 'left', flexWrap: 'nowrap' }}>
          <input type="checkbox" checked={listen} disabled={running} onChange={(e) => setListen(e.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} />
          <span><strong>Escuchar mis rasgueos</strong> <span className="chip chip--beta">Beta</span><br />
            <span className="small muted">La app comprueba si rasgueas en cada clic. Todavía no comprueba qué acorde suena.</span></span>
        </label>
        {listen && <MicPanel mic={mic} compact />}
        {listening && !running && <p className="small" style={{ margin: 0 }}>Durante la cuenta de entrada <strong>no toques</strong>: la app escucha el clic para no confundirlo con tu guitarra. Con auriculares funciona mejor.</p>}
      </section>
      {!listen && <Notice tone="info" icon="compass">Práctica guiada: la app marca el ritmo. Activa «Escuchar mis rasgueos» para que compruebe si vas a tiempo.</Notice>}
      <div className="card card--sun center stack-sm">
        <BeatDots beatsPerBar={step.beatsPerBar} current={running && beat ? beat.beatInBar : null} />
        <p style={{ margin: 0, fontWeight: 800, fontSize: 'var(--fs-lg)' }} aria-live="polite">
          {running && pos !== null ? (pos < 0 ? `${listening ? 'No toques… ' : 'Preparado… '}${countIn + pos + 1}` : `Compás ${Math.floor(pos / step.beatsPerBar) + 1} de ${step.bars}`) : `${step.bpm} BPM · ${step.bars} compases`}
        </p>
        {listening && running && pos !== null && pos >= 0 && (
          <p className="small" style={{ margin: 0 }}>
            <span key={strums.flash} className="strum-flash" aria-hidden="true" /> Rasgueos oídos: <strong>{strums.heard}</strong>
          </p>
        )}
        <Button size="lg" block variant={running ? 'secondary' : 'primary'} onClick={() => (running ? halt() : begin())}>
          <Icon name={running ? 'stop' : finished ? 'replay' : 'play'} />
          {running ? 'Parar' : finished ? 'Otra vez' : 'Empezar con metrónomo'}
        </Button>
      </div>
      {error && <Notice tone="danger" live>{error}</Notice>}
      {finished && r && (
        <section className="card stack-sm pop-in" role="status">
          <p style={{ margin: 0, fontWeight: 800 }}>A tiempo: {hitCount} de {r.hits.length} pulsos <span className="chip chip--beta">Beta</span></p>
          <div className="rhythm-grid" aria-label={`Pulsos: ${r.hits.map((h) => (h ? 'a tiempo' : 'fallado')).join(', ')}`}>
            {r.hits.map((h, i) => <span key={i} className="rhythm-cell" data-hit={h} data-bar-start={i % step.beatsPerBar === 0} />)}
          </div>
          <p className="small" style={{ margin: 0 }}>{rhythmAdvice(hitCount, r.hits.length, r.extra, strums.heard)}</p>
          {strums.clickTooLoud && <p className="small muted" style={{ margin: 0 }}>El micrófono oye mucho el clic del móvil. Baja el volumen o usa auriculares para que te oiga mejor a ti.</p>}
        </section>
      )}
      {finished && (
        <div className="card card--teal stack-sm" role="status">
          <p style={{ margin: 0, fontWeight: 800 }}>¿Has seguido el clic sin pararte?</p>
          <div className="row">
            <Button variant="teal" onClick={() => onDone({ kind: 'guided' })}>Sí, continuar</Button>
            <Button variant="secondary" onClick={begin}>Repetir</Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Consejo honesto según el resultado de la escucha (Beta). */
export function rhythmAdvice(hits: number, total: number, extra: number, heard: number): string {
  if (heard === 0) return 'No te he oído rasguear. Acerca el móvil a la guitarra o comprueba en Ajustes que está en «Sin amplificador».';
  const ratio = total ? hits / total : 0;
  if (ratio >= 0.9 && extra <= 1) return '¡Muy bien! Vas pegado al clic. Prueba la siguiente lección o sube un poco la dificultad.';
  if (ratio >= 0.6) return extra > 2 ? 'Bien, aunque se cuelan golpes de más. Un rasgueo por clic, ni uno más.' : 'Bien encaminado. Los rojos son pulsos en los que no te he oído a tiempo: cuenta en voz alta.';
  return 'Todavía cuesta. Es normal: cuenta «UNO, dos, tres, cuatro» en voz alta y rasguea justo con cada número.';
}

function ChordShapeStep({ step, onDone }: StepProps<Of<'chord_shape'>>) {
  const { settings } = useAppStore();
  const chord = getChord(step.chordId);
  const [checks, setChecks] = useState<boolean[]>(step.checklist.map(() => false));
  const all = checks.every(Boolean);
  return (
    <div className="stack">
      <h2>{formatChordName(chord, settings.chordNotation)}</h2>
      <p>{step.instruction}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <ChordDiagram chord={chord} notation={settings.chordNotation} width={200} />
      </div>
      <ChordLegend />
      <Button variant="secondary" onClick={() => void playChord(chordMidis(chord), settings.volume, settings.a4Frequency)}><Icon name="speaker" /> Escuchar cómo suena (sintetizado)</Button>
      <section className="card stack-sm">
        <h3 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Comprueba tú mismo</h3>
        {step.checklist.map((c, i) => (
          <label key={i} className="row" style={{ flexWrap: 'nowrap', minHeight: 44 }}>
            <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))} style={{ width: 22, height: 22, flex: 'none' }} />
            {c}
          </label>
        ))}
        <p className="xsmall muted" style={{ margin: 0 }}>La app aún no reconoce acordes por el micrófono: esta comprobación la haces tú.</p>
      </section>
      <details className="card">
        <summary style={{ cursor: 'pointer', fontWeight: 750 }}>Errores habituales</summary>
        <ul>{chord.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}</ul>
      </details>
      <Button size="lg" block disabled={!all} onClick={() => onDone({ kind: 'guided' })}>
        {all ? 'Suena limpio, continuar' : 'Marca las comprobaciones para continuar'}
      </Button>
    </div>
  );
}

function SongStep({ step, onDone }: StepProps<Of<'play_song'>>) {
  const song = getSong(step.songId);
  const [played, setPlayed] = useState(false);
  if (!song) return <Notice tone="danger">No encuentro esta pieza.</Notice>;
  return (
    <div className="stack">
      <h2>{song.title}</h2>
      <p>{step.intro}</p>
      <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>{song.howToPlay.map((h, i) => <li key={i}>{h}</li>)}</ul>
      <SongPlayer song={song} onPlayedThrough={() => setPlayed(true)} />
      {played ? (
        <Button size="lg" block onClick={() => onDone({ kind: 'guided' })}>Terminar la lección</Button>
      ) : (
        <Button variant="ghost" onClick={() => onDone({ kind: 'seen' })}>Terminar sin tocarla ahora</Button>
      )}
    </div>
  );
}
