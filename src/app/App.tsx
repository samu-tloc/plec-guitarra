import { useCallback, useMemo, useState } from 'react';
import { Intro, prefersReducedMotion } from '../components/intro/Intro';
import { PlecPage } from '../features/tour/PlecPage';
import { createHashRouter, Navigate, Outlet, RouterProvider, type RouteObject } from 'react-router';
import { AppStoreProvider, useAppStore } from './providers/AppStore';
import { AppShell } from '../components/layout/AppShell';
import { HomePage } from '../features/learning/HomePage';
import { LessonPage } from '../features/lessons/LessonPage';
import { SongsPage } from '../features/songs/SongsPage';
import { SongDetailPage } from '../features/songs/SongDetailPage';
import { TrainPage } from '../features/training/TrainPage';
import { TunerPage } from '../features/training/TunerPage';
import { MetronomePage } from '../features/training/MetronomePage';
import { NoteDetectorPage } from '../features/training/NoteDetectorPage';
import { ChordsPage } from '../features/training/ChordsPage';
import { AudioValidationPage } from '../features/training/AudioValidationPage';
import { ProgressPage } from '../features/progress/ProgressPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { OnboardingPage } from '../features/onboarding/OnboardingPage';
import { Mascot } from '../components/mascot/Mascot';
import { Notice } from '../components/ui/Notice';
import type { Repositories } from '../services/storage/repositories';
import { ButtonLink } from '../components/ui/Button';

/** Si no se ha completado la bienvenida, se muestra primero. */
function RequireOnboarding() {
  const { settings } = useAppStore();
  if (!settings.onboardingCompleted) return <Navigate to="/bienvenida" replace />;
  return <Outlet />;
}

function NotFound() {
  return (
    <div className="stack center" style={{ alignItems: 'center' }}>
      <Mascot mood="surprised" size={110} />
      <h1>Aquí no hay nada</h1>
      <ButtonLink to="/">Volver al inicio</ButtonLink>
    </div>
  );
}

export const routes: RouteObject[] = [
  { path: '/bienvenida', element: <OnboardingPage /> },
  {
    element: <RequireOnboarding />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/leccion/:lessonId', element: <LessonPage /> },
          { path: '/canciones', element: <SongsPage /> },
          { path: '/canciones/:songId', element: <SongDetailPage /> },
          { path: '/entrenar', element: <TrainPage /> },
          { path: '/entrenar/afinador', element: <TunerPage /> },
          { path: '/entrenar/metronomo', element: <MetronomePage /> },
          { path: '/entrenar/notas', element: <NoteDetectorPage /> },
          { path: '/entrenar/acordes', element: <ChordsPage /> },
          { path: '/entrenar/prueba-audio', element: <AudioValidationPage /> },
          { path: '/progreso', element: <ProgressPage /> },
          { path: '/plec', element: <PlecPage /> },
          { path: '/perfil', element: <ProfilePage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
];

/** La entrada se ve una vez por cada vez que se abre la app (no en pruebas automáticas). */
let introSeen = false;
function shouldShowIntro() {
  if (introSeen || import.meta.env.MODE === 'test') return false;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return false;
  return !prefersReducedMotion();
}

function Gate() {
  const { ready, loadError, settings } = useAppStore();
  const router = useMemo(() => createHashRouter(routes), []);
  const [intro, setIntro] = useState(shouldShowIntro);
  const endIntro = useCallback(() => {
    introSeen = true;
    setIntro(false);
  }, []);
  if (!ready)
    return (
      <div className="loading" aria-busy="true">
        <Mascot mood="focused" size={90} title="Cargando" />
      </div>
    );
  if (loadError)
    return (
      <div className="onboarding">
        <Notice tone="danger" live>No se pudieron leer tus datos guardados: {loadError}. Si usas navegación privada, el navegador puede bloquear el guardado.</Notice>
      </div>
    );
  return (
    <>
      <RouterProvider router={router} />
      {intro && <Intro onDone={endIntro} music={settings.musicEnabled ?? true} />}
    </>
  );
}

export function App({ repos }: { repos: Repositories }) {
  return (
    <AppStoreProvider repos={repos}>
      <Gate />
    </AppStoreProvider>
  );
}
