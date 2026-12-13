/**
 * Trazo «a mano»: desplaza ligeramente las coordenadas de un trazado SVG con ruido
 * determinista. Sustituye a un filtro SVG de desplazamiento, que es caro de animar en móviles.
 */
const ARGS: Record<string, number> = { m: 2, l: 2, t: 2, q: 4, s: 4, c: 6, h: 1, v: 1, a: 7, z: 0 };

function noise(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export function wobble(d: string, amount = 1.6, seed = 1): string {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let out = '';
  let cmd = '';
  let argIdx = 0;
  let n = 0;
  for (const t of tokens) {
    if (/[a-zA-Z]/.test(t)) {
      cmd = t;
      argIdx = 0;
      out += t;
      continue;
    }
    const lower = cmd.toLowerCase();
    const count = ARGS[lower] ?? 2;
    const pos = count ? argIdx % count : 0;
    let v = parseFloat(t);
    const isArcFlagOrRadius = lower === 'a' && pos < 5;
    if (!isArcFlagOrRadius) v += noise(n++, seed) * amount * (cmd === lower && lower !== 'm' ? 0.5 : 1);
    out += `${out && !/[a-zA-Z]$/.test(out) ? ' ' : ''}${Math.round(v * 10) / 10}`;
    argIdx++;
  }
  return out;
}
