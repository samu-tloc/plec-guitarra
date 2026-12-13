import type { IllustrationId } from '../../types/content';
import { STANDARD_TUNING } from '../../domain/music/tuning';
import { TabView } from './TabView';
import './music.css';

/** Ilustraciones originales y genéricas (no reproducen la forma de ningún modelo comercial). */
export function Illustration({ id }: { id: IllustrationId }) {
  switch (id) {
    case 'guitar_parts':
      return <GuitarParts />;
    case 'strings':
      return <Strings />;
    case 'pick_grip':
      return <PickGrip />;
    case 'muted_strum':
      return <MutedStrum />;
    case 'volume_safety':
      return <VolumeSafety />;
    case 'tab_explained':
      return (
        <div className="card" style={{ padding: 'var(--space-3)' }}>
          <TabView
            label="Ejemplo de tablatura: 6.ª cuerda al aire, después 4.ª y 3.ª al aire"
            timeSignature={{ beatsPerBar: 4, beatUnit: 4 }}
            bars={[{ events: [
              { kind: 'note', beat: 0, duration: 1, string: 6, fret: 0 },
              { kind: 'note', beat: 1, duration: 1, string: 4, fret: 0 },
              { kind: 'note', beat: 2, duration: 1, string: 3, fret: 0 },
              { kind: 'note', beat: 3, duration: 1, string: 5, fret: 2 },
            ] }]}
          />
          <p className="xsmall muted" style={{ margin: 0 }}>Arriba la 1.ª cuerda (fina), abajo la 6.ª (gruesa). El último número, 2, significa «pisa la 5.ª cuerda en el traste 2».</p>
        </div>
      );
    case 'posture':
      return null;
  }
}

function Label({ x, y, text, tx, ty }: { x: number; y: number; text: string; tx: number; ty: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={tx} y2={ty + (ty < y ? 6 : -14)} stroke="var(--c-plum)" strokeWidth="1.5" />
      <circle cx={x} cy={y} r="3.5" fill="var(--c-plum)" />
      <text x={tx} y={ty} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--c-plum)">{text}</text>
    </g>
  );
}

function GuitarParts() {
  return (
    <svg className="diagram" viewBox="0 0 560 230" role="img" aria-label="Guitarra eléctrica genérica con sus partes: pala con clavijas a la izquierda, mástil con trastes en el centro, y cuerpo con pastillas y puente a la derecha.">
      {/* pala */}
      <path d="M18 96 Q14 82 30 80 L82 90 L82 134 L30 144 Q14 142 18 128 Z" fill="#f7d6a8" stroke="#2b1a3f" strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={36 + i * 16} cy={78 - i * 2} r="6" fill="#c9c3cf" stroke="#2b1a3f" strokeWidth="2" />
          <circle cx={36 + i * 16} cy={146 + i * 2} r="6" fill="#c9c3cf" stroke="#2b1a3f" strokeWidth="2" />
        </g>
      ))}
      {/* mástil */}
      <rect x="82" y="98" width="250" height="28" rx="4" fill="#e9b97a" stroke="#2b1a3f" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={98 + i * 20} x2={98 + i * 20} y1="99" y2="125" stroke="#8b7d8f" strokeWidth="2.5" />
      ))}
      {[176, 216, 256].map((x) => <circle key={x} cx={x + 10} cy="112" r="2.6" fill="#fff" />)}
      {/* cuerpo genérico */}
      <path d="M326 78 C360 40 420 52 446 70 C470 50 540 52 548 104 C556 160 500 196 432 186 C372 196 326 172 322 140 C318 118 310 98 326 78 Z" fill="#6b3fc2" stroke="#2b1a3f" strokeWidth="3" />
      <path d="M352 150 C366 176 420 182 446 166" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="6" strokeLinecap="round" />
      {/* pastillas */}
      {[388, 424].map((x) => <rect key={x} x={x} y="94" width="18" height="36" rx="5" fill="#f5f2ea" stroke="#2b1a3f" strokeWidth="2" />)}
      <rect x="470" y="92" width="16" height="40" rx="3" fill="#c9c3cf" stroke="#2b1a3f" strokeWidth="2" />
      {/* cuerdas */}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1="62" x2="478" y1={102 + i * 4} y2={102 + i * 4} stroke="#d8d2dc" strokeWidth={1.6 - i * 0.15} />
      ))}
      <Label x={40} y={112} text="Pala y clavijas" tx={58} ty={30} />
      <Label x={200} y={112} text="Mástil" tx={200} ty={60} />
      <Label x={158} y={124} text="Trastes" tx={150} ty={200} />
      <Label x={406} y={130} text="Pastillas" tx={360} ty={218} />
      <Label x={478} y={130} text="Puente" tx={500} ty={218} />
      <Label x={500} y={86} text="Cuerpo" tx={500} ty={34} />
    </svg>
  );
}

