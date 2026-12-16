/**
 * Partículas del fondo: unas pocas púas y notas que suben muy despacio.
 * Decorativas (aria-hidden), detrás del contenido, sin capturar toques.
 * No se muestran en pantallas de práctica ni con «reducir movimiento».
 */
const ITEMS = [
  { kind: 'pick', left: 8, size: 12, dur: 26, delay: 0 },
  { kind: 'note', left: 22, size: 14, dur: 32, delay: 9 },
  { kind: 'dot', left: 37, size: 6, dur: 22, delay: 4 },
  { kind: 'pick', left: 55, size: 10, dur: 29, delay: 15 },
  { kind: 'note', left: 71, size: 12, dur: 35, delay: 2 },
  { kind: 'dot', left: 84, size: 7, dur: 24, delay: 12 },
  { kind: 'pick', left: 93, size: 9, dur: 31, delay: 20 },
] as const;

export function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {ITEMS.map((p, i) => (
        <span
          key={i}
          className={`particle particle--${p.kind}`}
          style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `-${p.delay}s` }}
        />
      ))}
    </div>
  );
}
