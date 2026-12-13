import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getLesson, isLessonUnlocked } from '../../data/lessons/lessons';
import { SONGS } from '../../data/songs/songs';
import { useAppStore } from '../../app/providers/AppStore';
import { usePracticeTimer } from '../../app/providers/usePracticeTimer';
import { outcomeToSkillState, type Step, type StepOutcome } from '../../types/content';
import { StepView } from './steps';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Notice';
import { Mascot } from '../../components/mascot/Mascot';
import { getSkill, SKILL_STATE_LABEL, upgradeSkill, type SkillState } from '../../domain/learning/skills';
import type { LessonCompletionResult } from '../../domain/gamification/progress';
import { PageHeader } from '../../components/ui/PageHeader';

function stepSkill(step: Step): string | undefined {
  if ('skillId' in step) return step.skillId;
  if (step.type === 'tuner') return 'tuning';
  return undefined;
}

/** Se reinicia por completo al cambiar de lección. */
export function LessonPage() {
  const { lessonId = '' } = useParams();
  return <LessonRunner key={lessonId} lessonId={lessonId} />;
}

function LessonRunner({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  const { progress, completeLesson } = useAppStore();
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const outcomes = useRef<StepOutcome[]>([]);
  const [result, setResult] = useState<LessonCompletionResult | null>(null);
  const [audioSteps, setAudioSteps] = useState(0);
  const [skillChanges, setSkillChanges] = useState<Array<{ id: string; state: SkillState }>>([]);
  usePracticeTimer(started && !result, 'lesson', lessonId);

  const unlockedSongs = useMemo(() => SONGS.filter((s) => s.unlockedByLessonId === lessonId), [lessonId]);

  if (!lesson)
    return (
      <div className="stack">
        <PageHeader title="Lección no encontrada" backTo="/" />
        <ButtonLink to="/">Volver al inicio</ButtonLink>
      </div>
    );

  if (!isLessonUnlocked(lesson, progress.lessons))
    return (
      <div className="stack">
        <PageHeader title={lesson.title} backTo="/" />
        <Notice tone="warning">Esta lección se desbloquea al completar la anterior.</Notice>
        <ButtonLink to="/">Volver a la ruta</ButtonLink>
      </div>
    );

  const finish = async (all: StepOutcome[]) => {
    const states = new Map<string, SkillState>();
    lesson.steps.forEach((s, i) => {
      const id = stepSkill(s);
      const o = all[i];
      if (id && o) states.set(id, upgradeSkill(states.get(id), outcomeToSkillState(o)));
    });
    for (const id of lesson.skills) if (!states.has(id)) states.set(id, 'seen');
    const skills = [...states.entries()].map(([id, state]) => ({ id, state }));
    setSkillChanges(skills);
    setAudioSteps(all.filter((o) => o.kind === 'audio_verified').length);
    const r = await completeLesson({
      lessonId: lesson.id,
      xp: lesson.xp,
      skills,
      audioVerifiedSteps: all.filter((o) => o.kind === 'audio_verified').length,
    });
    setResult(r);
  };

  const onStepDone = (o: StepOutcome) => {
    outcomes.current[index] = o;
    if (index + 1 < lesson.steps.length) {
      setIndex(index + 1);
      window.scrollTo({ top: 0 });
    } else void finish(outcomes.current);
  };

  if (result) {
    return (
      <div className="stack center" style={{ alignItems: 'center' }}>
        <Mascot mood="celebrating" size={140} />
        <h1>¡Lección completada!</h1>
        <p style={{ fontSize: 'var(--fs-lg)' }}>{lesson.title}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {result.xpGained > 0 ? <span className="chip chip--sun">⭐ +{result.xpGained} XP</span> : <span className="chip">Repaso: sin XP extra</span>}
          {result.progress.currentStreak > 0 && <span className="chip chip--plum">🔥 Racha: {result.progress.currentStreak} {result.progress.currentStreak === 1 ? 'día' : 'días'}</span>}
          {audioSteps > 0 && <span className="chip chip--success">🎧 {audioSteps} {audioSteps === 1 ? 'ejercicio verificado' : 'ejercicios verificados'} por audio</span>}
        </div>
        <section className="card stack-sm" style={{ width: '100%', textAlign: 'left' }}>
          <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Habilidades</h2>
          {skillChanges.map((s) => (
            <div key={s.id} className="row-between small">
              <span>{getSkill(s.id)?.name ?? s.id}</span>
              <span className={`chip xsmall ${s.state === 'verified' ? 'chip--success' : s.state === 'practiced' ? 'chip--teal' : ''}`}>{SKILL_STATE_LABEL[s.state]}</span>
            </div>
          ))}
        </section>
        {unlockedSongs.length > 0 && (
          <Notice tone="success" icon="🎸">
            Desbloqueada: {unlockedSongs.map((s) => <Link key={s.id} to={`/canciones/${s.id}`}>«{s.title}»</Link>)}
          </Notice>
        )}
        <Button size="lg" block onClick={() => navigate('/')}>Volver a mi ruta</Button>
      </div>
    );
  }

  if (!started)
    return (
      <div className="stack">
        <PageHeader title={lesson.title} backTo="/" backLabel="Salir de la lección" />
        <div className="card card--accent stack-sm">
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Mascot mood="happy" size={80} />
            <p style={{ fontWeight: 750, fontSize: 'var(--fs-lg)', margin: 0 }}>{lesson.goal}</p>
          </div>
          <div className="row">
            <span className="chip">⏱ {lesson.durationMinutes} min</span>
            <span className="chip chip--sun">⭐ {lesson.xp} XP</span>
            <span className="chip">{lesson.steps.length} pasos</span>
          </div>
        </div>
        {lesson.steps.some((s) => s.type === 'play_notes' || s.type === 'tuner') && (
          <Notice tone="info" icon="🎤">Esta lección usa el micrófono para escucharte. Te pediré permiso cuando haga falta.</Notice>
        )}
        <Notice tone="info" icon="🎸">Ten la guitarra a mano: vas a tocar en esta lección.</Notice>
        <Button size="lg" block onClick={() => setStarted(true)}>Empezar</Button>
      </div>
    );

  const step = lesson.steps[index]!;
  return (
    <div className="stack">
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <Link to="/" className="back-link" aria-label="Salir de la lección"><span aria-hidden="true">✕</span></Link>
        <div className="progress-bar" style={{ flex: 1 }} role="progressbar" aria-label="Progreso de la lección" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={index}>
          <div className="progress-bar__fill" style={{ width: `${(index / lesson.steps.length) * 100}%` }} />
        </div>
        <span className="small muted">{index + 1}/{lesson.steps.length}</span>
      </div>
      <StepView key={index} step={step} onDone={onStepDone} />
    </div>
  );
}
