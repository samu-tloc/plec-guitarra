import { Link } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { LESSONS, LEVELS, getLesson, isLessonUnlocked, nextLesson } from '../../data/lessons/lessons';
import { SONGS } from '../../data/songs/songs';
import { dailyGoalRatio, dayLog, visibleStreak } from '../../domain/gamification/progress';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { ButtonLink } from '../../components/ui/Button';
import { Mascot, type MascotMood } from '../../components/mascot/Mascot';
import { isSongUnlocked } from '../songs/SongsPage';
import './learning.css';

function greeting(d: Date) {
  const h = d.getHours();
  if (h < 6) return '¿Tocando de madrugada?';
  if (h < 14) return '¡Buenos días!';
  if (h < 21) return '¡Buenas tardes!';
  return '¡Buenas noches!';
}

export function HomePage() {
  const { progress, settings, today } = useAppStore();
  const next = nextLesson(progress.lessons);
  const ratio = dailyGoalRatio(progress, today, settings.dailyGoalMinutes);
  const minutesToday = Math.floor(dayLog(progress, today).activeSeconds / 60);
  const streak = visibleStreak(progress, today);
  const goalMet = ratio >= 1;
  const mood: MascotMood = goalMet ? 'celebrating' : streak === 0 && progress.lastPracticeLocalDate ? 'tired' : 'happy';
  const latestSong = [...SONGS].reverse().find((s) => s.unlockedByLessonId && isSongUnlocked(s.unlockedByLessonId, progress.lessons));
  const anyDone = Object.keys(progress.lessons).length > 0;

  const message = goalMet
    ? '¡Objetivo de hoy cumplido! Todo lo que toques ahora es extra.'
    : !anyDone
      ? '¿Empezamos? Hoy vas a hacer sonar tu guitarra.'
      : streak > 0
        ? `Llevas ${streak} ${streak === 1 ? 'día' : 'días'} seguidos. ¡A por otro!`
        : 'Te echaba de menos. Unos minutos hoy y volvemos a empezar la racha.';

  return (
    <div className="stack">
      <section className="card card--accent stack" aria-label="Resumen de hoy">
        <div className="hero">
          <Mascot mood={mood} size={96} />
          <div>
            <h1 style={{ fontSize: 'var(--fs-xl)', marginBottom: 4 }}>{greeting(new Date())}</h1>
            <p style={{ margin: 0, fontWeight: 650 }}>{message}</p>
          </div>
        </div>
        <div className="hero__stats">
          <ProgressRing value={ratio} label={`Objetivo diario: ${minutesToday} de ${settings.dailyGoalMinutes} minutos`}>
            <span style={{ fontSize: '1.3rem' }}>{minutesToday}</span>
            <br />
            <span className="xsmall muted">de {settings.dailyGoalMinutes} min</span>
          </ProgressRing>
          <div className="stack-sm" style={{ alignItems: 'flex-start' }}>
            <span className="chip chip--plum">🔥 Racha: {streak} {streak === 1 ? 'día' : 'días'}</span>
            <span className="chip chip--sun">⭐ {progress.xp} XP</span>
          </div>
        </div>
        {next ? (
          <ButtonLink to={`/leccion/${next.id}`} size="lg" block>
            {anyDone ? 'Continuar aprendiendo' : 'Empezar mi primera lección'}
          </ButtonLink>
        ) : (
          <ButtonLink to="/canciones" size="lg" block variant="teal">Has completado todas las lecciones disponibles · Tocar canciones</ButtonLink>
        )}
        {next && <p className="small center" style={{ margin: 0 }}>Siguiente: <strong>{next.title}</strong> · {next.durationMinutes} min</p>}
      </section>

      <div className="grid-2">
        <Link to="/entrenar/afinador" className="card card--teal">
          <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>🎯</span>
          <h2 style={{ fontSize: 'var(--fs-md)', margin: '4px 0 0' }}>Práctica recomendada</h2>
          <p className="small muted" style={{ margin: 0 }}>Afina antes de tocar: 1 minuto.</p>
        </Link>
        {latestSong ? (
          <Link to={`/canciones/${latestSong.id}`} className="card card--sun">
            <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>🎸</span>
            <h2 style={{ fontSize: 'var(--fs-md)', margin: '4px 0 0' }}>{latestSong.title}</h2>
            <p className="small muted" style={{ margin: 0 }}>Tu última pieza desbloqueada.</p>
          </Link>
        ) : (
          <div className="card">
            <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>🔒</span>
            <h2 style={{ fontSize: 'var(--fs-md)', margin: '4px 0 0' }}>Tu primera pieza</h2>
            <p className="small muted" style={{ margin: 0 }}>Se desbloquea en la lección 3.</p>
          </div>
        )}
      </div>

      <section aria-label="Ruta de aprendizaje">
        <h2 className="visually-hidden">Ruta de aprendizaje</h2>
        {LEVELS.map((level) => (
          <div key={level.id}>
            <div className="level-title">
              <h3 style={{ margin: 0 }}>{level.title}</h3>
              <p className="small muted" style={{ margin: 0 }}>{level.subtitle}</p>
            </div>
            <ol className="path">
              {level.lessonIds.map((id) => {
                const l = getLesson(id)!;
                const done = id in progress.lessons;
                const unlocked = isLessonUnlocked(l, progress.lessons);
                const current = next?.id === id;
                const cls = done ? 'node--done' : current ? 'node--current' : unlocked ? 'node--current' : 'node--locked';
                const icon = done ? '✓' : unlocked ? '♪' : '🔒';
                return (
                  <li key={id}>
                    {unlocked ? (
                      <Link to={`/leccion/${id}`} className={`node ${cls}`} aria-label={`Lección ${l.order}: ${l.title}${done ? ', completada' : current ? ', siguiente' : ''}`}>
                        <span aria-hidden="true">{icon}</span>
                      </Link>
                    ) : (
                      <span className={`node ${cls}`} role="img" aria-label={`Lección ${l.order}: ${l.title}, bloqueada`}>
                        <span aria-hidden="true">{icon}</span>
                      </span>
                    )}
                    <span className="node-label" aria-hidden="true">{l.title}</span>
                  </li>
                );
              })}
              {level.comingSoon.map((t) => (
                <li key={t}>
                  <span className="node node--soon" role="img" aria-label={`Próximamente: ${t}`}><span aria-hidden="true">…</span></span>
                  <span className="node-label muted" aria-hidden="true">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <p className="xsmall muted center" style={{ marginTop: 'var(--space-4)' }}>
          {LESSONS.length} lecciones disponibles en esta versión. Las marcadas con «…» llegarán en próximas fases.
        </p>
      </section>
    </div>
  );
}
