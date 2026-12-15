import { useParams } from 'react-router';
import { getSong } from '../../data/songs/songs';
import { PageHeader } from '../../components/ui/PageHeader';
import { SongPlayer } from './SongPlayer';
import { useAppStore } from '../../app/providers/AppStore';
import { isSongUnlocked } from './SongsPage';
import { Notice } from '../../components/ui/Notice';
import { ButtonLink } from '../../components/ui/Button';
import { isChallengeDone, todayChallenge } from '../../domain/gamification/challenge';
import { Icon } from '../../components/ui/Icon';

export function SongDetailPage() {
  const { songId = '' } = useParams();
  const { progress, today } = useAppStore();
  const challenge = todayChallenge(progress, today);
  const done = isChallengeDone(progress, today);
  const song = getSong(songId);
  if (!song)
    return (
      <div className="stack">
        <PageHeader title="Canción no encontrada" backTo="/canciones" />
        <ButtonLink to="/canciones" variant="secondary">Ver canciones</ButtonLink>
      </div>
    );
  if (!isSongUnlocked(song.unlockedByLessonId, progress.lessons))
    return (
      <div className="stack">
        <PageHeader title={song.title} backTo="/canciones" />
        <Notice tone="warning">Esta pieza aún está bloqueada. Completa la lección que la desbloquea.</Notice>
        <ButtonLink to="/" variant="primary">Ir a mis lecciones</ButtonLink>
      </div>
    );
  return (
    <div className="stack">
      <PageHeader title={song.title} backTo="/canciones" />
      <p>{song.description}</p>
      <section className="card stack-sm">
        <h2 style={{ fontSize: 'var(--fs-md)', margin: 0 }}>Cómo tocarla</h2>
        <ol style={{ margin: 0, paddingLeft: '1.2em' }}>
          {song.howToPlay.map((h, i) => <li key={i}>{h}</li>)}
        </ol>
      </section>
      {challenge?.kind === 'song' && challenge.songId === song.id && (
        <div className={`challenge-banner${done ? ' challenge-banner--done' : ''}`} role="note">
          <Icon name={done ? 'check' : 'sparkle'} size={22} />
          <span><b>{done ? 'Reto de hoy superado' : 'Reto de hoy'}</b> · {challenge.text}</span>
        </div>
      )}
      <SongPlayer song={song} challenge={challenge?.kind === 'song' && challenge.songId === song.id ? { speed: challenge.speed, withoutGuide: challenge.withoutGuide, done } : undefined} />
      <p className="xsmall muted">Derechos: {song.rightsNote}</p>
    </div>
  );
}
