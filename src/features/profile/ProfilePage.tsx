import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../app/providers/AppStore';
import { Segmented } from '../../components/ui/Segmented';
import { Button } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Notice';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { BRAND } from '../../config/brand';
import { backupFileName, createBackup, restoreBackup, validateBackup, type Backup } from '../../services/storage/backup';
import type { DailyGoalMinutes } from '../../types/models';
import { formatChordName } from '../../domain/music/chords';
import type { ChordNotation } from '../../domain/music/notes';
import { Mascot } from '../../components/mascot/Mascot';
import { saveTextFile } from '../../services/platform/saveTextFile';
import { MicModePicker } from '../audio/MicPanel';
import { appSound, type SoundEntry } from '../../services/audio/appSound';


/** Créditos de la música real incluida (procedencia y licencia de cada archivo). */
function MusicCredits() {
  const [credits, setCredits] = useState<SoundEntry[]>([]);
  useEffect(() => {
    let alive = true;
    void appSound.load().then(() => alive && setCredits(appSound.credits));
    return () => {
      alive = false;
    };
  }, []);
  if (credits.length === 0) return <p className="xsmall muted" style={{ margin: 0 }}>Todavía no hay música incluida.</p>;
  return (
    <ul className="xsmall muted" style={{ margin: 0, paddingLeft: '1.2em' }}>
      {credits.map((c) => <li key={c.file}>«{c.title}» · {c.source} · {c.license}</li>)}
    </ul>
  );
}

