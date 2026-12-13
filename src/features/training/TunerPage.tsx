import { PageHeader } from '../../components/ui/PageHeader';
import { TunerView } from './TunerView';
import { useAppStore } from '../../app/providers/AppStore';

export function TunerPage() {
  const { settings } = useAppStore();
  return (
    <div className="stack">
      <PageHeader title="Afinador" backTo="/entrenar" />
      <p className="muted small">Afinación estándar (de la 6.ª a la 1.ª): Mi · La · Re · Sol · Si · Mi (E A D G B E). Referencia: La = {settings.a4Frequency} Hz.</p>
      <TunerView />
    </div>
  );
}
