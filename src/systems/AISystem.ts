// ============ 敌方 AI 系统 ============
// 按可见战况选择防守、争夺或出牌目标。
// 行动点在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ArenaMap, BASE_PROGRESSION, DEFAULT_AI_DIFFICULTY, Team, getCardDefs, regenerateElixir } from '../config';
import type { AIDifficulty, UnitStats } from '../config';
import { isEffectCard, MISSILE_BLAST_DIAMETER, type CardDef, type EffectCardDef } from '../data/EffectCards';
import { clampToArena, groundDistanceSquared, overlaps, type GroundPoint } from '../core/Arena';
import { drawHand } from '../core/Deck';
import { EventBus } from '../core/EventBus';
import type { BattleMapState } from './BattleSystem';

const profiles = {
  easy: { interval: 3.3, jitter: 1.5, actionChance: 0.65, variety: 9, upgradeAfter: 3 },
  normal: { interval: 1.9, jitter: 1.0, actionChance: 0.88, variety: 4, upgradeAfter: 2 },
  hard: { interval: 1.2, jitter: 0.7, actionChance: 1, variety: 1, upgradeAfter: 2 },
} satisfies Record<AIDifficulty, Record<string, number>>;

type Site = BattleMapState['sites'][number];
type ObservedUnit = BattleMapState['units'][number];
type Focus = { site: Site; defending: boolean };

function nearSite(unit: ObservedUnit, site: Site, distance: number): boolean {
  return groundDistanceSquared(unit.pos, site.pos) <= distance ** 2;
}

function chooseFocus(state: BattleMapState, team: Team, arena: ArenaMap): Focus | undefined {
  const allies = state.units.filter((unit) => unit.team === team);
  const opponents = state.units.filter((unit) => unit.team !== team);
  const ownBase = state.sites.find((site) => site.isMainBase && site.team === team);
  if (ownBase && opponents.some((unit) => !unit.airDefense && nearSite(unit, ownBase, Math.min(13, arena.baseVision)))) {
    return { site: ownBase, defending: true };
  }

  const side = team === 'ally' ? -1 : 1;
  let best: Focus | undefined;
  let bestScore = -Infinity;
  for (const site of state.sites) {
    if (site.isMainBase) continue;
    const enemiesNear = opponents.filter((unit) => nearSite(unit, site, 6)).length;
    const alliesNear = allies.filter((unit) => nearSite(unit, site, 7)).length;
    const defending = site.team === team;
    const travel = arena.depth / 2 - site.pos.z * side;
    let score: number;
    if (defending) {
      if (enemiesNear === 0 && !site.occupyTeam) continue;
      score = 4 + (site.occupyTeam ? 5 : 0) + (enemiesNear - alliesNear) * 1.3;
    } else {
      score = (site.team === null ? 4 : 0) + (site.occupyTeam === team ? 2 : 0) - enemiesNear * 1.4;
      score += Math.min(3, alliesNear) * 0.85;
    }
    score -= travel * 0.05;
    if (score <= bestScore) continue;
    best = { site, defending };
    bestScore = score;
  }

  if (best) return best;
  const opposingBase = state.sites.find((site) => site.isMainBase && site.team !== team);
  return opposingBase && { site: opposingBase, defending: false };
}

function unitCardScore(card: UnitStats, threats: readonly ObservedUnit[]): number {
  const airThreats = threats.filter((unit) => unit.flying);
  const usableAirTargets = airThreats.filter((unit) => unit.altitude <= card.maxTargetAltitude);
  const groundThreats = threats.length - airThreats.length;
  if (card.airDefense) return usableAirTargets.length ? 10 + Math.min(3, usableAirTargets.length) : -5;
  const againstAir = usableAirTargets.length ? (groundThreats ? 3 : 7) : 0;
  const opposingAA = card.flightAltitude > 0 && threats.some((unit) =>
    unit.airDefense && unit.maxTargetAltitude >= card.flightAltitude);
  return againstAir + Math.min(card.speed ?? 2.2, 6) * 0.7 + Math.min(card.hp, 70) * 0.028 +
    Math.min(card.range, 15) * 0.095 + Math.min(card.damage * card.attackSpeed, 30) * 0.06 -
    (opposingAA ? 6 : 0) - card.cost * 0.3;
}

function unitPlacement(card: UnitStats, team: Team, arena: ArenaMap, sites: readonly Site[], focus?: Focus): GroundPoint | undefined {
  const side = team === 'ally' ? -1 : 1;
  const target = focus?.site.pos ?? { x: (Math.random() - 0.5) * arena.width * 0.75, z: side * arena.depth * 0.26 };
  const radius = card.scale * 0.68;
  if (card.flightAltitude > 0) return clampToArena(target, radius, arena);

  const site = focus?.site;
  const clearance = (site?.radius ?? 0) + radius;
  const spacing = site && site.occupyRadius > clearance ? (site.occupyRadius + clearance) / 2 : clearance + 0.2;
  for (const dz of [spacing, spacing + 2.0, spacing + 4.0]) {
    for (const dx of [0, spacing, -spacing, 2 * spacing, -2 * spacing]) {
      const destination = clampToArena({ x: target.x + dx, z: target.z + side * dz }, radius, arena);
      if (sites.every((site) => !overlaps(destination, radius, site))) return destination;
    }
  }
  return undefined;
}

