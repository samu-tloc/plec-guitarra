import { useState } from 'react';
import { Link } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { LESSONS, LEVELS, getLesson, isLessonUnlocked, nextLesson } from '../../data/lessons/lessons';
import { dailyGoalRatio, dayLog, visibleStreak } from '../../domain/gamification/progress';
import { currentVenue, equippedList } from '../../domain/gamification/tour';
import { Mascot, type MascotMood } from '../../components/mascot/Mascot';
import { Icon } from '../../components/ui/Icon';
import { VenueCard } from '../tour/VenueCard';
import { CHALLENGE_FANS, CHALLENGE_PICKS, isChallengeDone, todayChallenge } from '../../domain/gamification/challenge';
import { PLEC_TIPS, greeting } from './plecLines';
import './learning.css';

function weekday(d: Date) {
  const s = d.toLocaleDateString('es-ES', { weekday: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function HomePage() {
  const { progress, settings, today } = useAppStore();
  const next = nextLesson(progress.lessons);
  const ratio = dailyGoalRatio(progress, today, settings.dailyGoalMinutes);
  const minutesToday = Math.floor(dayLog(progress, today).activeSeconds / 60);
  const streak = visibleStreak(progress, today);
  const goalMet = ratio >= 1;
  const anyDone = Object.keys(progress.lessons).length > 0;
  const mood: MascotMood = goalMet ? 'celebrating' : streak === 0 && progress.lastPracticeLocalDate ? 'tired' : 'happy';
  const left = Math.max(0, settings.dailyGoalMinutes - minutesToday);
  const challenge = todayChallenge(progress, today);
  // Plec habla: saluda al entrar y, cada vez que lo tocas, dice otra cosa.
  const [tipIndex, setTipIndex] = useState(-1);
  const tip = tipIndex >= 0 ? PLEC_TIPS[tipIndex % PLEC_TIPS.length]! : null;
  const intro = goalMet
    ? '¡Objetivo cumplido! Hoy has sumado fans.'
    : challenge && !isChallengeDone(progress, today)
      ? `${greeting(new Date().getHours())} Tienes un reto nuevo.`
      : greeting(new Date().getHours());
  const bubble = tip?.text ?? intro;
  const plecMood: MascotMood = tip?.mood ?? mood;
  const challengeDone = isChallengeDone(progress, today);

  const headline = goalMet
    ? 'Objetivo de hoy cumplido. Lo que toques ahora es extra.'
    : !anyDone
      ? 'Hoy vas a hacer sonar tu guitarra.'
      : `Te faltan ${left} ${left === 1 ? 'minuto' : 'minutos'} para cerrar el día`;
  const sub = streak > 0 ? `racha de ${streak} ${streak === 1 ? 'día' : 'días'}` : progress.lastPracticeLocalDate ? 'unos minutos hoy y vuelve la racha' : 'tu primera racha empieza hoy';

  return (
    <div className="stack">
      <header>
        <div className="label muted">{weekday(new Date())} · {currentVenue(progress.xp).name}</div>
        <h1 style={{ margin: 0 }}>{anyDone ? 'Hora de ensayar' : '¡Bienvenido!'}</h1>
      </header>

      <p key={bubble} className="plec-bubble" aria-live="polite">{bubble}</p>

      <section className="card--stage today" aria-label="Ensayo de hoy">
        <button type="button" className="today__plec plec-button" onClick={() => setTipIndex((i) => i + 1)} aria-label="Toca a Plec para que te dé un consejo">
          <Mascot key={tipIndex} mood={plecMood} size={98} accessories={equippedList(progress)} />
        </button>
        <div>
          <div className="label label--brass">Ensayo de hoy</div>
          <p className="today__headline">{headline}</p>
          <div className="progress-bar" role="progressbar" aria-label={`Objetivo diario: ${minutesToday} de ${settings.dailyGoalMinutes} minutos`} aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-bar__fill" style={{ width: `${ratio * 100}%` }} />
          </div>
          <p className="small" style={{ margin: '8px 0 0', opacity: 0.8 }}>{minutesToday} de {settings.dailyGoalMinutes} min · {sub}</p>
        </div>
      </section>

      {challenge && (
        <Link
          to={challenge.kind === 'song' ? `/canciones/${challenge.songId}` : `/leccion/${challenge.lessonId}`}
          className={`challenge${challengeDone ? ' challenge--done' : ''}`}
          aria-label={`Reto de hoy: ${challenge.title}. ${challenge.text}${challengeDone ? ' Superado.' : ''}`}
        >
          <span className="challenge__icon"><Icon name={challengeDone ? 'check' : 'sparkle'} size={22} /></span>
          <span className="challenge__body">
            <span className="label label--brass">{challengeDone ? 'Reto de hoy · superado' : 'Reto de hoy'}</span>
            <b>{challenge.title}</b>
            <small>{challenge.text}</small>
          </span>
          <span className="challenge__reward">{challengeDone ? <Icon name="check" size={20} /> : <>+{CHALLENGE_FANS} fans<br />+{CHALLENGE_PICKS} púas</>}</span>
        </Link>
      )}

      {next ? (
        <Link to={`/leccion/${next.id}`} className="cta">
          <span>
            <b>{anyDone ? 'Seguir la gira' : 'Empezar mi primera lección'}</b>
            <small>Lección {next.order} · {next.title} · {next.durationMinutes} min</small>
          </span>
          <Icon name="arrow" size={28} />
        </Link>
      ) : (
        <Link to="/canciones" className="cta">
          <span><b>Tocar canciones</b><small>Has completado todas las lecciones disponibles</small></span>
          <Icon name="arrow" size={28} />
        </Link>
      )}

      <VenueCard progress={progress} />

      <section aria-label="Ruta de lecciones" className="stack">
        {LEVELS.map((level) => (
          <div key={level.id}>
            <h2 className="label muted" style={{ margin: '0 0 4px', fontFamily: 'var(--font-label)', fontSize: '0.8rem' }}>{level.title}</h2>
            <ol className="steps">
              {level.lessonIds.map((id) => {
                const l = getLesson(id)!;
                const done = id in progress.lessons;
                const unlocked = isLessonUnlocked(l, progress.lessons);
                const current = next?.id === id;
                const state = done ? 'done' : current || unlocked ? 'now' : 'lock';
                const content = (
                  <>
                    <span className={`steps__dot steps__dot--${state}`} aria-hidden="true">
                      {done ? <Icon name="check" size={14} /> : state === 'lock' ? <Icon name="lock" size={12} /> : l.order}
                    </span>
                    <span className="steps__title">{l.title}</span>
                    {current && <span className="steps__here">Siguiente</span>}
                  </>
                );
                return (
                  <li key={id} className={`steps__item steps__item--${state}`}>
                    {unlocked ? (
                      <Link to={`/leccion/${id}`} aria-label={`Lección ${l.order}: ${l.title}${done ? ', completada' : current ? ', siguiente' : ''}`}>{content}</Link>
                    ) : (
                      <span aria-label={`Lección ${l.order}: ${l.title}, bloqueada`} role="img">{content}</span>
                    )}
                  </li>
                );
              })}
              {level.comingSoon.map((t) => (
                <li key={t} className="steps__item steps__item--soon">
                  <span aria-label={`Próximamente: ${t}`} role="img">
                    <span className="steps__dot steps__dot--soon" aria-hidden="true">·</span>
                    <span className="steps__title">{t}</span>
                    <span className="xsmall muted">Pronto</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <p className="xsmall muted">{LESSONS.length} lecciones disponibles en esta versión. Las marcadas como «Pronto» llegarán en próximas fases.</p>
      </section>
    </div>
  );
}
