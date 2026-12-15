import { Link } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { SONGS } from '../../data/songs/songs';
import { getLesson } from '../../data/lessons/lessons';
import { useAppStore } from '../../app/providers/AppStore';
import { getSkill } from '../../domain/learning/skills';

export function isSongUnlocked(unlockedBy: string | null, lessons: Record<string, unknown>) {
  return unlockedBy === null || unlockedBy in lessons;
}

export function SongsPage() {
  const { progress } = useAppStore();
  return (
    <div className="stack">
      <header>
        <h1>Canciones</h1>
        <p className="muted">Piezas originales de la app y canciones tradicionales de dominio público, pensadas para lo que ya sabes tocar. Cada lección nueva desbloquea música nueva.</p>
      </header>
      <div className="stack-sm">
        {SONGS.map((s) => {
          const unlocked = isSongUnlocked(s.unlockedByLessonId, progress.lessons);
          const lesson = s.unlockedByLessonId ? getLesson(s.unlockedByLessonId) : null;
          const practiced = progress.songsPracticed[s.id]?.timesPracticed ?? 0;
          const body = (
            <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <span className="icon-tile"><Icon name={unlocked ? 'music' : 'lock'} size={24} /></span>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: 'var(--fs-lg)', margin: 0 }}>{s.title}</h2>
                <p className="small muted" style={{ margin: '2px 0 6px' }}>{s.artist} · {s.tempoBpm} BPM · Dificultad {'●'.repeat(s.difficulty)}{'○'.repeat(5 - s.difficulty)}</p>
                <div className="row" style={{ gap: 6 }}>
                  {s.skillsRequired.map((k) => <span key={k} className="chip xsmall">{getSkill(k)?.name ?? k}</span>)}
                </div>
                {!unlocked && lesson && <p className="small" style={{ margin: '6px 0 0' }}>Se desbloquea al completar «{lesson.title}».</p>}
                {practiced > 0 && <p className="small" style={{ margin: '6px 0 0', color: 'var(--c-success)', fontWeight: 750 }}>Practicada {practiced} {practiced === 1 ? 'vez' : 'veces'}</p>}
              </div>
            </div>
          );
          return unlocked ? (
            <Link key={s.id} to={`/canciones/${s.id}`} className="card">{body}</Link>
          ) : (
            <div key={s.id} className="card" style={{ opacity: 0.75 }} aria-label={`${s.title}, bloqueada`}>{body}</div>
          );
        })}
      </div>
      <section className="card card--plum stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>¿Y las canciones conocidas?</h2>
        <p className="small" style={{ margin: 0 }}>
          Llegarán como fichas en tu <strong>biblioteca privada</strong> (Fase 5): título, artista, qué habilidades piden y un enlace a la fuente externa. La app no copia ni descarga tablaturas de otras webs.
        </p>
      </section>
    </div>
  );
}
