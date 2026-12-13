import { useState } from 'react';
import { Icon } from '../../components/ui/Icon';
import { Navigate, useNavigate } from 'react-router';
import { useAppStore } from '../../app/providers/AppStore';
import { Button } from '../../components/ui/Button';
import { Mascot } from '../../components/mascot/Mascot';
import { Segmented } from '../../components/ui/Segmented';
import { BRAND } from '../../config/brand';
import { STANDARD_TUNING } from '../../domain/music/tuning';
import type { DailyGoalMinutes } from '../../types/models';
import { LESSONS } from '../../data/lessons/lessons';

const TOTAL = 7;

export function OnboardingPage() {
  const { updateSettings, settings } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<DailyGoalMinutes>(settings.dailyGoalMinutes);
  const [finishing, setFinishing] = useState(false);
  const next = () => setStep((s) => Math.min(TOTAL - 1, s + 1));

  const finish = async () => {
    setFinishing(true);
    await updateSettings({ onboardingCompleted: true, dailyGoalMinutes: goal });
    navigate(`/leccion/${LESSONS[0]!.id}`);
  };

  // Si ya se completó la bienvenida (p. ej. al recargar esta dirección), ir al inicio.
  if (settings.onboardingCompleted && !finishing) return <Navigate to="/" replace />;

  return (
    <main id="main" className="onboarding">
      <div className="progress-bar" role="progressbar" aria-label="Pasos de bienvenida" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1}>
        <div className="progress-bar__fill" style={{ width: `${((step + 1) / TOTAL) * 100}%` }} />
      </div>
      <div className="onboarding__body stack center" style={{ alignItems: 'center' }}>
        {step === 0 && (
          <>
            <Mascot mood="happy" size={150} />
            <h1>Bienvenido a {BRAND.appName}</h1>
            <p style={{ fontSize: 'var(--fs-lg)' }}>Aquí vas a tocar música con tu guitarra desde hoy mismo. Sin saber nada de teoría.</p>
            <Button size="lg" block onClick={next}>Empezar</Button>
          </>
        )}
        {step === 1 && (
          <>
            <Icon name="guitar" size={64} />
            <h1>Tu guitarra</h1>
            <p style={{ fontSize: 'var(--fs-lg)' }}>Vamos a aprender con una <strong>guitarra eléctrica de seis cuerdas</strong>.</p>
            <Button size="lg" block onClick={next}>Sí, es la mía</Button>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Afinación estándar</h1>
            <p>Las seis cuerdas, de la más gruesa a la más fina, sonarán así:</p>
            <div className="string-pills" style={{ width: '100%' }}>
              {STANDARD_TUNING.map((s) => (
                <div key={s.number} className="string-pill" style={{ cursor: 'default' }}>
                  <span>{s.pitchClass}</span>
                  <small>{s.nameEs}</small>
                </div>
              ))}
            </div>
            <p className="small muted">Es la afinación más común (E A D G B E). Te ayudaré a afinar en la lección 2.</p>
            <Button size="lg" block onClick={next}>De acuerdo</Button>
          </>
        )}
        {step === 3 && (
          <>
            <Mascot mood="surprised" size={110} />
            <h1>Desde cero</h1>
            <p style={{ fontSize: 'var(--fs-lg)' }}>Empezamos como si nunca hubieras tocado: explicaré cada palabra nueva la primera vez que aparezca.</p>
            <Button size="lg" block onClick={next}>Perfecto, nunca he tocado</Button>
          </>
        )}
        {step === 4 && (
          <>
            <h1>¿Cuánto quieres practicar al día?</h1>
            <p>Poco y a menudo funciona mejor que mucho de golpe. Podrás cambiarlo cuando quieras.</p>
            <div style={{ width: '100%' }}>
              <Segmented<DailyGoalMinutes> label="Objetivo diario" value={goal} onChange={setGoal}
                options={[{ value: 5, label: '5 min' }, { value: 10, label: '10 min' }, { value: 15, label: '15 min' }]} />
            </div>
            <Button size="lg" block onClick={next}>Elegir {goal} minutos</Button>
          </>
        )}
        {step === 5 && (
          <>
            <Mascot mood="celebrating" size={150} />
            <h1>¡Hola! Soy {BRAND.mascotName}</h1>
            <p style={{ fontSize: 'var(--fs-lg)' }}>Soy una púa y voy a acompañarte. Te diré cuándo te oigo de verdad y cuándo no estoy seguro: nunca me lo invento.</p>
            <Button size="lg" block onClick={next}>Encantado, {BRAND.mascotName}</Button>
          </>
        )}
        {step === 6 && (
          <>
            <Mascot mood="focused" size={120} />
            <h1>Coge tu guitarra</h1>
            <p style={{ fontSize: 'var(--fs-lg)' }}>Tu primera lección dura 5 minutos y termina con tu primer sonido.</p>
            <Button size="lg" block onClick={() => void finish()}>Empezar mi primera lección</Button>
          </>
        )}
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>← Atrás</Button>
        )}
      </div>
    </main>
  );
}
