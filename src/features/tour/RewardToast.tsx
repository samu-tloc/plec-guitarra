import { Link } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { Icon } from '../../components/ui/Icon';
import { rewardText } from './rewardText';
import './tour.css';

/** Aviso de recompensas recién ganadas (local nuevo, regalo, objetivo diario, racha). */
export function RewardToast() {
  const { rewardEvents, dismissRewards } = useAppStore();
  if (rewardEvents.length === 0) return null;
  const hasGift = rewardEvents.some((e) => e.kind === 'gift');
  return (
    <section className="reward-toast" role="status" aria-label="Recompensas nuevas">
      <span className="reward-toast__icon"><Icon name="sparkle" size={22} /></span>
      <div style={{ flex: 1 }}>
        {rewardEvents.map((e, i) => <p key={i} style={{ margin: 0 }}>{rewardText(e)}</p>)}
        {hasGift && <Link to="/plec" onClick={dismissRewards} className="reward-toast__link">Ver a Plec</Link>}
      </div>
      <button type="button" className="reward-toast__close" onClick={dismissRewards} aria-label="Cerrar aviso"><Icon name="close" size={18} /></button>
    </section>
  );
}
