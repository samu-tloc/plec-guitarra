import { Link } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { useAppStore } from '../../app/providers/AppStore';

/** Deja claro si el reconocimiento de audio ya se validó con la guitarra real. */
export function AudioStatusBadge() {
  const { audioValidated } = useAppStore();
  if (audioValidated)
    return <span className="chip chip--success"><Icon name="headphones" size={16} /> Audio validado con tu guitarra</span>;
  return (
    <Link to="/entrenar/prueba-audio" className="chip chip--warning" style={{ textDecoration: 'none' }}>
      <Icon name="beta" size={16} /> Beta · pendiente de validar con tu guitarra
    </Link>
  );
}
