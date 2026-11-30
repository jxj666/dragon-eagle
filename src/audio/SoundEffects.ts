export const SOUND_SAMPLE_RATE = 24_000;

type Layer = {
  duration: number;
  volume: number;
  delay: number;
} & (
  | { pitch: [start: number, end: number] }
  | { band: [low: number, high: number] }
);

const tone = (start: number, end: number, duration: number, volume: number, delay = 0): Layer =>
  ({ pitch: [start, end], duration, volume, delay });
const noise = (low: number, high: number, duration: number, volume: number, delay = 0): Layer =>
  ({ band: [low, high], duration, volume, delay });

// All cues are synthesized in game. Layered envelopes keep the battlefield cues distinct at low volume.
const effects = {
  ui: [tone(630, 470, 0.055, 0.21), noise(900, 3500, 0.025, 0.10)],
  deploy: [tone(330, 250, 0.13, 0.32), tone(495, 510, 0.18, 0.21, 0.07), noise(230, 1700, 0.075, 0.22)],
  start: [tone(294, 294, 0.19, 0.27), tone(392, 392, 0.22, 0.25, 0.08), tone(587, 588, 0.31, 0.20, 0.18)],
  infantryShot: [noise(520, 7200, 0.085, 0.85), tone(190, 105, 0.060, 0.24)],
  vehicleShot: [noise(160, 5000, 0.15, 0.72), tone(146, 49, 0.18, 0.53), noise(210, 2200, 0.095, 0.18, 0.043)],
  tankShot: [noise(80, 4000, 0.24, 0.71), tone(98, 38, 0.28, 0.62), noise(100, 1700, 0.13, 0.26, 0.062)],
  artilleryShot: [tone(88, 29, 0.43, 0.62), noise(52, 3300, 0.39, 0.77), noise(80, 800, 0.24, 0.28, 0.11)],
  infantryImpact: [noise(760, 4700, 0.09, 0.45), tone(660, 410, 0.068, 0.14)],
  vehicleImpact: [noise(290, 2900, 0.13, 0.48), tone(190, 92, 0.12, 0.32)],
  heavyImpact: [noise(190, 2700, 0.22, 0.55), tone(120, 39, 0.25, 0.56), noise(300, 4400, 0.1, 0.24, 0.047)],
  neutral: [tone(392, 380, 0.17, 0.23), tone(294, 284, 0.23, 0.20, 0.10)],
  capture: [tone(392, 400, 0.20, 0.24), tone(494, 494, 0.24, 0.24, 0.07), tone(659, 668, 0.34, 0.20, 0.14)],
  loseSite: [tone(360, 325, 0.20, 0.23), tone(249, 220, 0.30, 0.25, 0.09)],
  victory: [tone(330, 330, 0.22, 0.23), tone(392, 392, 0.24, 0.23, 0.12), tone(523, 523, 0.51, 0.26, 0.25),
    tone(659, 659, 0.42, 0.19, 0.29), tone(784, 784, 0.36, 0.16, 0.34)],
  defeat: [tone(392, 385, 0.24, 0.26), tone(294, 292, 0.27, 0.24, 0.13), tone(233, 220, 0.51, 0.27, 0.26),
    tone(165, 155, 0.46, 0.19, 0.30)],
} satisfies Record<string, Layer[]>;

export type SoundEffect = keyof typeof effects;

export function synthesizeSound(effect: SoundEffect): Float32Array<ArrayBuffer> {
  const layers = effects[effect];
  const length = Math.max(...layers.map(({ delay, duration }) =>
    Math.round(delay * SOUND_SAMPLE_RATE) + Math.ceil(duration * SOUND_SAMPLE_RATE)));
  const samples = new Float32Array(length);
  layers.forEach((layer, index) => {
    const offset = Math.round(layer.delay * SOUND_SAMPLE_RATE);
    const count = Math.ceil(layer.duration * SOUND_SAMPLE_RATE);
    const attack = ('pitch' in layer ? 0.006 : 0.002) * SOUND_SAMPLE_RATE;
    const wave = createWave(layer, index);
    for (let i = 0; i < count; i++) {
      const progress = i / (count - 1);
      const envelope = Math.min(1, i / attack) * (1 - progress) ** 2 * layer.volume;
      samples[offset + i] += wave() * envelope;
    }
  });

  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0.94) {
    for (let i = 0; i < samples.length; i++) samples[i] *= 0.94 / peak;
  }
  return samples;
}

function createWave(layer: Layer, index: number): () => number {
  const step = 2 * Math.PI / SOUND_SAMPLE_RATE;
  if ('pitch' in layer) {
    const [start, end] = layer.pitch;
    const ratio = (end / start) ** (1 / (layer.duration * SOUND_SAMPLE_RATE));
    let delta = start * step;
    let phase = 0;
    return () => {
      phase += delta;
      delta *= ratio;
      return 0.82 * Math.sin(phase) + 0.14 * Math.sin(phase * 2) + 0.04 * Math.sin(phase * 3);
    };
  }

  const highCut = 1 - Math.exp(-layer.band[1] * step);
  const lowCut = 1 - Math.exp(-layer.band[0] * step);
  let seed = 0x67d137 ^ Math.imul(index + 1, 0x2a637f);
  let upper = 0;
  let lower = 0;
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const white = (seed >>> 0) / 0x80000000 - 1;
    upper += (white - upper) * highCut;
    lower += (white - lower) * lowCut;
    return upper - lower;
  };
}
