import { useId, useState } from 'react';
import { getTerm } from '../../data/glossary';

/** Término musical que se explica al pulsarlo. */
export function Term({ id }: { id: string }) {
  const t = getTerm(id);
  const [open, setOpen] = useState(false);
  const defId = useId();
  if (!t) return null;
  return (
    <span>
      <button type="button" className="term" aria-expanded={open} aria-controls={defId} onClick={() => setOpen((o) => !o)}>
        {t.term}
      </button>
      {open && <span id={defId} className="term-def" style={{ display: 'block' }}>{t.definition}</span>}
    </span>
  );
}

/** Bloque «Palabras nuevas» con las definiciones visibles. */
export function TermList({ ids }: { ids: string[] }) {
  const terms = ids.map(getTerm).filter((t): t is NonNullable<typeof t> => !!t);
  if (!terms.length) return null;
  return (
    <aside className="card card--plum" aria-label="Palabras nuevas">
      <h3 className="label" style={{ color: 'var(--c-ink-soft)' }}>Palabras nuevas</h3>
      <dl className="stack-sm" style={{ margin: 0 }}>
        {terms.map((t) => (
          <div key={t.id}>
            <dt style={{ fontWeight: 800 }}>{t.term}</dt>
            <dd style={{ margin: 0 }} className="small">{t.definition}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
