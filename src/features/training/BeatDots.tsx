export function BeatDots({ beatsPerBar, current }: { beatsPerBar: number; current: number | null }) {
  return (
    <div className="beat-dots" aria-hidden="true">
      {Array.from({ length: beatsPerBar }, (_, i) => (
        <span key={i} className="beat-dot" data-accent={i === 0} data-on={current === i} />
      ))}
    </div>
  );
}
