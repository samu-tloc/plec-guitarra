import type { ReactNode } from 'react';
import { Icon } from '../../components/ui/Icon';
import { Button } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Notice';
import { LevelMeter } from '../../components/music/LevelMeter';
import type { useMicrophone } from './useMicrophone';
import type { Reading } from '../../services/audio/pitch/tracker';
import { AudioStatusBadge } from './AudioStatusBadge';
import { Segmented } from '../../components/ui/Segmented';
import { useAppStore } from '../../app/providers/AppStore';
import type { MicMode } from '../../types/models';

/** Con o sin amplificador: sin él, la app escucha con más sensibilidad. */
export function MicModePicker() {
  const { settings, updateSettings } = useAppStore();
  const mode = settings.micMode ?? 'unplugged';
  return (
    <div className="field" style={{ textAlign: 'left' }}>
      <span style={{ fontWeight: 750 }}>¿Cómo suena tu guitarra?</span>
      <Segmented<MicMode> label="Cómo suena tu guitarra" value={mode} onChange={(v) => void updateSettings({ micMode: v })}
        options={[{ value: 'unplugged', label: 'Sin amplificador' }, { value: 'amp', label: 'Con amplificador' }]} />
      <p className="xsmall muted" style={{ margin: 0 }}>
        {mode === 'unplugged'
          ? 'Escucho con más sensibilidad. Acerca el móvil a las cuerdas (a un palmo) y toca con decisión.'
          : 'Sensibilidad normal. Si la barra llega al rojo, baja el volumen del amplificador.'}
      </p>
    </div>
  );
}

type Mic = ReturnType<typeof useMicrophone>;

/** Texto honesto para cada estado de lectura. */
export function readingMessage(r: Reading | null): { tone: 'info' | 'success' | 'warning' | 'danger'; text: string } {
  if (!r) return { tone: 'info', text: 'Esperando sonido…' };
  switch (r.state) {
    case 'silence':
      return { tone: 'info', text: 'No oigo nada todavía. Toca una cuerda (sin amplificador, acerca el móvil a las cuerdas).' };
    case 'clipping':
      return { tone: 'danger', text: 'La señal satura: baja el volumen del amplificador o aleja el micrófono.' };
    case 'noise':
      return { tone: 'warning', text: 'Oigo sonido pero no una nota clara (ruido o varias cuerdas a la vez).' };
    case 'unsure':
      return { tone: 'warning', text: 'No estoy seguro. Toca una sola cuerda y déjala sonar.' };
    case 'pitch':
      return { tone: 'success', text: r.stable ? 'Nota clara.' : 'Escuchando…' };
  }
}

/** Panel de micrófono: explica, pide permiso con un botón, muestra estados y nivel. */
export function MicPanel({ mic, children, compact }: { mic: Mic; children?: ReactNode; compact?: boolean }) {
  const { status } = mic;
  if (status.permission === 'insecure')
    return <Notice tone="danger">El micrófono solo funciona si la app se abre desde <strong>localhost</strong> o una dirección segura (https). Ábrela con el lanzador incluido.</Notice>;
  if (status.permission === 'unsupported')
    return <Notice tone="danger">Este navegador no permite usar el micrófono. Prueba con Chrome, Edge o Safari actualizados.</Notice>;

  if (status.permission !== 'granted') {
    return (
      <div className="stack-sm">
        {!compact && (
          <Notice tone="info" icon="mic">
            <p><strong>Para escuchar tu guitarra necesito el micrófono.</strong></p>
            <p className="small">El sonido se analiza en este dispositivo y se descarta al momento: no se graba, no se guarda y no se envía a ningún sitio. Puedes apagarlo cuando quieras.</p>
          </Notice>
        )}
        {status.permission === 'denied' && (
          <Notice tone="danger" live>
            Has bloqueado el micrófono. Para activarlo, pulsa el icono del candado junto a la dirección de la página, permite «Micrófono» y vuelve a intentarlo.
          </Notice>
        )}
        {status.permission === 'no_device' && <Notice tone="danger" live>No encuentro ningún micrófono conectado.</Notice>}
        {status.permission === 'error' && <Notice tone="danger" live>No se pudo abrir el micrófono: {status.errorMessage}</Notice>}
        {!compact && <MicModePicker />}
        <Button variant="teal" onClick={() => void mic.start()} disabled={status.permission === 'requesting'} block>
          {status.permission === 'requesting' ? 'Esperando permiso…' : 'Activar micrófono'}
        </Button>
        <div className="center"><AudioStatusBadge /></div>
      </div>
    );
  }

  return (
    <div className="stack-sm">
      <div className="row-between">
        <span className="chip chip--teal" role="status"><Icon name="mic" size={16} /> Escuchando · nada se graba</span>
        <Button variant="ghost" size="sm" onClick={mic.stop}>Apagar micrófono</Button>
      </div>
      <LevelMeter levelDb={mic.reading?.levelDb ?? -100} thresholdDb={mic.thresholdDb} clipping={mic.reading?.state === 'clipping'} />
      {children}
      {!compact && <MicModePicker />}
      {!compact && (
        <div className="row-between small">
          <span className="muted">
            {mic.noiseFloorDb === null ? 'Ruido de la sala sin medir.' : `Ruido de la sala: ${Math.round(mic.noiseFloorDb)} dB.`}
            {status.estimatedLatencyMs ? ` Retardo aprox.: ${status.estimatedLatencyMs} ms.` : ''}
          </span>
          <Button variant="secondary" size="sm" onClick={() => void mic.calibrate()} disabled={mic.calibrating}>
            {mic.calibrating ? 'Midiendo… silencio' : 'Medir ruido (2 s)'}
          </Button>
        </div>
      )}
      <div className="center"><AudioStatusBadge /></div>
    </div>
  );
}
