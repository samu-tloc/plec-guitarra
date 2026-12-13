import { NavLink, Outlet, Link } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { visibleStreak } from '../../domain/gamification/progress';
import { BRAND } from '../../config/brand';
import { Mascot } from '../mascot/Mascot';
import './layout.css';

const NAV = [
  { to: '/', icon: '🗺️', label: 'Aprender', end: true },
  { to: '/canciones', icon: '🎸', label: 'Canciones' },
  { to: '/entrenar', icon: '🎯', label: 'Entrenar' },
  { to: '/progreso', icon: '📈', label: 'Progreso' },
  { to: '/perfil', icon: '🙂', label: 'Perfil' },
];

export function AppShell() {
  const { progress, today } = useAppStore();
  const streak = visibleStreak(progress, today);
  return (
    <div className="shell">
      <a href="#main" className="skip-link">Saltar al contenido</a>
      <nav className="tabbar" aria-label="Secciones principales">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
            <span className="tab-icon" aria-hidden="true">{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="shell__main">
        <header className="topbar">
          <Link to="/" className="brand" aria-label={`${BRAND.appName}, inicio`}>
            <Mascot mood="happy" size={30} animated={false} title="" />
            <span>{BRAND.appName}</span>
          </Link>
          <div className="row" style={{ gap: 8 }}>
            <Link to="/progreso" className="chip chip--plum" style={{ textDecoration: 'none' }} aria-label={`Racha: ${streak} días`}>🔥 {streak}</Link>
            <Link to="/progreso" className="chip chip--sun" style={{ textDecoration: 'none' }} aria-label={`${progress.xp} puntos de experiencia`}>⭐ {progress.xp}</Link>
          </div>
        </header>
        <main id="main" className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
