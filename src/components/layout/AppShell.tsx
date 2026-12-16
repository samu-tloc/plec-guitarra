import { NavLink, Outlet, Link, useLocation } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { visibleStreak } from '../../domain/gamification/progress';
import { BRAND } from '../../config/brand';
import { Icon, type IconName } from '../ui/Icon';
import { RewardToast } from '../../features/tour/RewardToast';
import { isPracticeRoute, setKeepAwake } from '../../services/platform/keepAwake';
import { useEffect } from 'react';
import { Particles } from './Particles';
import { appSound } from '../../services/audio/appSound';
import './layout.css';

const NAV: Array<{ to: string; icon: IconName; label: string; end?: boolean }> = [
  { to: '/', icon: 'tour', label: 'Gira', end: true },
  { to: '/canciones', icon: 'music', label: 'Canciones' },
  { to: '/entrenar', icon: 'train', label: 'Entrenar' },
  { to: '/progreso', icon: 'progress', label: 'Progreso' },
  { to: '/plec', icon: 'plec', label: BRAND.mascotName },
];

export function AppShell() {
  const { progress, today, settings } = useAppStore();
  const streak = visibleStreak(progress, today);
  const location = useLocation();
  const practising = isPracticeRoute(location.pathname);
  // La pantalla no se apaga en las pantallas de práctica.
  useEffect(() => {
    void setKeepAwake(practising);
  }, [practising]);
  useEffect(() => () => void setKeepAwake(false), []);
  // Música de fondo: nunca en pantallas de práctica; se puede apagar en Ajustes.
  const musicOn = settings.musicEnabled ?? true;
  useEffect(() => appSound.setEnabled(musicOn), [musicOn]);
  useEffect(() => appSound.setAllowed(!practising), [practising]);
  useEffect(() => {
    const unlock = () => appSound.unlock();
    window.addEventListener('pointerdown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      appSound.setAllowed(false);
    };
  }, []);
  return (
    <div className="shell">
      {!practising && <Particles />}
      <a href="#main" className="skip-link">Saltar al contenido</a>
      <nav className="tabbar" aria-label="Secciones principales">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
            <Icon name={n.icon} size={24} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="shell__main">
        <header className="topbar">
          <Link to="/" className="brand" aria-label={`${BRAND.appName}, inicio`}>{BRAND.appName}</Link>
          <div className="row" style={{ gap: 16 }}>
            <Link to="/progreso" className="counter" aria-label={`Racha: ${streak} ${streak === 1 ? 'día' : 'días'}`}><Icon name="flame" size={20} /><span key={streak} className="counter__value">{streak}</span></Link>
            <Link to="/plec" className="counter" aria-label={`${progress.picks} púas`}><Icon name="pick" size={20} /><span key={progress.picks} className="counter__value">{progress.picks}</span></Link>
            <Link to="/perfil" className="topbar__gear" aria-label="Ajustes y copia de seguridad"><Icon name="gear" size={22} /></Link>
          </div>
        </header>
        <main id="main" className="content">
          <RewardToast />
          {/* Cada pantalla entra con una animación corta (se desactiva con «reducir movimiento»). */}
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
