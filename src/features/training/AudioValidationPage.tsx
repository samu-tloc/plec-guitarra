import { useEffect, useRef, useState } from 'react';
import { useLatest } from '../../utils/useLatest';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Notice';
import { Segmented } from '../../components/ui/Segmented';
import { useMicrophone } from '../audio/useMicrophone';
import { MicPanel, readingMessage } from '../audio/MicPanel';
import { STANDARD_TUNING } from '../../domain/music/tuning';
import { useAppStore, isFullValidation } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';
import type { AudioValidationRun } from '../../types/models';
import type { Reading } from '../../services/audio/pitch/tracker';
import { Mascot } from '../../components/mascot/Mascot';

type Setup = AudioValidationRun['inputSetup'];
type StringResult = AudioValidationRun['strings'][number];
type Phase = 'setup' | 'silence' | 'strings' | 'done';

const STRING_TIMEOUT_S = 20;
const MATCH_TOLERANCE_CENTS = 50;

/**
 * Prueba guiada con la guitarra real. Registra solo números (detectado o no,
 * tiempo, desviación, confianza y lecturas erróneas). Nunca guarda audio.
 */
export function AudioValidationPage() {
  const { addAudioValidation, audioValidationRuns, settings } = useAppStore();
  const [phase, setPhase] = useState<Phase>('setup');
  const [setup, setSetup] = useState<Setup>('laptop_mic');
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<StringResult[]>([]);
  const [silenceFP, setSilenceFP] = useState(0);
  const [noiseFloor, setNoiseFloor] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(new Date());
  const stringStart = useRef(0);
  const acc = useRef({ detectedAt: null as number | null, cents: [] as number[], conf: [] as number[], wrong: 0, lastWrongMidi: -1 });
  const silenceCounter = useRef<{ on: boolean; count: number; lastMidi: number }>({ on: false, count: 0, lastMidi: -1 });
  const [recognized, setRecognized] = useState(false);
  const [saved, setSaved] = useState<AudioValidationRun | null>(null);

  const target = STANDARD_TUNING[index];

  const onReading = (r: Reading) => {
    if (silenceCounter.current.on) {
      if (r.state === 'pitch' && r.stable && r.stable.midi !== silenceCounter.current.lastMidi) {
        silenceCounter.current.count += 1;
        silenceCounter.current.lastMidi = r.stable.midi;
      }
      return;
    }
    if (phase !== 'strings' || !target || r.state !== 'pitch' || !r.stable) return;
    const cents = 1200 * Math.log2((r.frequency ?? 0) / (settings.a4Frequency * Math.pow(2, (target.midi - 69) / 12)));
    const a = acc.current;
    if (Math.abs(cents) <= MATCH_TOLERANCE_CENTS) {
      if (a.detectedAt === null) {
        a.detectedAt = performance.now();
        setRecognized(true);
      }
      a.cents.push(cents);
      a.conf.push(r.confidence ?? 0);
    } else if (r.stable.midi !== a.lastWrongMidi) {
      a.wrong += 1;
      a.lastWrongMidi = r.stable.midi;
    }
  };

  const mic = useMicrophone(onReading);
  usePracticeTimer(mic.listening && phase !== 'setup' && phase !== 'done', 'audio_validation');

  // Avance automático: cuerda detectada (1,5 s de lecturas) o tiempo agotado.
  const finishRef = useLatest(finishString);
  useEffect(() => {
    if (phase !== 'strings') return;
    const id = setInterval(() => {
      const now = performance.now();
      const secs = (now - stringStart.current) / 1000;
      setElapsed(secs);
      const a = acc.current;
      if (a.detectedAt !== null && now - a.detectedAt > 1500) finishRef.current(true);
      else if (secs >= STRING_TIMEOUT_S) finishRef.current(false);
    }, 200);
    return () => clearInterval(id);
  }, [phase, index, finishRef]);

  const resetAcc = () => {
    acc.current = { detectedAt: null, cents: [], conf: [], wrong: 0, lastWrongMidi: -1 };
    stringStart.current = performance.now();
    setElapsed(0);
    setRecognized(false);
  };

  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

  function finishString(detected: boolean) {
    if (!target || phase !== 'strings') return;
    const a = acc.current;
    const res: StringResult = {
      stringNumber: target.number,
      detected: detected && a.detectedAt !== null,
      secondsToDetect: a.detectedAt !== null ? Math.round(((a.detectedAt - stringStart.current) / 1000) * 10) / 10 : null,
      meanCents: mean(a.cents) !== null ? Math.round(mean(a.cents)! * 10) / 10 : null,
      meanConfidence: mean(a.conf) !== null ? Math.round(mean(a.conf)! * 100) / 100 : null,
      wrongNoteReadings: a.wrong,
    };
    const all = [...results, res];
    setResults(all);
    if (index + 1 < STANDARD_TUNING.length) {
      setIndex(index + 1);
      resetAcc();
    } else {
      resetAcc();
      setPhase('done');
      const run: AudioValidationRun = {
        startedAt: startedAt.current.toISOString(),
        finishedAt: new Date().toISOString(),
        userAgent: navigator.userAgent,
        sampleRate: mic.status.sampleRate ?? 0,
        estimatedLatencyMs: mic.status.estimatedLatencyMs ?? 0,
        noiseFloorDb: noiseFloor,
        silenceFalsePositives: silenceFP,
        inputSetup: setup,
        strings: all,
      };
      void addAudioValidation(run);
      setSaved(run);
    }
  }


  const runSilence = async () => {
    setPhase('silence');
    silenceCounter.current = { on: true, count: 0, lastMidi: -1 };
    const floor = await mic.calibrate();
    silenceCounter.current.on = false;
    setNoiseFloor(floor);
    setSilenceFP(silenceCounter.current.count);
    startedAt.current = new Date();
    setIndex(0);
    setResults([]);
    resetAcc();
    setPhase('strings');
  };

  const msg = readingMessage(mic.reading);
  const detectedCount = results.filter((r) => r.detected).length;

  return (
    <div className="stack">
      <PageHeader title="Prueba de audio con tu guitarra" backTo="/entrenar" />
      <Notice tone="info" icon="beta">
        <p>Esta prueba comprueba <strong>de verdad</strong> si la app reconoce tu guitarra en tu sala. Solo guarda números (detectada o no, tiempo y precisión); nunca audio.</p>
        <p className="small">Mientras no la superes, las funciones de audio aparecen como «Beta».</p>
      </Notice>

      {phase === 'setup' && (
        <section className="card stack">
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>1. ¿Cómo te escucha la app?</h2>
          <Segmented<Setup>
            label="Montaje de audio"
            value={setup}
            onChange={setSetup}
            options={[
              { value: 'laptop_mic', label: 'Micro del ordenador' },
              { value: 'amp_and_mic', label: 'Ampli + micro' },
              { value: 'audio_interface', label: 'Interfaz/cable' },
            ]}
          />
          <p className="small muted">Una eléctrica sin amplificar suena muy flojo: acerca la guitarra al micrófono o usa el amplificador a volumen bajo.</p>
          <MicPanel mic={mic} compact />
          {mic.listening && <Button size="lg" block onClick={() => void runSilence()}>Empezar la prueba</Button>}
        </section>
      )}

      {phase === 'silence' && (
        <section className="card center stack" aria-live="polite">
          <Mascot mood="focused" size={90} />
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>2. Silencio, por favor (2 s)</h2>
          <p>No toques nada. Estoy midiendo el ruido de la sala.</p>
        </section>
      )}

      {phase === 'strings' && target && (
        <section className="card stack" aria-live="polite">
          <div className="row-between">
            <h2 style={{ fontSize: 'var(--fs-lg)', margin: 0 }}>3. Cuerda {target.number}.ª al aire</h2>
            <span className="chip">{index + 1}/6</span>
          </div>
          <p style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, margin: 0 }}>{target.nameEs} · {target.pitchClass} ({target.description})</p>
          <p className="small">Tócala varias veces y déjala sonar. Avanzaré solo cuando la reconozca, o a los {STRING_TIMEOUT_S} s.</p>
          <MicPanel mic={mic} compact>
            <p className="small" style={{ margin: 0, fontWeight: 700 }}>{recognized ? '✓ Reconocida. Un momento…' : msg.text}</p>
          </MicPanel>
          <div className="progress-bar" aria-hidden="true"><div className="progress-bar__fill" style={{ width: `${Math.min(100, (elapsed / STRING_TIMEOUT_S) * 100)}%` }} /></div>
          <Button variant="secondary" onClick={() => finishString(false)}>No la reconoce: saltar</Button>
        </section>
      )}

      {phase === 'done' && saved && (
        <section className="card stack">
          <div className="row">
            <Mascot mood={isFullValidation(saved) ? 'celebrating' : 'focused'} size={80} />
            <div>
              <h2 style={{ fontSize: 'var(--fs-lg)' }}>{isFullValidation(saved) ? '¡Tu guitarra se oye bien!' : 'Resultado de la prueba'}</h2>
              <p style={{ margin: 0 }}>{detectedCount} de 6 cuerdas reconocidas. Notas falsas en silencio: {saved.silenceFalsePositives}.</p>
            </div>
          </div>
          <ValidationTable run={saved} />
          {!isFullValidation(saved) && (
            <Notice tone="warning">
              Prueba a acercar la guitarra al micrófono, subir un poco el amplificador, medir de nuevo en una sala más silenciosa o afinar antes. Si alguna cuerda sigue sin reconocerse, cuéntamelo: es justo lo que necesito para mejorar el detector.
            </Notice>
          )}
          <Button variant="secondary" onClick={() => { setPhase('setup'); setResults([]); setSaved(null); }}>Repetir la prueba</Button>
        </section>
      )}

      {audioValidationRuns.length > 0 && phase === 'setup' && (
        <section className="card stack-sm">
          <h2 style={{ fontSize: 'var(--fs-md)' }}>Pruebas anteriores</h2>
          {audioValidationRuns.slice(-3).reverse().map((run, i) => (
            <p key={i} className="small" style={{ margin: 0 }}>
              {new Date(run.finishedAt).toLocaleString('es-ES')} · {run.strings.filter((s) => s.detected).length}/6 cuerdas · {isFullValidation(run) ? '✓ superada' : 'incompleta'}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}

function ValidationTable({ run }: { run: AudioValidationRun }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <caption className="visually-hidden">Resultados por cuerda</caption>
        <thead>
          <tr style={{ textAlign: 'left' }}>
            <th scope="col">Cuerda</th><th scope="col">¿Reconocida?</th><th scope="col">Tiempo</th><th scope="col">Desviación</th><th scope="col">Confianza</th><th scope="col">Notas erróneas</th>
          </tr>
        </thead>
        <tbody>
          {run.strings.map((s) => (
            <tr key={s.stringNumber} style={{ borderTop: '1px solid var(--c-line)' }}>
              <td>{s.stringNumber}.ª</td>
              <td>{s.detected ? '✓ Sí' : '✕ No'}</td>
              <td>{s.secondsToDetect != null ? `${s.secondsToDetect} s` : '–'}</td>
              <td>{s.meanCents != null ? `${s.meanCents} c` : '–'}</td>
              <td>{s.meanConfidence != null ? `${Math.round(s.meanConfidence * 100)} %` : '–'}</td>
              <td>{s.wrongNoteReadings}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="xsmall muted">Desviación: cuánto se aleja de la nota exacta (en cents; 100 cents = un traste). Un valor grande suele indicar que la cuerda está desafinada, no un error de la app.</p>
    </div>
  );
}
