import { useEffect, useState } from 'react';
import { useAppStore } from '../../app/providers/AppStore';
import { SKILLS, SKILL_STATE_LABEL } from '../../domain/learning/skills';
import { visibleStreak, dayQualifiesForStreak } from '../../domain/gamification/progress';
import { localDateKey } from '../../domain/gamification/dates';
import { LESSONS } from '../../data/lessons/lessons';
import { SONGS } from '../../data/songs/songs';
import type { PracticeSession } from '../../types/models';
import { Icon, type IconName } from '../../components/ui/Icon';

function lastDays(n: number, from: Date): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from);
    d.setDate(d.getDate() - (n - 1 - i));
    return localDateKey(d);
  });
}

export function ProgressPage() {
  const { progress, today, repos } = useAppStore();
  const [sessions, setSessions] = useState<PracticeSession[] | null>(null);
  useEffect(() => {
    void repos.sessions.list().then(setSessions);
  }, [repos, progress]);
  const streak = visibleStreak(progress, today);
  const days = lastDays(14, new Date());
  const totalMinutes = Math.floor(Object.values(progress.days).reduce((a, d) => a + d.activeSeconds, 0) / 60);
  const activeDays = Object.values(progress.days).filter(dayQualifiesForStreak).length;
  const lessonsDone = Object.keys(progress.lessons).length;
  const songsPracticed = Object.keys(progress.songsPracticed).length;
  const empty = lessonsDone === 0 && totalMinutes === 0;

  return (
    <div className="stack">
      <header>
        <h1>Progreso</h1>
        <p className="muted">Datos reales de tu práctica, guardados solo en este dispositivo.</p>
      </header>
      {empty && <p className="card">Todavía no hay práctica registrada. Completa tu primera lección y aquí verás tu evolución.</p>}
      <div className="grid-2">
        <Stat icon="flame" value={streak} label={`racha actual (récord ${progress.longestStreak})`} />
        <Stat icon="fans" value={progress.xp} label="fans" />
        <Stat icon="clock" value={totalMinutes} label="minutos de práctica" />
        <Stat icon="calendar" value={activeDays} label="días activos" />
        <Stat icon="book" value={`${lessonsDone}/${LESSONS.length}`} label="lecciones completadas" />
        <Stat icon="guitar" value={`${songsPracticed}/${SONGS.length}`} label="piezas practicadas" />
      </div>

      <section className="card stack-sm" aria-label="Últimos 14 días">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Últimos 14 días</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {days.map((k) => {
            const d = progress.days[k];
            const ok = d ? dayQualifiesForStreak(d) : false;
            const mins = d ? Math.floor(d.activeSeconds / 60) : 0;
            const [, m, day] = k.split('-');
            return (
              <div key={k} title={`${k}: ${mins} min`} aria-label={`${Number(day)}/${Number(m)}: ${ok ? 'cuenta para la racha' : mins > 0 ? `${mins} minutos` : 'sin práctica'}`} role="img"
                style={{ aspectRatio: '1', borderRadius: 10, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 'var(--fs-xs)',
                  background: ok ? 'var(--c-green)' : mins > 0 ? 'var(--c-teal-soft)' : 'var(--c-paper)', color: ok ? 'var(--c-cream)' : 'var(--c-ink-soft)',
                  outline: k === today ? '3px solid var(--c-primary)' : undefined }}>
                {Number(day)}
              </div>
            );
          })}
        </div>
        <p className="xsmall muted" style={{ margin: 0 }}>Un día cuenta para la racha con una lección completada o 3 minutos de práctica activa.</p>
      </section>

      <section className="card stack-sm" aria-label="Habilidades">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Habilidades</h2>
        <p className="xsmall muted" style={{ margin: 0 }}>
          <strong>Vista</strong>: la has estudiado. <strong>Practicada</strong>: la has tocado en práctica guiada (sin evaluación). <strong>Verificada por audio</strong>: el micrófono te ha oído hacerla.
        </p>
        {SKILLS.map((s) => {
          const st = progress.skills[s.id];
          return (
            <div key={s.id} className="row-between small" style={{ borderTop: '1px solid var(--c-line)', paddingTop: 6 }}>
              <span>{s.name}</span>
              <span className={`chip xsmall ${st === 'verified' ? 'chip--success' : st === 'practiced' ? 'chip--teal' : ''}`}>{st ? SKILL_STATE_LABEL[st] : 'Pendiente'}</span>
            </div>
          );
        })}
      </section>
      {sessions && <p className="xsmall muted">{sessions.length} registros de práctica guardados.</p>}
    </div>
  );
}

function Stat({ icon, value, label }: { icon: IconName; value: number | string; label: string }) {
  return (
    <div className="card center">
      <div style={{ color: 'var(--c-green-2)', display: 'flex', justifyContent: 'center' }}><Icon name={icon} size={24} /></div>
      <div className="display" style={{ fontSize: 'var(--fs-xl)' }}>{value}</div>
      <div className="small muted">{label}</div>
    </div>
  );
}
