import { useMemo, useRef, useState } from 'react';
import { Icon } from '../../components/ui/Icon';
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
import { equippedList, getAccessory, type RewardEvent } from '../../domain/gamification/tour';
import { rewardText } from '../tour/rewardText';
import '../tour/tour.css';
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
  const [result, setResult] = useState<(LessonCompletionResult & { rewards: RewardEvent[] }) | null>(null);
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
    const gift = result.rewards.find((e): e is Extract<RewardEvent, { kind: 'gift' }> => e.kind === 'gift');
    const others = result.rewards.filter((e) => e.kind !== 'gift');
    return (
      <div className="lesson-done">
        <Mascot mood="celebrating" size={130} accessories={equippedList(result.progress)} />
        <div className="label label--brass">{result.firstTime ? `Lección ${lesson.order} superada` : 'Repaso completado'}</div>
        <h1 style={{ fontStyle: 'italic', margin: 0 }}>{result.firstTime ? '¡Muy bien!' : '¡Otra más!'}</h1>
        <p style={{ margin: 0, opacity: 0.85 }}>{lesson.title}</p>
        <div className="lesson-done__stats">
          <div><b>+{result.xpGained}</b><span className="label">fans</span></div>
          <div><b>+{result.picksGained}</b><span className="label">púas</span></div>
          <div><b>{result.progress.currentStreak}</b><span className="label">{result.progress.currentStreak === 1 ? 'día seguido' : 'días seguidos'}</span></div>
        </div>
        {audioSteps > 0 && <p className="small" style={{ margin: 0 }}><Icon name="headphones" size={16} /> {audioSteps} {audioSteps === 1 ? 'ejercicio verificado' : 'ejercicios verificados'} por audio</p>}
        {others.map((e, i) => <p key={i} className="small" style={{ margin: 0, color: 'var(--c-brass-hi)', fontWeight: 700 }}>{rewardText(e)}</p>)}
        {gift && (
          <Link to="/plec" className="card unlock-card">
            <span className="icon-tile"><Icon name={gift.accessoryId === 'sunglasses' ? 'sunglasses' : gift.accessoryId === 'bandana' ? 'bandana' : gift.accessoryId === 'hat' ? 'hat' : 'headphones'} size={28} /></span>
            <span><span className="label label--red">Desbloqueado</span><br /><strong>{getAccessory(gift.accessoryId)?.name} para Plec</strong></span>
          </Link>
        )}
        {unlockedSongs.length > 0 && (
          <Link to={`/canciones/${unlockedSongs[0]!.id}`} className="card unlock-card">
            <span className="icon-tile"><Icon name="music" size={26} /></span>
            <span><span className="label label--red">Nueva pieza</span><br /><strong>«{unlockedSongs[0]!.title}»</strong></span>
          </Link>
        )}
        <details className="card lesson-done__skills">
          <summary>Habilidades de esta lección</summary>
          {skillChanges.map((sk) => (
            <div key={sk.id} className="row-between small" style={{ marginTop: 8 }}>
              <span>{getSkill(sk.id)?.name ?? sk.id}</span>
              <span className={`chip xsmall ${sk.state === 'verified' ? 'chip--success' : sk.state === 'practiced' ? 'chip--teal' : ''}`}>{SKILL_STATE_LABEL[sk.state]}</span>
            </div>
          ))}
        </details>
        <Button size="lg" block onClick={() => navigate('/')}>Seguir la gira</Button>
      </div>
    );
  }

  if (!started)
    return (
      <div className="stack">
        <PageHeader title={lesson.title} backTo="/" backLabel="Salir de la lección" />
        <div className="card stack-sm">
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Mascot mood="happy" size={80} />
            <p style={{ fontWeight: 750, fontSize: 'var(--fs-lg)', margin: 0 }}>{lesson.goal}</p>
          </div>
          <div className="row">
            <span className="chip"><Icon name="clock" size={16} /> {lesson.durationMinutes} min</span>
            <span className="chip chip--sun"><Icon name="fans" size={16} /> +{lesson.xp} fans</span>
            <span className="chip">{lesson.steps.length} pasos</span>
          </div>
        </div>
        {lesson.steps.some((s) => s.type === 'play_notes' || s.type === 'tuner') && (
          <Notice tone="info" icon="mic">Esta lección usa el micrófono para escucharte. Te pediré permiso cuando haga falta.</Notice>
        )}
        <Notice tone="info" icon="guitar">Ten la guitarra a mano: vas a tocar en esta lección.</Notice>
        <Button size="lg" block onClick={() => setStarted(true)}>Empezar</Button>
      </div>
    );

  const step = lesson.steps[index]!;
  return (
    <div className="stack">
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <Link to="/" className="back-link" aria-label="Salir de la lección"><Icon name="close" /></Link>
        <div className="progress-bar" style={{ flex: 1 }} role="progressbar" aria-label="Progreso de la lección" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={index}>
          <div className="progress-bar__fill" style={{ width: `${(index / lesson.steps.length) * 100}%` }} />
        </div>
        <span className="small muted">{index + 1}/{lesson.steps.length}</span>
      </div>
      <div key={index} className="step-enter"><StepView step={step} onDone={onStepDone} /></div>
    </div>
  );
}
