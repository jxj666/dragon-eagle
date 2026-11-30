// ============ 经济系统（点数） ============

import { ARENA_MAPS, ELIXIR, regenerateElixir } from '../config';
import { EventBus } from '../core/EventBus';

export interface ElixirState {
  points: number;
  cap: number;
}

export class EconomySystem {
  elixir: number = ELIXIR.start;
  private cap: number = ARENA_MAPS.small.elixirCap;

  constructor(private readonly events: EventBus) {}

  reset(cap = this.cap): void {
    this.cap = cap;
    this.elixir = ELIXIR.start;
    this.emitChange();
  }

  update(dt: number, bonus: number): void {
    const before = Math.floor(this.elixir);
    this.elixir = regenerateElixir(this.elixir, dt, bonus, this.cap);
    if (Math.floor(this.elixir) !== before) {
      this.emitChange();
    }
  }

  canSpend(cost: number): boolean {
    return this.elixir >= cost;
  }

  spend(cost: number): boolean {
    if (!this.canSpend(cost)) return false;
    this.elixir -= cost;
    this.emitChange();
    return true;
  }

  private emitChange(): void {
    this.events.emit<ElixirState>('elixir-changed', { points: this.elixir, cap: this.cap });
  }
}
