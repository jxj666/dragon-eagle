import type { Team } from '../config';
import type { WeaponKind } from '../models/PieceDesign';
import { synthesizeMarch } from './BackgroundMarch';
import { SOUND_SAMPLE_RATE, synthesizeSound } from './SoundEffects';
import type { SoundEffect } from './SoundEffects';

const volume = 0.48;
const musicVolume = 0.21;
const soundPreference = 'dragon-eagle-audio-muted';
const minInterval = { ui: 0.038, signal: 0, shot: 0.082, impact: 0.09 };

const shotEffects: Record<WeaponKind, SoundEffect> = {
  rifle: 'rifleShot', machineGun: 'machineGunShot', autocannon: 'autocannonShot', cannon: 'cannonShot',
  artillery: 'artilleryShot', rocket: 'rocketShot', airMissile: 'airMissileFlight',
};
const impactEffects: Record<WeaponKind, SoundEffect> = {
  rifle: 'rifleImpact', machineGun: 'machineGunImpact', autocannon: 'autocannonImpact', cannon: 'cannonImpact',
  artillery: 'artilleryImpact', rocket: 'rocketImpact', airMissile: 'rocketImpact',
};

type Channel = keyof typeof minInterval;

interface MusicVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  startedAt: number;
}

interface MissileFlightAudio {
  key: object;
  duration: number;
  remaining: number;
  aircraft: boolean;
}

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
  private readonly missileVoices = new Map<object, AudioBufferSourceNode>();
  private readonly worldVoices = new Map<AudioBufferSourceNode, () => boolean>();
  private readonly musicBuffers = new Map<Team, AudioBuffer>();
  private musicTeam?: Team;
  private musicVoice?: MusicVoice;
  private musicOffset = 0;
  private musicPaused = false;

  get muted(): boolean {
    return this.mutedState;
  }

  setMuted(muted: boolean): void {
    this.mutedState = muted;
    if (muted) {
      this.pending = undefined;
      this.releaseMusic(true);
      this.stopWorldSounds();
    }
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

  /** 广告期间临时静音，不改动用户静音偏好。 */
  setSuspended(suspended: boolean): void {
    if (!this.context || !this.master) return;
    this.master.gain.setTargetAtTime(suspended || this.mutedState ? 0 : volume, this.context.currentTime, 0.012);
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
      if (context.state === 'running') {
        this.syncMusic();
        return;
      }
      if (context.state === 'closed' || this.resuming) return;
      this.resuming = true;
      void context.resume().then(() => {
        const pending = this.pending;
        this.pending = undefined;
        this.resuming = false;
        if (pending) this.play(pending.effect, pending.channel);
        this.syncMusic();
      }, () => {
        this.pending = undefined;
        this.resuming = false;
      });
    } catch {
      this.resuming = false;
    }
  }

  shot(kind: WeaponKind, audible: () => boolean): void {
    this.play(shotEffects[kind], 'shot', audible);
  }

  impact(kind: WeaponKind, audible: () => boolean): void {
    this.play(impactEffects[kind], 'impact', audible);
  }

  updateWorldSounds(flights: Iterable<MissileFlightAudio>): void {
    const context = this.context;
    if (!context || context.state !== 'running' || !this.mixer || this.mutedState || this.musicPaused) return;
    for (const [voice, audible] of this.worldVoices) {
      if (audible()) continue;
      voice.stop();
      this.worldVoices.delete(voice);
    }
    const visible = Array.from(flights);
    for (const [key, voice] of this.missileVoices) {
      if (visible.some((flight) => flight.key === key)) continue;
      voice.stop();
      this.missileVoices.delete(key);
    }
    for (const { key, duration, remaining, aircraft } of visible) {
      if (this.missileVoices.size >= 4) break;
      if (remaining < 0.045 || this.missileVoices.has(key)) continue;
      const voice = context.createBufferSource();
      const buffer = this.soundBuffer(context, aircraft ? 'airMissileFlight' : 'missileFlight');
      voice.buffer = buffer;
      voice.playbackRate.value = buffer.duration / duration;
      voice.connect(this.mixer);
      this.missileVoices.set(key, voice);
      voice.onended = () => voice.disconnect();
      voice.start(0, buffer.duration * (1 - remaining / duration));
    }
  }

  startMusic(team: Team): void {
    this.stopMusic();
    this.musicTeam = team;
    this.unlock();
  }

  setMusicPaused(paused: boolean): void {
    this.musicPaused = paused;
    if (paused) {
      this.releaseMusic(true);
      this.stopWorldSounds();
    } else {
      this.syncMusic();
    }
  }

  stopMusic(): void {
    this.releaseMusic(false);
    this.stopWorldSounds();
    this.musicTeam = undefined;
    this.musicOffset = 0;
    this.musicPaused = false;
  }

  play(effect: SoundEffect, channel: Channel = 'signal', audible?: () => boolean): void {
    const context = this.context;
    if (this.mutedState || !context || !this.mixer || (audible && !audible())) return;
    const combat = channel === 'shot' || channel === 'impact';
    if (context.state !== 'running') {
      if (this.resuming && !combat && !audible) this.pending = { effect, channel };
      return;
    }
    const now = context.currentTime;
    if (now - this.last[channel] < minInterval[channel] || (combat && this.combatVoices >= 7)) return;

    const voice = context.createBufferSource();
    voice.buffer = this.soundBuffer(context, effect);
    if (combat) {
      voice.playbackRate.value = 0.94 + Math.random() * 0.12;
      this.combatVoices++;
    }
    voice.connect(this.mixer);
    if (audible) this.worldVoices.set(voice, audible);
    voice.onended = () => {
      voice.disconnect();
      this.worldVoices.delete(voice);
      if (combat) this.combatVoices--;
    };
    this.last[channel] = now;
    voice.start();
  }

  private soundBuffer(context: AudioContext, effect: SoundEffect): AudioBuffer {
    let buffer = this.buffers.get(effect);
    if (!buffer) {
      const samples = synthesizeSound(effect);
      buffer = context.createBuffer(1, samples.length, SOUND_SAMPLE_RATE);
      buffer.copyToChannel(samples, 0);
      this.buffers.set(effect, buffer);
    }
    return buffer;
  }

  private stopWorldSounds(): void {
    for (const voice of this.missileVoices.values()) voice.stop();
    this.missileVoices.clear();
    for (const voice of this.worldVoices.keys()) voice.stop();
    this.worldVoices.clear();
  }

  private syncMusic(): void {
    const context = this.context;
    const team = this.musicTeam;
    if (!context || context.state !== 'running' || !this.mixer || !team) return;
    if (this.musicPaused || this.mutedState || this.musicVoice) return;

    let buffer = this.musicBuffers.get(team);
    if (!buffer) {
      const samples = synthesizeMarch(team);
      buffer = context.createBuffer(1, samples.length, SOUND_SAMPLE_RATE);
      buffer.copyToChannel(samples, 0);
      this.musicBuffers.set(team, buffer);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    const startedAt = context.currentTime;
    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(musicVolume, startedAt, 0.032);
    source.connect(gain);
    gain.connect(this.mixer);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    this.musicVoice = { source, gain, startedAt };
    source.start(startedAt, this.musicOffset);
  }

  private releaseMusic(remember: boolean): void {
    const current = this.musicVoice;
    this.musicVoice = undefined;
    if (!current || !this.context) return;
    const now = this.context.currentTime;
    if (remember && current.source.buffer) {
      this.musicOffset = (this.musicOffset + now - current.startedAt) % current.source.buffer.duration;
    }
    current.gain.gain.cancelScheduledValues(now);
    current.gain.gain.setTargetAtTime(0, now, 0.011);
    current.source.stop(now + 0.05);
  }
}
