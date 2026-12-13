import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function PageHeader({ title, backTo, backLabel = 'Volver', right }: { title: string; backTo?: string; backLabel?: string; right?: ReactNode }) {
  return (
    <header className="page-header">
      {backTo && (
        <Link to={backTo} className="back-link" aria-label={backLabel}>
          <span aria-hidden="true">←</span>
        </Link>
      )}
      <h1 style={{ flex: 1 }}>{title}</h1>
      {right}
    </header>
  );
}
