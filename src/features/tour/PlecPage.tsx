import { useState } from 'react';
import { Link } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { ACCESSORIES, VENUES, currentVenue, equippedList, type Accessory } from '../../domain/gamification/tour';
import {
  DAILY_GOAL_FANS,
  DAILY_GOAL_PICKS,
  PICKS_DAILY_PRACTICE_CAP,
  PICKS_FIRST_LESSON,
  PICKS_REPEAT_LESSON,
  STREAK_MILESTONES,
} from '../../domain/gamification/rules';
import { Mascot } from '../../components/mascot/Mascot';
import { Button } from '../../components/ui/Button';
import { Icon, type IconName } from '../../components/ui/Icon';
import { BRAND } from '../../config/brand';
import './tour.css';

const ICON: Record<string, IconName> = { sunglasses: 'sunglasses', bandana: 'bandana', hat: 'hat', headphones: 'headphones' };
const SLOT: Record<Accessory['slot'], string> = { eyes: 'los ojos', head: 'la cabeza' };

export function PlecPage() {
  const { progress, buyAccessory, toggleAccessory } = useAppStore();
  const [msg, setMsg] = useState<string | null>(null);
  const venue = currentVenue(progress.xp);
  const giftOf = (id: string) => VENUES.find((v) => v.giftAccessoryId === id);

  const buy = async (a: Accessory) => {
    const r = await buyAccessory(a.id);
    setMsg(r.ok ? `¡${a.name} para ${BRAND.mascotName}! Pulsa «Poner» para estrenarlo.` : r.reason === 'not_enough' ? `Te faltan ${a.price - progress.picks} púas.` : null);
  };

  return (
    <div className="stack">
      <header className="row-between">
        <div>
          <div className="label muted">Tu compañero de gira</div>
          <h1 style={{ margin: 0 }}>{BRAND.mascotName}</h1>
        </div>
        <Link to="/perfil" className="btn btn--secondary btn--sm"><Icon name="gear" size={18} />Ajustes</Link>
      </header>

      <section className="plec-stage" aria-label={`${BRAND.mascotName} y tus números`}>
        <Mascot mood="happy" size={130} accessories={equippedList(progress)} />
        <div className="row" style={{ justifyContent: 'center', gap: 24, marginTop: 8 }}>
          <div><div className="display" style={{ fontSize: '1.8rem', color: 'var(--c-brass-hi)' }}>{progress.picks}</div><div className="label" style={{ opacity: 0.8 }}>púas</div></div>
          <div><div className="display" style={{ fontSize: '1.8rem', color: 'var(--c-brass-hi)' }}>{progress.xp}</div><div className="label" style={{ opacity: 0.8 }}>fans</div></div>
          <div><div className="display" style={{ fontSize: '1.3rem', lineHeight: 1.6, color: 'var(--c-brass-hi)' }}>{venue.name}</div><div className="label" style={{ opacity: 0.8 }}>tocas en</div></div>
        </div>
      </section>

      {msg && <p className="card small" role="status" style={{ margin: 0 }}>{msg}</p>}

      <section aria-label="Accesorios">
        <h2 style={{ fontSize: 'var(--fs-lg)' }}>Accesorios</h2>
        <div className="wardrobe">
          {ACCESSORIES.map((a) => {
            const owned = progress.accessoriesOwned.includes(a.id);
            const on = progress.accessoriesEquipped[a.slot] === a.id;
            const gift = giftOf(a.id);
            return (
              <div key={a.id} className="item" data-on={on}>
                <span className="item__icon"><Icon name={ICON[a.id] ?? 'sparkle'} size={30} /></span>
                <div>
                  <strong>{a.name}</strong>
                  <div className="xsmall muted">Para {SLOT[a.slot]}{gift && !owned ? ` · gratis al llegar a ${gift.name}` : ''}</div>
                </div>
                {owned ? (
                  <Button size="sm" variant={on ? 'teal' : 'secondary'} aria-pressed={on} onClick={() => void toggleAccessory(a.id)}>{on ? 'Quitar' : 'Poner'}</Button>
                ) : (
                  <Button size="sm" variant="primary" disabled={progress.picks < a.price} onClick={() => void buy(a)}>
                    <Icon name="pick" size={16} />{a.price} púas
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="card" aria-label="Cómo funciona la gira">
        <h2 style={{ fontSize: 'var(--fs-lg)' }}>Cómo funciona la gira</h2>
        <ul className="how small">
          <li><strong>Fans</strong>: los ganas al completar una lección por primera vez y al cumplir tu objetivo diario (+{DAILY_GOAL_FANS}). Con más fans llegas a locales mayores: {VENUES.map((v) => v.name).join(' → ')}. Cada local regala un accesorio.</li>
          <li><strong>Púas</strong>: +{PICKS_FIRST_LESSON} por lección nueva, +{PICKS_REPEAT_LESSON} por repaso o pieza completa (máximo {PICKS_DAILY_PRACTICE_CAP} al día), +{DAILY_GOAL_PICKS} por objetivo diario y extra por racha ({STREAK_MILESTONES.map((m) => `${m.days} días: +${m.picks}`).join(', ')}).</li>
          <li>Se premia la práctica hecha. La app nunca da por acertado algo que no ha podido escuchar.</li>
        </ul>
      </section>
    </div>
  );
}