function Strings() {
  return (
    <svg className="diagram" viewBox="0 0 520 220" role="img" aria-label="Las seis cuerdas vistas desde arriba: la 6.ª, Mi grave, es la más gruesa; luego 5.ª La, 4.ª Re, 3.ª Sol, 2.ª Si y 1.ª Mi agudo, la más fina.">
      <rect x="0" y="0" width="520" height="220" rx="20" fill="#fff" />
      {STANDARD_TUNING.map((s, i) => {
        const y = 30 + i * 32;
        return (
          <g key={s.number}>
            <line x1="150" x2="500" y1={y} y2={y} stroke={i < 3 ? '#b6884b' : '#a9a3ad'} strokeWidth={6 - i * 0.9} strokeLinecap="round" />
            <text x="16" y={y + 5} fontSize="16" fontWeight="900" fill="var(--c-primary-strong)">{s.number}.ª</text>
            <text x="56" y={y + 5} fontSize="15" fontWeight="750" fill="var(--c-ink)">{s.nameEs} · {s.pitchClass}</text>
          </g>
        );
      })}
    </svg>
  );
}

function PickGrip() {
  return (
    <svg className="diagram" viewBox="0 0 520 200" role="img" aria-label="Cómo sujetar la púa: entre la yema del pulgar y el lateral del índice, dejando asomar solo la punta.">
      <rect width="520" height="200" rx="20" fill="#fff" />
      <path d="M90 150 C70 100 90 40 150 40 C210 40 230 100 210 150 Z" fill="#ffd9bf" stroke="#2b1a3f" strokeWidth="3" />
      <path d="M150 128 C138 128 116 100 116 84 C116 70 130 64 150 64 C170 64 184 70 184 84 C184 100 162 128 150 128 Z" fill="var(--c-primary)" stroke="#2b1a3f" strokeWidth="3" />
      <ellipse cx="150" cy="80" rx="30" ry="22" fill="#ffc7a3" stroke="#2b1a3f" strokeWidth="3" />
      <text x="260" y="70" fontSize="17" fontWeight="800" fill="var(--c-ink)">Pulgar encima</text>
      <text x="260" y="100" fontSize="17" fontWeight="800" fill="var(--c-ink)">Índice debajo, de lado</text>
      <text x="260" y="130" fontSize="17" fontWeight="800" fill="var(--c-primary-strong)">Solo asoma la punta</text>
      <line x1="252" y1="126" x2="164" y2="122" stroke="var(--c-primary-strong)" strokeWidth="2" strokeDasharray="4 4" />
    </svg>
  );
}

function MutedStrum() {
  return (
    <svg className="diagram" viewBox="0 0 520 200" role="img" aria-label="Rasgueo apagado: los dedos de la mano izquierda descansan sobre las cuerdas sin apretar y la púa baja por todas ellas. Suena «chk».">
      <rect width="520" height="200" rx="20" fill="#fff" />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1="40" x2="480" y1={50 + i * 20} y2={50 + i * 20} stroke="#b9a9b6" strokeWidth={4 - i * 0.5} />
      ))}
      {[150, 180, 210, 240].map((x) => <ellipse key={x} cx={x} cy={100} rx="12" ry="56" fill="#ffd9bf" fillOpacity="0.85" stroke="#2b1a3f" strokeWidth="2" />)}
      <path d="M380 30 L380 170" stroke="var(--c-teal)" strokeWidth="5" strokeLinecap="round" />
      <path d="M368 154 L380 172 L392 154" fill="none" stroke="var(--c-teal)" strokeWidth="5" strokeLinecap="round" />
      <text x="410" y="110" fontSize="28" fontWeight="900" fill="var(--c-plum)">chk</text>
      <text x="120" y="190" fontSize="14" fontWeight="750" fill="var(--c-ink-soft)">dedos apoyados, sin apretar</text>
    </svg>
  );
}

function VolumeSafety() {
  return (
    <svg className="diagram" viewBox="0 0 520 170" role="img" aria-label="Amplificador con el volumen bajo: empieza siempre con poco volumen y súbelo poco a poco.">
      <rect width="520" height="170" rx="20" fill="#fff" />
      <rect x="40" y="30" width="170" height="120" rx="14" fill="#2b1a3f" />
      <rect x="54" y="72" width="142" height="66" rx="8" fill="#4a3560" />
      {[70, 110, 150].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="50" r="10" fill="#f5f2ea" />
          <line x1={x} y1="50" x2={x + (i === 0 ? -6 : 0)} y2={i === 0 ? 44 : 41} stroke="#2b1a3f" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <text x="240" y="70" fontSize="18" fontWeight="850" fill="var(--c-ink)">Volumen bajo al empezar</text>
      <text x="240" y="100" fontSize="15" fontWeight="650" fill="var(--c-ink-soft)">Súbelo poco a poco.</text>
      <text x="240" y="124" fontSize="15" fontWeight="650" fill="var(--c-ink-soft)">Si te pitan los oídos, baja.</text>
    </svg>
  );
}