export function ProfilePage() {
  const { settings, updateSettings, repos, reload } = useAppStore();
  const [message, setMessage] = useState<{ tone: 'success' | 'danger' | 'warning'; text: string } | null>(null);
  const [pendingRestore, setPendingRestore] = useState<Backup | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const exportData = async () => {
    const backup = await createBackup(repos);
    const result = await saveTextFile(backupFileName(), JSON.stringify(backup, null, 2), 'application/json');
    if (result === 'cancelled') {
      setMessage({ tone: 'warning', text: 'No se ha guardado la copia: cerraste el menú sin elegir dónde guardarla.' });
      return;
    }
    setMessage({ tone: 'success', text: result === 'shared' ? 'Copia lista. Guárdala en un sitio seguro: contiene tu progreso y ajustes (no contiene audio).' : 'Copia descargada. Guárdala donde quieras: contiene tu progreso y ajustes (no contiene audio).' });
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('El archivo es demasiado grande para ser una copia de esta app.');
      const result = validateBackup(JSON.parse(await file.text()));
      if (!result.ok) setMessage({ tone: 'danger', text: `No se puede restaurar: ${result.errors.join(' ')}` });
      else setPendingRestore(result.backup);
    } catch (e) {
      setMessage({ tone: 'danger', text: e instanceof SyntaxError ? 'El archivo no es un JSON válido.' : (e as Error).message });
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="stack">
      <header className="row" style={{ flexWrap: 'nowrap' }}>
        <Mascot mood="happy" size={70} />
        <div>
          <h1 style={{ margin: 0 }}>Perfil y ajustes</h1>
          <p className="muted small" style={{ margin: 0 }}>Guitarra eléctrica · 6 cuerdas · afinación estándar (E A D G B E) · principiante</p>
        </div>
      </header>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Objetivo diario</h2>
        <Segmented<DailyGoalMinutes> label="Objetivo diario" value={settings.dailyGoalMinutes} onChange={(v) => void updateSettings({ dailyGoalMinutes: v })}
          options={[5, 10, 15].map((n) => ({ value: n as DailyGoalMinutes, label: `${n} min` }))} />
      </section>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Nombres de acordes y notas</h2>
        <Segmented<ChordNotation> label="Notación" value={settings.chordNotation} onChange={(v) => void updateSettings({ chordNotation: v })}
          options={[{ value: 'both', label: 'Ambos' }, { value: 'es', label: 'Español' }, { value: 'international', label: 'Internacional' }]} />
        <p className="small muted" style={{ margin: 0 }}>Ejemplo: {formatChordName({ root: 'E', quality: 'minor' }, settings.chordNotation)}</p>
      </section>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Sonido</h2>
        <div className="field">
          <label htmlFor="vol">Volumen del metrónomo y sonidos de referencia: {Math.round(settings.volume * 100)} %</label>
          <input id="vol" type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => void updateSettings({ volume: Number(e.target.value) })} />
        </div>
        <div className="field">
          <label htmlFor="a4">Referencia del afinador (La): {settings.a4Frequency} Hz</label>
          <input id="a4" type="range" min={430} max={450} step={1} value={settings.a4Frequency} onChange={(e) => void updateSettings({ a4Frequency: Number(e.target.value) })} />
          <p className="xsmall muted" style={{ margin: 0 }}>Déjalo en 440 Hz salvo que toques con alguien afinado distinto.</p>
        </div>
        <MicModePicker />
        <label className="row" style={{ minHeight: 44, flexWrap: 'nowrap' }}>
          <input type="checkbox" checked={settings.musicEnabled ?? true} onChange={(e) => void updateSettings({ musicEnabled: e.target.checked })} style={{ width: 22, height: 22, flex: 'none' }} />
          <span>Música de la app (entrada y fondo). Se calla sola mientras practicas.</span>
        </label>
        <MusicCredits />
      </section>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Privacidad y micrófono</h2>
        <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>
          <li>El micrófono solo se activa cuando pulsas «Activar micrófono» y se apaga al salir de la pantalla.</li>
          <li>El sonido se analiza en este dispositivo y se descarta al momento. No se graba, no se guarda y no se envía a ningún servidor.</li>
          <li>Tu progreso se guarda solo en este navegador. No hay cuenta ni nube.</li>
        </ul>
      </section>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Tus datos</h2>
        <div className="row">
          <Button variant="secondary" onClick={() => void exportData()}>Descargar copia (JSON)</Button>
          <Button variant="secondary" onClick={() => fileInput.current?.click()}>Restaurar copia</Button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e.target.files?.[0])} aria-label="Elegir copia de seguridad" />
        </div>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>Borrar todos mis datos</Button>
        {message && <Notice tone={message.tone} live>{message.text}</Notice>}
      </section>

      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Sobre la app</h2>
        <p className="small" style={{ margin: 0 }}>{BRAND.appName} (nombre de trabajo) · versión 0.1 · uso personal y privado.</p>
        <p className="xsmall muted" style={{ margin: 0 }}>{BRAND.trademarkNotice}</p>
        <p className="xsmall muted" style={{ margin: 0 }}>Piezas, ilustraciones, mascota y sonidos son originales de la app. Los sonidos de referencia son sintetizados.</p>
      </section>

      <ConfirmDialog
        open={pendingRestore !== null}
        title="¿Restaurar esta copia?"
        confirmLabel="Restaurar"
        onCancel={() => setPendingRestore(null)}
        onConfirm={async () => {
          if (!pendingRestore) return;
          await restoreBackup(repos, pendingRestore);
          await reload();
          setPendingRestore(null);
          setMessage({ tone: 'success', text: 'Copia restaurada.' });
        }}
      >
        <p>Sustituirá tu progreso y ajustes actuales por los de la copia{pendingRestore?.exportedAt ? ` del ${new Date(pendingRestore.exportedAt).toLocaleDateString('es-ES')}` : ''}.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={confirmDelete}
        danger
        title="¿Borrar todos tus datos?"
        confirmLabel="Sí, borrar todo"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await repos.clearAll();
          setConfirmDelete(false);
          await reload();
        }}
      >
        <p>Se borrarán tu progreso, racha, XP, ajustes y pruebas de audio de este dispositivo. No se puede deshacer. Si quieres conservarlos, descarga antes una copia.</p>
      </ConfirmDialog>
    </div>
  );
}
