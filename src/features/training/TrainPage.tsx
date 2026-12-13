import { Link } from 'react-router';
import { AudioStatusBadge } from '../audio/AudioStatusBadge';

const ITEMS = [
  { to: '/entrenar/afinador', icon: '🎯', title: 'Afinador', text: 'Deja tus seis cuerdas en su nota. Escucha tu guitarra con el micrófono.', tone: 'teal' },
  { to: '/entrenar/metronomo', icon: '⏱️', title: 'Metrónomo', text: 'Practica a tempo, de 40 a 220 pulsos por minuto.', tone: 'sun' },
  { to: '/entrenar/notas', icon: '🎵', title: 'Detector de notas', text: 'Toca una nota y mira cuál reconoce la app.', tone: 'accent' },
  { to: '/entrenar/acordes', icon: '✋', title: 'Acordes', text: 'Diagramas con nombre en español e internacional.', tone: 'plum' },
  { to: '/entrenar/prueba-audio', icon: '🧪', title: 'Prueba de audio', text: 'Comprueba con tu guitarra real que la app te oye bien.', tone: 'teal' },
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
          <Link key={it.to} to={it.to} className={`card card--${it.tone}`}>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <span aria-hidden="true" style={{ fontSize: '2rem' }}>{it.icon}</span>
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
