import { getAudioContext } from './audioContext';
import { karplusStrong, mutedStrum } from './synth';
import { midiToFrequency } from '../../domain/music/notes';

const cache = new Map<string, AudioBuffer>();

function bufferFrom(ctx: BaseAudioContext, data: Float32Array): AudioBuffer {
  const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
  buf.getChannelData(0).set(data);
  return buf;
}

function pluckBuffer(ctx: BaseAudioContext, midi: number, a4: number): AudioBuffer {
  const key = `${midi}@${a4}@${ctx.sampleRate}`;
  let b = cache.get(key);
  if (!b) {
    b = bufferFrom(ctx, karplusStrong({ sampleRate: ctx.sampleRate, frequency: midiToFrequency(midi, a4), seconds: 2.5, seed: midi }));
    cache.set(key, b);
  }
  return b;
}

function play(ctx: AudioContext, buffer: AudioBuffer, when: number, volume: number) {
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buffer;
  gain.gain.value = volume;
  src.connect(gain).connect(ctx.destination);
  src.start(when);
  return src;
}

/** Sonido de referencia sintético de una nota (no es una grabación). */
export function schedulePluck(ctx: AudioContext, midi: number, when: number, volume = 0.7, a4 = 440) {
  return play(ctx, pluckBuffer(ctx, midi, a4), when, volume);
}

export function scheduleMutedStrum(ctx: AudioContext, when: number, volume = 0.7) {
  return play(ctx, bufferFrom(ctx, mutedStrum(ctx.sampleRate)), when, volume);
}

/** Rasgueo: las cuerdas suenan escalonadas unos milisegundos, como con la púa. */
export function scheduleStrum(ctx: AudioContext, midis: number[], when: number, direction: 'down' | 'up', volume = 0.6, a4 = 440) {
  const order = direction === 'down' ? midis : [...midis].reverse();
  order.forEach((m, i) => schedulePluck(ctx, m, when + i * 0.018, volume / Math.sqrt(midis.length) * 1.4, a4));
}

export async function playReferenceNote(midi: number, volume = 0.7, a4 = 440) {
  const ctx = await getAudioContext();
  schedulePluck(ctx, midi, ctx.currentTime + 0.02, volume, a4);
}

export async function playChord(midis: number[], volume = 0.7, a4 = 440) {
  const ctx = await getAudioContext();
  scheduleStrum(ctx, midis, ctx.currentTime + 0.02, 'down', volume, a4);
}

/**
 * Voz de melodía: un tono suave (triangular filtrado), distinto de la guitarra,
 * para que la melodía de una canción se distinga del acompañamiento.
 */
export function scheduleVoice(ctx: AudioContext, midi: number, when: number, seconds: number, volume = 0.5, a4 = 440) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = midiToFrequency(midi, a4);
  filter.type = 'lowpass';
  filter.frequency.value = 2200;
  const peak = Math.max(0.0001, volume * 0.35);
  const end = when + Math.max(0.12, seconds * 0.92);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.03);
  gain.gain.setValueAtTime(peak, Math.max(when + 0.03, end - 0.08));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(when);
  osc.stop(end + 0.02);
}
