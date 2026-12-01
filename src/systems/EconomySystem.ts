// ============ 经济系统（点数） ============

import { ARENA_MAPS, BASE_PROGRESSION, ELIXIR, getBaseUpgradeCost, regenerateElixir } from '../config';
import { EventBus } from '../core/EventBus';

export interface ElixirState {
  points: number;
  cap: number;
  baseLevel: number;
  unlimited: boolean;
}

export class EconomySystem {
  elixir: number = ELIXIR.start;
  baseLevel = BASE_PROGRESSION.startLevel;
  private cap: number = ARENA_MAPS.small.elixirCap;
  private unlimited = false;

  constructor(private readonly events: EventBus) {}

  reset(cap = this.cap, startLevel = BASE_PROGRESSION.startLevel): void {
    this.cap = cap;
    this.elixir = ELIXIR.start;
    this.baseLevel = startLevel;
    this.unlimited = false;
    this.emitChange();
  }

  toggleUnlimited(): void {
    this.unlimited = !this.unlimited;
    this.emitChange();
  }

  update(dt: number, bonus: number): void {
    if (this.unlimited) return;
    const before = Math.floor(this.elixir);
    this.elixir = regenerateElixir(this.elixir, dt, bonus, this.cap);
    if (Math.floor(this.elixir) !== before) {
      this.emitChange();
    }
  }

  canSpend(cost: number): boolean {
    return this.unlimited || this.elixir >= cost;
  }

  spend(cost: number): boolean {
    if (!this.canSpend(cost)) return false;
    if (!this.unlimited) this.elixir -= cost;
    this.emitChange();
    return true;
  }

  upgradeBase(): boolean {
    const upgradeCost = getBaseUpgradeCost(this.baseLevel);
    if (upgradeCost === undefined || !this.canSpend(upgradeCost)) return false;
    this.baseLevel++;
    return this.spend(upgradeCost);
  }

  private emitChange(): void {
    this.events.emit<ElixirState>('elixir-changed', {
      points: this.elixir, cap: this.cap, baseLevel: this.baseLevel, unlimited: this.unlimited,
    });
  }
}
