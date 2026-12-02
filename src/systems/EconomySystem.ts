// ============ 经济系统（点数） ============

import { BASE_PROGRESSION, ELIXIR, getBaseUpgradeCost, regenerateElixir } from '../config';
import { EventBus } from '../core/EventBus';

export interface ElixirState {
  points: number;
  baseLevel: number;
  unlimited: boolean;
}

export class EconomySystem {
  elixir: number = ELIXIR.start;
  baseLevel = BASE_PROGRESSION.startLevel;
  private unlimited = false;

  constructor(private readonly events: EventBus) {}

  reset(startLevel = BASE_PROGRESSION.startLevel): void {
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
    this.elixir = regenerateElixir(this.elixir, dt, bonus);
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

  refund(points: number): void {
    this.elixir += points;
    this.emitChange();
  }

  upgradeBase(): boolean {
    const upgradeCost = getBaseUpgradeCost(this.baseLevel);
    if (upgradeCost === undefined || !this.canSpend(upgradeCost)) return false;
    this.baseLevel++;
    return this.spend(upgradeCost);
  }

  private emitChange(): void {
    this.events.emit<ElixirState>('elixir-changed', {
      points: this.elixir, baseLevel: this.baseLevel, unlimited: this.unlimited,
    });
  }
}
