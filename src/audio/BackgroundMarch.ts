import type { Team } from '../config';
import { SOUND_SAMPLE_RATE } from './SoundEffects';

type Note = readonly [pitch: number | null, beats: number];
type Chord = readonly [root: number, third: 3 | 4];

interface March {
  bpm: number;
  stately?: boolean;
  bars: readonly (readonly Note[])[];
  chords: readonly Chord[];
}

/** Two original eight-bar cues for each side, in performance order. */
const marches: Record<Team, readonly March[]> = {
  ally: [
    {
      bpm: 106,
      bars: [
        [[62, 0.75], [67, 0.25], [69, 1], [65, 0.5], [67, 0.5], [62, 1]],
        [[65, 0.5], [69, 0.5], [72, 1], [69, 0.75], [67, 0.25], [65, 1]],
        [[67, 1], [70, 0.5], [74, 0.5], [72, 1], [67, 1]],
        [[69, 1.5], [65, 0.5], [64, 0.5], [67, 0.5], [69, 1]],
        [[74, 1], [69, 0.5], [72, 0.5], [77, 1.5], [74, 0.5]],
        [[72, 0.75], [70, 0.25], [69, 1], [65, 0.5], [67, 0.5], [69, 1]],
        [[67, 0.5], [70, 0.5], [69, 1], [67, 0.5], [65, 0.5], [64, 1]],
        [[65, 0.75], [64, 0.25], [62, 2.75], [null, 0.25]],
      ],
      chords: [[50, 3], [46, 4], [43, 3], [45, 4], [50, 3], [46, 4], [45, 4], [50, 3]],
    },
    {
      bpm: 120,
      bars: [
        [[67, 0.5], [74, 0.75], [71, 0.25], [69, 0.5], [71, 0.5], [67, 1.5]],
        [[69, 0.5], [71, 0.5], [74, 1], [76, 0.75], [74, 0.25], [69, 1]],
        [[71, 0.75], [74, 0.25], [79, 1], [76, 0.5], [74, 0.5], [71, 1]],
        [[72, 1], [76, 0.5], [79, 0.5], [76, 1.5], [74, 0.5]],
        [[79, 0.5], [81, 0.5], [83, 1], [74, 0.75], [76, 0.25], [79, 1]],
        [[76, 1], [71, 0.5], [74, 0.5], [72, 1], [67, 1]],
        [[69, 0.75], [71, 0.25], [74, 1], [76, 0.5], [74, 0.5], [69, 1]],
        [[71, 0.5], [69, 0.5], [67, 2.75], [null, 0.25]],
      ],
      chords: [[43, 4], [50, 4], [52, 3], [48, 4], [43, 4], [48, 4], [50, 4], [43, 4]],
    },
  ],
  enemy: [
    {
      bpm: 94,
      stately: true,
      bars: [
        [[69, 1.5], [72, 0.5], [74, 1], [72, 1]],
        [[70, 1], [74, 0.5], [77, 0.5], [74, 2]],
        [[76, 1.5], [72, 0.5], [67, 1], [72, 1]],
        [[74, 1], [72, 1], [69, 2]],
        [[77, 2], [76, 0.5], [77, 0.5], [81, 1]],
        [[79, 1], [77, 0.5], [74, 0.5], [70, 2]],
        [[72, 1.5], [67, 0.5], [70, 1], [76, 1]],
        [[74, 0.75], [72, 0.25], [77, 2.75], [null, 0.25]],
      ],
      chords: [[41, 4], [46, 4], [48, 4], [41, 4], [41, 4], [46, 4], [48, 4], [41, 4]],
    },
    {
      bpm: 132,
      bars: [
        [[70, 0.5], [72, 0.5], [77, 0.75], [74, 0.25], [72, 0.5], [74, 0.5], [70, 0.5], [null, 0.5]],
        [[81, 0.75], [77, 0.25], [79, 0.5], [77, 0.5], [72, 0.75], [65, 0.25], [72, 1]],
        [[70, 0.5], [74, 0.5], [79, 0.75], [77, 0.25], [74, 0.5], [72, 0.5], [74, 1]],
        [[75, 0.75], [70, 0.25], [67, 0.5], [70, 0.5], [75, 1], [72, 1]],
        [[77, 0.5], [81, 0.5], [82, 0.75], [79, 0.25], [77, 1], [74, 1]],
        [[75, 0.75], [77, 0.25], [79, 0.5], [82, 0.5], [79, 1], [75, 1]],
        [[77, 0.5], [74, 0.5], [72, 0.75], [74, 0.25], [77, 0.5], [76, 0.5], [77, 1]],
        [[74, 0.5], [72, 0.5], [70, 2.75], [null, 0.25]],
      ],
      chords: [[46, 4], [41, 4], [43, 3], [51, 4], [46, 4], [51, 4], [41, 4], [46, 4]],
    },
  ],
};

