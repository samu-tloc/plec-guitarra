import { Link } from 'react-router';
import { AudioStatusBadge } from '../audio/AudioStatusBadge';
import { Icon } from '../../components/ui/Icon';

const ITEMS = [
  { to: '/entrenar/afinador', icon: 'train', title: 'Afinador', text: 'Deja tus seis cuerdas en su nota. Escucha tu guitarra con el micrófono.' },
  { to: '/entrenar/metronomo', icon: 'metronome', title: 'Metrónomo', text: 'Practica a tempo, de 40 a 220 pulsos por minuto.' },
  { to: '/entrenar/notas', icon: 'music', title: 'Detector de notas', text: 'Toca una nota y mira cuál reconoce la app.' },
  { to: '/entrenar/acordes', icon: 'hand', title: 'Acordes', text: 'Diagramas con nombre en español e internacional.' },
  { to: '/entrenar/prueba-audio', icon: 'beta', title: 'Prueba de audio', text: 'Comprueba con tu guitarra real que la app te oye bien.' },
] as const;

export function TrainPage() {
  return (
    <div className="stack">
      <header>
        <h1>Entrenar</h1>
        <p className="muted">Herramientas para practicar por tu cuenta. Todo el tiempo que practicas cuenta para tu objetivo diario.</p>
        <AudioStatusBadge />
      </header>
      <div className="stack-sm">
        {ITEMS.map((it) => (
          <Link key={it.to} to={it.to} className="card">
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <span className="icon-tile"><Icon name={it.icon} size={26} /></span>
              <div>
                <h2 style={{ fontSize: 'var(--fs-lg)', margin: 0 }}>{it.title}</h2>
                <p className="small muted" style={{ margin: 0 }}>{it.text}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <p className="xsmall muted">Más adelante: cambios de acorde cronometrados, ritmo con detección de golpes, riffs y oído.</p>
    </div>
  );
}
