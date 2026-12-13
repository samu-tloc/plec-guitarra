import './music.css';

/** Medidor de nivel del micrófono con la marca del umbral de señal. */
export function LevelMeter({ levelDb, thresholdDb, clipping }: { levelDb: number; thresholdDb: number; clipping?: boolean }) {
  const toPct = (db: number) => Math.max(0, Math.min(100, ((db + 80) / 80) * 100));
  const pct = toPct(levelDb);
  const color = clipping ? 'var(--c-danger)' : levelDb >= thresholdDb ? 'var(--c-teal)' : '#b9a9b6';
  return (
    <div>
      <div className="meter" role="meter" aria-label="Nivel de entrada del micrófono" aria-valuemin={-80} aria-valuemax={0} aria-valuenow={Math.round(levelDb)} aria-valuetext={`${Math.round(levelDb)} decibelios`}>
        <div className="meter__fill" style={{ width: `${pct}%`, background: color }} />
        <div className="meter__threshold" style={{ left: `${toPct(thresholdDb)}%` }} title="Umbral de señal" />
      </div>
      <div className="row-between xsmall muted" style={{ marginTop: 4 }}>
        <span>Silencio</span>
        <span>▮ umbral</span>
        <span>Fuerte</span>
      </div>
    </div>
  );
}
