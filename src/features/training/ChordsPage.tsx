import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';
import { ChordDiagram, ChordLegend } from '../../components/music/ChordDiagram';
import { CHORDS, CHORD_LESSON, chordMidis } from '../../data/chords/chords';
import { useAppStore } from '../../app/providers/AppStore';
import { Button } from '../../components/ui/Button';
import { playChord } from '../../services/audio/referenceTones';
import { getLesson } from '../../data/lessons/lessons';
import { Link } from 'react-router';

export function ChordsPage() {
  const { settings } = useAppStore();
  return (
    <div className="stack">
      <PageHeader title="Acordes" backTo="/entrenar" />
      <p className="muted small">Siempre verás el nombre en español y el internacional (puedes cambiarlo en Perfil). En notación internacional, B = Si.</p>
      <ChordLegend />
      <div className="grid-2">
        {CHORDS.map((c) => {
          const lessonId = CHORD_LESSON[c.id];
          const lesson = lessonId ? getLesson(lessonId) : undefined;
          return (
            <article key={c.id} className="card stack-sm" style={{ alignItems: 'center' }}>
              <ChordDiagram chord={c} notation={settings.chordNotation} width={170} />
              <Button variant="secondary" size="sm" onClick={() => void playChord(chordMidis(c), settings.volume, settings.a4Frequency)} aria-label={`Escuchar ${c.id}`}>
                <Icon name="speaker" /> Escuchar
              </Button>
              {lesson ? (
                <Link to={`/leccion/${lesson.id}`} className="xsmall">Se aprende en «{lesson.title}»</Link>
              ) : (
                <span className="xsmall muted">Llega en próximas lecciones</span>
              )}
            </article>
          );
        })}
      </div>
      <p className="xsmall muted">El sonido de «Escuchar» es sintetizado por la app como referencia; no es una grabación. La app todavía no reconoce acordes por el micrófono.</p>
    </div>
  );
}
