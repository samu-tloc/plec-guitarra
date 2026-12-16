import { useEffect, useState } from 'react';
import { Mascot } from '../mascot/Mascot';
import { BRAND } from '../../config/brand';
import { appSound } from '../../services/audio/appSound';
import './intro.css';

const DURATION_MS = 2600;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Entrada de la app: Plec cae al escenario, saltan unas chispas y aparece el nombre.
 * Suena la marca sonora si hay un archivo real configurado. Se salta con un toque.
 */
export function Intro({ onDone, music }: { onDone: () => void; music: boolean }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (music) void appSound.playJingle();
    const t1 = setTimeout(() => setLeaving(true), DURATION_MS - 350);
    const t2 = setTimeout(onDone, DURATION_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onDone, music]);
  return (
    <button type="button" className={`intro${leaving ? ' intro--leaving' : ''}`} onClick={onDone} aria-label={`${BRAND.appName}. Toca para entrar`}>
      <span className="intro__spark intro__spark--1" aria-hidden="true" />
      <span className="intro__spark intro__spark--2" aria-hidden="true" />
      <span className="intro__spark intro__spark--3" aria-hidden="true" />
      <span className="intro__spark intro__spark--4" aria-hidden="true" />
      <span className="intro__plec"><Mascot mood="celebrating" size={150} /></span>
      <span className="intro__name">{BRAND.appName}</span>
      <span className="intro__tagline">{BRAND.appTagline}</span>
      <span className="intro__skip">Toca para entrar</span>
    </button>
  );
}