const waveSize = 2048;
const sine = Float32Array.from({ length: waveSize }, (_, i) => Math.sin(i * 2 * Math.PI / waveSize));
const horns = sine.map((sample, i) => 0.76 * sample + 0.16 * sine[(i * 2) % waveSize] + 0.08 * sine[(i * 3) % waveSize]);
const brass = sine.map((sample, i) => 0.46 * sample + 0.32 * sine[(i * 2) % waveSize]
  + 0.15 * sine[(i * 3) % waveSize] + 0.07 * sine[(i * 4) % waveSize]);

export function synthesizeMarch(team: Team): Float32Array<ArrayBuffer> {
  const cues = marches[team].map(renderMarch);
  const samples = new Float32Array(cues.reduce((length, cue) => length + cue.length, 0));
  let offset = 0;
  for (const cue of cues) {
    samples.set(cue, offset);
    offset += cue.length;
  }
  return samples;
}

function renderMarch(march: March): Float32Array<ArrayBuffer> {
  const beat = 60 / march.bpm;
  const samples = new Float32Array(Math.round(march.bars.length * 4 * beat * SOUND_SAMPLE_RATE));
  march.bars.forEach((notes, bar) => {
    const start = bar * 4 * beat;
    const [root, third] = march.chords[bar];
    const melody = march.stately ? horns : brass;
    let at = start;
    for (const [pitch, beats] of notes) {
      if (pitch !== null) {
        const held = beats * beat * (march.stately ? 0.99 : 0.91);
        mixNote(samples, at, held, pitch, 0.31, melody);
        mixNote(samples, at + 0.029, held * 0.94, pitch - 12, 0.065, horns);
      }
      at += beats * beat;
    }

    for (let step = 0; step < 4; step++) {
      const pulse = start + step * beat;
      if (step % 2 === 0) {
        mixNote(samples, pulse, beat * (march.stately ? 0.94 : 0.56), root - (step === 0 ? 0 : 5), 0.22, horns);
        mixDrum(samples, pulse, false, 0.18);
      } else {
        mixDrum(samples, pulse, true, march.stately ? 0.09 : 0.16);
      }
      const chordAt = march.stately ? pulse : pulse + beat * 0.49;
      for (const interval of [0, third, 7]) {
        mixNote(samples, chordAt, beat * (march.stately ? 0.87 : 0.28), root + 12 + interval, 0.058, horns);
      }
    }
    if (!march.stately) mixDrum(samples, start + beat * 3.75, true, 0.042);
  });

  const smoothing = Math.round(SOUND_SAMPLE_RATE * 0.035);
  const echo = Math.round(SOUND_SAMPLE_RATE * 0.046);
  for (let i = samples.length - 1; i >= echo; i--) samples[i] += samples[i - echo] * 0.11;
  for (let i = 0; i < samples.length; i++) {
    const fade = Math.min(1, i / smoothing, (samples.length - i - 1) / smoothing);
    samples[i] = Math.tanh(samples[i] * 1.12) * fade;
  }
  return samples;
}

function mixNote(samples: Float32Array, at: number, duration: number, pitch: number, volume: number, wave: Float32Array): void {
  const start = Math.round(at * SOUND_SAMPLE_RATE);
  const count = Math.min(Math.ceil(duration * SOUND_SAMPLE_RATE), samples.length - start);
  const phaseStep = (440 * 2 ** ((pitch - 69) / 12)) * waveSize / SOUND_SAMPLE_RATE;
  const attack = Math.min(0.032, duration * 0.19) * SOUND_SAMPLE_RATE;
  const release = Math.min(0.071, duration * 0.30) * SOUND_SAMPLE_RATE;
  for (let i = 0; i < count; i++) {
    const phase = (i * phaseStep) & (waveSize - 1);
    const envelope = Math.min(1, i / attack, (count - i - 1) / release);
    samples[start + i] += wave[phase] * envelope * volume;
  }
}

function mixDrum(samples: Float32Array, at: number, snare: boolean, volume: number): void {
  const start = Math.round(at * SOUND_SAMPLE_RATE);
  const count = Math.min(Math.ceil(SOUND_SAMPLE_RATE * 0.14), samples.length - start);
  let seed = 0x3b8e59a1 ^ start;
  let phase = 0;
  let previousNoise = 0;
  for (let i = 0; i < count; i++) {
    const progress = i / count;
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const noise = (seed >>> 0) / 0x80000000 - 1;
    const filtered = noise - previousNoise * 0.58;
    previousNoise = noise;
    phase += (105 - 62 * progress) * waveSize / SOUND_SAMPLE_RATE;
    const hit = snare ? filtered * 0.74 : sine[phase & (waveSize - 1)] * 0.86 + noise * 0.07;
    const envelope = Math.min(1, i / 15) * (1 - progress) ** (snare ? 4 : 3);
    samples[start + i] += hit * envelope * volume;
  }
}
