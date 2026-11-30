import type { pieceFamily } from '../models/PieceDesign';
import { SOUND_SAMPLE_RATE, synthesizeSound } from './SoundEffects';
import type { SoundEffect } from './SoundEffects';

export type CombatFamily = ReturnType<typeof pieceFamily>;

const volume = 0.48;
const soundPreference = 'dragon-eagle-audio-muted';
const minInterval = { ui: 0.038, signal: 0, shot: 0.082, impact: 0.09 };

const shotEffects: Record<CombatFamily, SoundEffect> = {
  infantry: 'infantryShot', ifv: 'vehicleShot', tank: 'tankShot', artillery: 'artilleryShot', helicopter: 'vehicleShot', airDefense: 'vehicleShot',
};
const impactEffects: Record<CombatFamily, SoundEffect> = {
  infantry: 'infantryImpact', ifv: 'vehicleImpact', tank: 'heavyImpact', artillery: 'heavyImpact', helicopter: 'vehicleImpact', airDefense: 'heavyImpact',
};

type Channel = keyof typeof minInterval;

function readPreference(): boolean {
  try {
    return localStorage.getItem(soundPreference) === '1';
  } catch {
    return false;
  }
}

export class GameAudio {
  private mutedState = readPreference();
  private context?: AudioContext;
  private mixer?: DynamicsCompressorNode;
  private master?: GainNode;
  private resuming = false;
  private pending: { effect: SoundEffect; channel: Channel } | undefined;
  private readonly buffers = new Map<SoundEffect, AudioBuffer>();
  private readonly last = { ui: -Infinity, signal: -Infinity, shot: -Infinity, impact: -Infinity };
  private combatVoices = 0;

  get muted(): boolean {
    return this.mutedState;
  }

  setMuted(muted: boolean): void {
    this.mutedState = muted;
    if (muted) this.pending = undefined;
    try {
      localStorage.setItem(soundPreference, muted ? '1' : '0');
    } catch {
      // The setting still applies to the current session.
    }
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : volume, this.context.currentTime, 0.012);
    }
    if (!muted) this.unlock();
  }

  /** Call from a pointer or keyboard gesture so mobile browsers can start the audio context. */
  unlock(): void {
    if (this.mutedState) return;
    try {
      if (!this.context) {
        const AudioContextClass = window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;
        const context = new AudioContextClass();
        const mixer = context.createDynamicsCompressor();
        const master = context.createGain();
        mixer.threshold.value = -15;
        mixer.ratio.value = 6;
        master.gain.value = volume;
        mixer.connect(master);
        master.connect(context.destination);
        this.context = context;
        this.mixer = mixer;
        this.master = master;
      }
      const context = this.context;
      if (context.state === 'running' || context.state === 'closed' || this.resuming) return;
      this.resuming = true;
      void context.resume().then(() => {
        const pending = this.pending;
        this.pending = undefined;
        this.resuming = false;
        if (pending) this.play(pending.effect, pending.channel);
      }, () => {
        this.pending = undefined;
        this.resuming = false;
      });
    } catch {
      this.resuming = false;
    }
  }

  shot(family: CombatFamily): void {
    this.play(shotEffects[family], 'shot');
  }

  impact(family: CombatFamily): void {
    this.play(impactEffects[family], 'impact');
  }

  play(effect: SoundEffect, channel: Channel = 'signal'): void {
    const context = this.context;
    if (this.mutedState || !context || !this.mixer) return;
    const combat = channel === 'shot' || channel === 'impact';
    if (context.state !== 'running') {
      if (this.resuming && !combat) this.pending = { effect, channel };
      return;
    }
    const now = context.currentTime;
    if (now - this.last[channel] < minInterval[channel] || (combat && this.combatVoices >= 7)) return;

    let buffer = this.buffers.get(effect);
    if (!buffer) {
      const samples = synthesizeSound(effect);
      buffer = context.createBuffer(1, samples.length, SOUND_SAMPLE_RATE);
      buffer.copyToChannel(samples, 0);
      this.buffers.set(effect, buffer);
    }

    const voice = context.createBufferSource();
    voice.buffer = buffer;
    if (combat) {
      voice.playbackRate.value = 0.94 + Math.random() * 0.12;
      this.combatVoices++;
    }
    voice.connect(this.mixer);
    voice.onended = () => {
      voice.disconnect();
      if (combat) this.combatVoices--;
    };
    this.last[channel] = now;
    voice.start();
  }
}
