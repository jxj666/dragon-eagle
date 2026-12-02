export const SOUND_SAMPLE_RATE = 24_000;

type Layer = {
  duration: number;
  volume: number;
  delay: number;
  attack?: number;
  decay?: number;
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
  rifleShot: [noise(850, 8300, 0.036, 0.83), tone(235, 101, 0.065, 0.44), noise(290, 2500, 0.12, 0.32, 0.018),
    noise(1050, 7300, 0.03, 0.13, 0.031)],
  machineGunShot: [noise(510, 5400, 0.054, 0.79), tone(169, 80, 0.066, 0.36), noise(450, 4900, 0.058, 0.67, 0.056),
    noise(450, 4900, 0.071, 0.57, 0.111), tone(150, 65, 0.11, 0.28, 0.111), noise(120, 1800, 0.17, 0.25, 0.124)],
  autocannonShot: [noise(420, 6600, 0.091, 0.76), tone(126, 55, 0.12, 0.60), noise(310, 4300, 0.088, 0.47, 0.080),
    tone(102, 45, 0.15, 0.44, 0.080), noise(100, 980, 0.17, 0.31, 0.136)],
  cannonShot: [noise(80, 4500, 0.22, 0.75), tone(94, 38, 0.27, 0.68), noise(70, 1450, 0.28, 0.42, 0.041),
    tone(54, 34, 0.19, 0.16, 0.14)],
  artilleryShot: [tone(80, 27, 0.57, 0.66), noise(45, 4400, 0.31, 0.83), noise(76, 2450, 0.37, 0.34, 0.092),
    noise(46, 620, 0.52, 0.31, 0.13)],
  rocketShot: [noise(270, 5200, 0.12, 0.64), { ...noise(190, 1550, 0.48, 0.55, 0.03), attack: 0.055, decay: 0.7 },
    { ...tone(105, 275, 0.34, 0.27, 0.04), attack: 0.045 }],
  airMissileFlight: [{ ...noise(350, 4200, 0.72, 0.70), attack: 0.065, decay: 0.24 },
    { ...tone(740, 290, 0.66, 0.18, 0.025), attack: 0.08, decay: 0.55 },
    { ...noise(135, 1300, 0.61, 0.36, 0.03), attack: 0.08, decay: 0.4 }],
  rifleImpact: [noise(1120, 6200, 0.083, 0.65), tone(740, 440, 0.075, 0.19)],
  machineGunImpact: [noise(570, 4900, 0.087, 0.56), tone(469, 285, 0.077, 0.21), noise(680, 4690, 0.086, 0.32, 0.047)],
  autocannonImpact: [noise(240, 4220, 0.15, 0.57), tone(244, 101, 0.16, 0.44), noise(500, 6800, 0.13, 0.23, 0.051)],
  cannonImpact: [noise(150, 4200, 0.24, 0.62), tone(116, 43, 0.32, 0.59), noise(130, 920, 0.32, 0.27, 0.091)],
  artilleryImpact: [noise(90, 3400, 0.25, 0.69), tone(94, 32, 0.41, 0.62), noise(83, 930, 0.44, 0.36, 0.11),
    noise(220, 3100, 0.12, 0.19, 0.14)],
  rocketImpact: [noise(170, 5600, 0.22, 0.70), tone(153, 53, 0.33, 0.50), noise(110, 1700, 0.36, 0.41, 0.072),
    noise(400, 5800, 0.16, 0.18, 0.089)],
  missileFlight: [noise(65, 3100, 0.25, 0.69), tone(114, 56, 0.27, 0.45),
    { ...noise(90, 2100, 2.1, 0.62, 0.03), attack: 0.08, decay: 0.42 },
    { ...tone(95, 156, 1.23, 0.12, 0.12), attack: 0.25, decay: 0.8 },
    { ...noise(800, 4700, 0.70, 0.21, 1.36), attack: 0.28, decay: 0.52 }],
  missileImpact: [noise(80, 6250, 0.30, 0.89), tone(84, 30, 0.56, 0.71), noise(65, 1160, 0.55, 0.55, 0.082),
    noise(330, 3600, 0.28, 0.29, 0.17), tone(47, 28, 0.49, 0.18, 0.19)],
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
    const attack = (layer.attack ?? ('pitch' in layer ? 0.006 : 0.002)) * SOUND_SAMPLE_RATE;
    const decay = layer.decay ?? 2;
    const wave = createWave(layer, index);
    for (let i = 0; i < count; i++) {
      const progress = i / (count - 1);
      const envelope = Math.min(1, i / attack) * (1 - progress) ** decay * layer.volume;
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
