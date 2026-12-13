/**
 * Genera tests/fixtures/strings-sequence.wav: 4 s de silencio (con un ruido muy bajo)
 * y después las seis cuerdas al aire (6.ª→1.ª) sintetizadas, 2,5 s cada una.
 * Se usa como «micrófono falso» de Chrome en las pruebas end-to-end.
 * NO es una grabación de guitarra real.
 *
 * Uso: node scripts/make-test-audio.ts
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { karplusStrong, mulberry32 } from '../src/services/audio/synth.ts';

const SR = 48000;
const midis = [40, 45, 50, 55, 59, 64];
const silence = 4;
const perString = 2.5;
const total = Math.round(SR * (silence + perString * midis.length));
const data = new Float32Array(total);
const rand = mulberry32(99);
for (let i = 0; i < total; i++) data[i] = (rand() * 2 - 1) * 0.0005;
midis.forEach((m, k) => {
  const f = 440 * Math.pow(2, (m - 69) / 12);
  const pluck = karplusStrong({ sampleRate: SR, frequency: f, seconds: perString, seed: m, amplitude: 0.35, decay: 0.997 });
  const offset = Math.round(SR * (silence + k * perString));
  for (let i = 0; i < pluck.length; i++) data[offset + i]! += pluck[i]!;
});

const buf = Buffer.alloc(44 + total * 2);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + total * 2, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 2, 28);
buf.writeUInt16LE(2, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(total * 2, 40);
for (let i = 0; i < total; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(data[i]! * 32767))), 44 + i * 2);
mkdirSync('tests/fixtures', { recursive: true });
writeFileSync('tests/fixtures/strings-sequence.wav', buf);
console.log(`tests/fixtures/strings-sequence.wav (${(buf.length / 1024).toFixed(0)} KB)`);
