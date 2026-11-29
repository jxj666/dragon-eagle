// ============ 经济系统（圣水） ============

import { ELIXIR } from '../config';
import { EventBus } from '../core/EventBus';

export class EconomySystem {
  elixir: number = ELIXIR.start;
  private events: EventBus;

  constructor(events: EventBus) {
    this.events = events;
  }

  reset(): void {
    this.elixir = ELIXIR.start;
    this.events.emit('elixir-changed', this.elixir);
  }

  update(dt: number): void {
    const before = Math.floor(this.elixir);
    this.elixir = Math.min(ELIXIR.cap, this.elixir + ELIXIR.regenPerSec * dt);
    if (Math.floor(this.elixir) !== before) {
      this.events.emit('elixir-changed', this.elixir);
    }
  }

  canSpend(cost: number): boolean {
    return this.elixir >= cost;
  }

  spend(cost: number): boolean {
    if (!this.canSpend(cost)) return false;
    this.elixir -= cost;
    this.events.emit('elixir-changed', this.elixir);
    return true;
  }
}
