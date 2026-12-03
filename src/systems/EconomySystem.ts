// ============ 经济系统（点数） ============

import { ARENA_MAPS, BASE_PROGRESSION, ELIXIR, getBaseUpgradeCost, regenerateElixir, type ArenaMap } from '../config';
import { EventBus } from '../core/EventBus';

export interface ElixirState {
  points: number;
  baseLevel: number;
  unlimited: boolean;
  upgradeCost: number | undefined;
}

export class EconomySystem {
  elixir: number = ELIXIR.start;
  baseLevel = BASE_PROGRESSION.startLevel;
  private unlimited = false;
  private arena: ArenaMap = ARENA_MAPS.small;

  constructor(private readonly events: EventBus) {}

  reset(arena: ArenaMap, startLevel = BASE_PROGRESSION.startLevel): void {
    this.arena = arena;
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
    const upgradeCost = getBaseUpgradeCost(this.arena, this.baseLevel);
    if (upgradeCost === undefined || !this.canSpend(upgradeCost)) return false;
    this.baseLevel++;
    return this.spend(upgradeCost);
  }

  private emitChange(): void {
    this.events.emit<ElixirState>('elixir-changed', {
      points: this.elixir, baseLevel: this.baseLevel, unlimited: this.unlimited,
      upgradeCost: getBaseUpgradeCost(this.arena, this.baseLevel),
    });
  }
}