function missilePlacement(
  card: EffectCardDef, team: Team, state: BattleMapState,
): { destination: GroundPoint; score: number } | undefined {
  const radius = MISSILE_BLAST_DIAMETER / 2;
  const grounded = state.units.filter((unit) => !unit.flying);
  const choices = [...state.sites.filter((site) => site.team !== team), ...grounded.filter((unit) => unit.team !== team)];
  const ownBase = state.sites.find((site) => site.isMainBase && site.team === team);
  let best: { destination: GroundPoint; score: number } | undefined;
  for (const { pos } of choices) {
    if (ownBase && groundDistanceSquared(ownBase.pos, pos) <= (radius + ownBase.radius) ** 2) continue;
    let score = 0;
    for (const site of state.sites) {
      if (groundDistanceSquared(site.pos, pos) > (radius + site.radius) ** 2) continue;
      if (site.team === team) score -= 12;
      else if (site.isMainBase) score += site.hp <= card.damage ? 50 : 3;
      else if (site.team) score += site.hp <= card.damage ? 9 : 0.5;
    }
    for (const unit of grounded) {
      if (groundDistanceSquared(unit.pos, pos) > radius ** 2) continue;
      score += unit.team === team ? -6 : unit.hp <= card.damage ? 4 : 1.5;
    }
    if (score > (best?.score ?? 0)) best = { destination: pos, score };
  }
  return best;
}

export class AISystem {
  private events: EventBus;
  private aiElixir = 4;
  private difficulty: AIDifficulty = DEFAULT_AI_DIFFICULTY;
  private timer = profiles[this.difficulty].interval;
  private baseLevel = BASE_PROGRESSION.startLevel;
  private hand: CardDef[] = [];
  private deploymentsSinceUpgrade = 0;

  constructor(events: EventBus) {
    this.events = events;
    this.events.on('ai-deploy-success', (card: CardDef) => {
      this.aiElixir = Math.max(0, this.aiElixir - card.cost);
      this.deploymentsSinceUpgrade++;
      const index = this.hand.indexOf(card);
      if (index >= 0) this.hand.splice(index, 1);
    });
  }

  reset(): void {
    this.aiElixir = 4;
    this.timer = profiles[this.difficulty].interval;
    this.baseLevel = BASE_PROGRESSION.startLevel;
    this.deploymentsSinceUpgrade = 0;
    this.refreshHand();
  }

  refreshHand(): void {
    this.hand = [];
  }

  setDifficulty(difficulty: AIDifficulty): void {
    this.difficulty = difficulty;
    this.timer = profiles[difficulty].interval;
  }

  update(dt: number, team: Team, bonus: number, arena: ArenaMap, getState: () => BattleMapState): void {
    this.aiElixir = regenerateElixir(this.aiElixir, dt, bonus, arena.elixirCap);
    this.timer -= dt;
    if (this.timer > 0) return;

    const profile = profiles[this.difficulty];
    this.timer = profile.interval + Math.random() * profile.jitter;
    if (Math.random() >= profile.actionChance) return;
    const deck = getCardDefs(team);
    if (!this.hand.length) this.hand = drawHand(deck, this.baseLevel);
    const state = getState();
    const focus = chooseFocus(state, team, arena);
    const { maxLevel, upgradeCost } = BASE_PROGRESSION;
    const saveForUpgrade = this.deploymentsSinceUpgrade >= profile.upgradeAfter || !this.hand.length;
    if (this.baseLevel < maxLevel && saveForUpgrade && (this.aiElixir >= upgradeCost || !focus?.defending)) {
      if (this.aiElixir < upgradeCost) return;
      this.aiElixir -= upgradeCost;
      this.baseLevel++;
      this.deploymentsSinceUpgrade = 0;
      this.hand = drawHand(deck, this.baseLevel);
      return;
    }
    this.deploy(team, arena, state, focus);
  }

  private deploy(team: Team, arena: ArenaMap, state: BattleMapState, focus?: Focus): void {
    const threats = focus ? state.units.filter((unit) =>
      unit.team !== team && nearSite(unit, focus.site, focus.site.isMainBase ? 13 : 8)) : [];
    const { variety } = profiles[this.difficulty];
    let best: { card: CardDef; destination: GroundPoint; score: number } | undefined;
    for (const card of this.hand) {
      if (card.cost > this.aiElixir) continue;
      const plan = isEffectCard(card) ? missilePlacement(card, team, state) : {
        destination: unitPlacement(card, team, arena, state.sites, focus),
        score: unitCardScore(card, threats),
      };
      if (!plan?.destination) continue;
      const score = plan.score + Math.random() * variety;
      if (!best || score > best.score) best = { card, destination: plan.destination, score };
    }
    if (best) this.events.emit('ai-deploy', { card: best.card, ...best.destination });
  }
}
