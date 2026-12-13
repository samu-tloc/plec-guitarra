import { Link } from 'react-router';
import { currentVenue, getAccessory, nextVenue, venueProgress } from '../../domain/gamification/tour';
import { Icon } from '../../components/ui/Icon';
import { SONGS } from '../../data/songs/songs';
import type { Progress } from '../../types/models';

/** Tarjeta «Próximo local»: cuántos fans faltan y qué se desbloquea al llegar. */
export function VenueCard({ progress }: { progress: Progress }) {
  const fans = progress.xp;
  const cur = currentVenue(fans);
  const nxt = nextVenue(fans);
  if (!nxt)
    return (
      <section className="card" aria-label="Tu gira">
        <div className="label label--red">Tu gira</div>
        <h2 style={{ fontSize: 'var(--fs-lg)', margin: '2px 0 0' }}>¡Estás en {cur.name}!</h2>
        <p className="small muted" style={{ margin: 0 }}>{fans} fans. Has llegado al último local de esta versión.</p>
      </section>
    );
  const gift = nxt.giftAccessoryId ? getAccessory(nxt.giftAccessoryId) : undefined;
  const pct = Math.round(venueProgress(fans) * 100);
  const nextSong = SONGS.find((s) => s.unlockedByLessonId && !(s.unlockedByLessonId in progress.lessons));
  return (
    <section className="card" aria-label="Próximo local de tu gira">
      <div className="row-between" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="label label--red">Próximo local</div>
          <h2 style={{ fontSize: 'var(--fs-lg)', margin: '2px 0 0' }}>{nxt.name}</h2>
        </div>
        <div className="counter" style={{ fontSize: '1.1rem' }}>{fans}<span className="muted" style={{ fontWeight: 600 }}>&nbsp;/ {nxt.fans} fans</span></div>
      </div>
      <div className="progress-bar" style={{ margin: '12px 0' }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Fans hacia ${nxt.name}`}>
        <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="small muted" style={{ margin: '0 0 8px' }}>Ahora tocas en {cur.name}. Al llegar a {nxt.name} desbloqueas:</p>
      <div className="row" style={{ gap: 8 }}>
        {gift && <Link to="/plec" className="chip"><Icon name={gift.id === 'sunglasses' ? 'sunglasses' : gift.id === 'bandana' ? 'bandana' : gift.id === 'hat' ? 'hat' : 'headphones'} size={18} />{gift.name} para Plec</Link>}
        {nextSong && <span className="chip"><Icon name="music" size={16} />Nuevas piezas al avanzar</span>}
      </div>
    </section>
  );
}
