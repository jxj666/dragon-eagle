// ============ 敌方 AI 系统 ============
// 按可见战况选择防守、争夺或出牌目标。
// 行动点在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ArenaMap, BASE_PROGRESSION, BATTLE, DEFAULT_AI_DIFFICULTY, HAND_REROLL_COST, Team, getBaseUpgradeCost, getCardDefs, regenerateElixir } from '../config';
import type { AIDifficulty, UnitStats } from '../config';
import { isEffectCard, MISSILE_BLAST_DIAMETER, type CardDef, type EffectCardDef } from '../data/EffectCards';
import { clampToArena, groundDistanceSquared, type GroundPoint } from '../core/Arena';
import { drawHand } from '../core/Deck';
import { EventBus } from '../core/EventBus';
import { AIRCRAFT_PATROL_RADIUS, canTargetAltitude, isFighterDesign, isGroundAttackFighter, isPatrolAircraft, isReconDesign, isSniperInfantry, isStationaryUnit, targetsOnlyAir, unitDeploymentCount } from '../models/PieceDesign';
import type { BattleMapState } from './BattleSystem';

const profiles = {
  easy: { interval: 3.3, jitter: 1.5, actionChance: 0.65, variety: 3, upgradeAfter: 3 },
  normal: { interval: 1.9, jitter: 1.0, actionChance: 0.88, variety: 1.5, upgradeAfter: 2 },
  hard: { interval: 1.2, jitter: 0.7, actionChance: 1, variety: 0.5, upgradeAfter: 2 },
} satisfies Record<AIDifficulty, Record<string, number>>;

type Site = BattleMapState['sites'][number];
type ObservedUnit = BattleMapState['units'][number];
type Focus = { site: Site; threats: readonly ObservedUnit[]; defending: boolean };
type Placement = { destination: GroundPoint; score: number };
type PlanDeployment = (card: UnitStats, point: GroundPoint) => GroundPoint | undefined;

function nearSite(unit: ObservedUnit, site: Site, distance: number): boolean {
  return groundDistanceSquared(unit.pos, site.pos) <= distance ** 2;
}

function canHit(card: UnitStats, target: ObservedUnit): boolean {
  return canTargetAltitude(card, target.altitude, target.stats.model);
}

function expectedDps(card: UnitStats, target: ObservedUnit): number {
  if (!canHit(card, target)) return 0;
  if (isSniperInfantry(card.model) && target.stats.pieceType === '兵') return card.damage * card.attackSpeed;
  const { minPenetrationMultiplier: min, maxPenetrationMultiplier: max } = BATTLE;
  const armor = target.stats.armor;
  const chance = armor === 0 ? 1 : Math.max(0, Math.min(1, (max - armor / card.armorPen) / (max - min)));
  return (1 + (card.damage - 1) * chance) * card.attackSpeed;
}

function uncoveredThreats(threats: readonly ObservedUnit[], allies: readonly ObservedUnit[]): ObservedUnit[] {
  return threats.filter((threat) => {
    const responseDps = allies.reduce((total, ally) => {
      const reach = ally.stats.range + 1;
      if (!ally.destination && groundDistanceSquared(ally.pos, threat.pos) <= reach ** 2) return total + expectedDps(ally.stats, threat);
      if (ally.destination && groundDistanceSquared(ally.destination, threat.pos) <= reach ** 2 &&
          groundDistanceSquared(ally.pos, ally.destination) <= ((ally.stats.speed ?? 2.2) * 4) ** 2) {
        return total + expectedDps(ally.stats, threat) * 0.5;
      }
      return total;
    }, 0);
    return responseDps * 5 < threat.hp;
  });
}

function chooseFocus(sites: readonly Site[], allies: readonly ObservedUnit[], opponents: readonly ObservedUnit[], team: Team, arena: ArenaMap): Focus | undefined {
  const ownBase = sites.find((site) => site.isMainBase && site.team === team);
  if (ownBase) {
    const attackers = opponents.filter((unit) => !targetsOnlyAir(unit.stats) &&
      nearSite(unit, ownBase, Math.max(8, unit.stats.range + ownBase.radius + 3)));
    const threats = uncoveredThreats(attackers, allies);
    if (threats.length) return { site: ownBase, defending: true, threats };
  }

  const side = team === 'ally' ? -1 : 1;
  let best: Focus | undefined;
  let bestScore = -Infinity;
  for (const site of sites) {
    if (site.isMainBase) continue;
    const defending = site.team === team;
    const nearby = opponents.filter((unit) => nearSite(unit, site, 8));
    const threats = defending ? uncoveredThreats(nearby, allies) : nearby;
    const travel = arena.depth / 2 - site.pos.z * side;
    let score: number;
    if (defending) {
      if (!threats.length) continue;
      score = 3 + (site.occupyTeam ? 7 : 0) + Math.min(3, threats.length);
    } else {
      const assigned = allies.filter((unit) => {
        const radius = isStationaryUnit(unit.stats) ? site.occupyRadius : 5;
        return !unit.flying && unit.stats.damage > 0 && !targetsOnlyAir(unit.stats) && groundDistanceSquared(unit.destination ?? unit.pos, site.pos) <= radius ** 2;
      }).length;
      const resistance = uncoveredThreats(threats, allies).length;
      score = (site.team === null ? 7 : 5) - Math.min(4, resistance) * 1.6;
      score -= Math.min(3, assigned) * (resistance ? 0.6 : 2);
      if (site.occupyTeam === team && resistance === 0) score -= 5;
    }
    score -= travel * 0.05;
    if (score <= bestScore) continue;
    best = { site, defending, threats };
    bestScore = score;
  }

  if (best) return best;
  const opposingBase = sites.find((site) => site.isMainBase && site.team !== team);
  return opposingBase && { site: opposingBase, defending: false, threats: opponents.filter((unit) => nearSite(unit, opposingBase, 9)) };
}

function unitPlacement(
  card: UnitStats, team: Team, arena: ArenaMap, focus: Focus, allies: readonly ObservedUnit[],
  opponents: readonly ObservedUnit[], planDeployment: PlanDeployment,
): Placement | undefined {
  const recon = isReconDesign(card.model);
  const groundAttack = isGroundAttackFighter(card.model);
  if (recon && (focus.defending || allies.some((unit) => isReconDesign(unit.stats.model)))) return;
  const count = unitDeploymentCount(card.model);
  const speed = Math.max(0.2, card.speed ?? 2.2);
  const stationary = isStationaryUnit(card);
  let aim: ObservedUnit | undefined;
  let matchup = 0;
  for (const threat of focus.threats) {
    const damageRate = expectedDps(card, threat) * count / Math.max(6, threat.hp);
    if (damageRate <= 0) continue;
    const rangeAdvantage = Math.max(-3, Math.min(4, card.range - threat.stats.range));
    const preferredTarget = card.attackPriority && card.attackPriority === threat.stats.pieceType;
    const score = Math.max(0.1, Math.min(7, damageRate * 10) + rangeAdvantage * 0.35 +
      (preferredTarget ? 1.5 : 0) + (threat.flying ? 2 : 0));
    if (score > matchup) {
      aim = threat;
      matchup = score;
    }
  }
  if (!recon && !aim && (targetsOnlyAir(card) || focus.defending || (groundAttack && !focus.site.isMainBase))) return;

  const { site } = focus;
  const patrol = isPatrolAircraft(card.model);
  const side = team === 'ally' ? -1 : 1;
  const anchor = aim?.pos ?? site.pos;
  const reach = recon ? Math.max(1, card.visionRange - AIRCRAFT_PATROL_RADIUS)
    : aim ? Math.min(card.range, card.visionRange) : card.range + site.radius;
  const standOff = recon || !!aim || site.isMainBase;
  const spacing = standOff ? Math.max(0.75, reach * (stationary ? 0.72 : 0.5)) : site.occupyRadius - 0.12;
  const airDefenses = card.flightAltitude > 0 ? opponents.filter((unit) =>
    (unit.stats.airDefense || ((recon || groundAttack) && isFighterDesign(unit.stats.model))) &&
    canTargetAltitude(unit.stats, card.flightAltitude, card.model)) : [];
  const strength = Math.min(75, card.hp * count) * 0.06 + Math.min(5, speed) * 0.3 +
    Math.min(14, card.range) * 0.12 + (count - 1) * 0.5;
  const value = (recon ? 3.25 : strength + matchup - (stationary && !aim ? 2 : 0)) - card.cost * 0.65;

  let best: Placement | undefined;
  for (const dz of [spacing, spacing * 0.65, -spacing]) {
    for (const dx of [0, 1.5, -1.5, 3, -3]) {
      const point = clampToArena({ x: anchor.x + dx, z: anchor.z + side * dz }, 0, arena);
      const destination = planDeployment(card, point);
      if (!destination) continue;
      const distance = Math.sqrt(groundDistanceSquared(destination, anchor));
      if (stationary && distance > (standOff ? reach : site.occupyRadius)) continue;
      // 部署航线沿落点的 X 坐标入场，避开已发现的防空火力。
      if (airDefenses.some(({ pos, stats }) => {
        if (patrol && Math.abs(Math.sqrt(groundDistanceSquared(pos, destination)) - AIRCRAFT_PATROL_RADIUS) <= stats.range) return true;
        const entryZ = side * arena.depth / 2;
        const closestZ = Math.max(Math.min(entryZ, destination.z), Math.min(Math.max(entryZ, destination.z), pos.z));
        return groundDistanceSquared(pos, { x: destination.x, z: closestZ }) <= stats.range ** 2;
      })) continue;
      const travel = (arena.depth / 2 - destination.z * side) / speed;
      const crowding = allies.filter((unit) => unit.altitude === card.flightAltitude &&
        (groundDistanceSquared(destination, unit.pos) < 1.6 ** 2 ||
          (unit.destination && groundDistanceSquared(destination, unit.destination) < 1.6 ** 2))).length;
      const delay = travel + card.deploymentTime;
      const positionError = standOff ? Math.abs(distance - spacing) : Math.max(0, distance - site.occupyRadius);
      const score = value - Math.min(45, delay) * (focus.defending ? 0.16 : 0.08) - crowding * 1.5 - positionError;
      if (!best || score > best.score) best = { destination: point, score };
    }
  }
  return best;
}

const missileSamples = [0.5, Math.sqrt(0.75)].flatMap((distance, ring) =>
  Array.from({ length: 8 }, (_, index) => {
    const angle = (index + ring * 0.5) * Math.PI / 4;
    return { x: distance * Math.cos(angle), z: distance * Math.sin(angle) };
  }),
);

function missilePlacement(card: EffectCardDef, team: Team, state: BattleMapState, arena: ArenaMap): Placement | undefined {
  const radius = MISSILE_BLAST_DIAMETER / 2;
  const grounded = state.units.filter((unit) => !unit.flying);
  const choices = [...state.sites.filter((site) => site.team !== team), ...grounded.filter((unit) => unit.team !== team)];
  const ownBase = state.sites.find((site) => site.isMainBase && site.team === team);
  const impactValue = (pos: GroundPoint): number => {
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
    return score;
  };
  let best: Placement | undefined;
  for (const { pos } of choices) {
    if (ownBase && groundDistanceSquared(ownBase.pos, pos) <= (radius + card.maxDeviation + ownBase.radius) ** 2) continue;
    // 按落点偏移范围估算收益与友伤，避免只按瞄准点判断命中。
    const score = missileSamples.reduce((total, sample) => {
      const impact = clampToArena({
        x: pos.x + sample.x * card.maxDeviation,
        z: pos.z + sample.z * card.maxDeviation,
      }, 0, arena);
      return total + impactValue(impact);
    }, 0) / missileSamples.length;
    if (score > (best?.score ?? 0)) best = { destination: pos, score };
  }
  return best && best.score >= 7 ? best : undefined;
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

  reset(startLevel = BASE_PROGRESSION.startLevel): void {
    this.aiElixir = 4;
    this.timer = profiles[this.difficulty].interval;
    this.baseLevel = startLevel;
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

  update(dt: number, team: Team, bonus: number, arena: ArenaMap, getState: () => BattleMapState, planDeployment: PlanDeployment): void {
    this.aiElixir = regenerateElixir(this.aiElixir, dt, bonus, arena.elixirCap);
    this.timer -= dt;
    if (this.timer > 0) return;

    const profile = profiles[this.difficulty];
    this.timer = profile.interval + Math.random() * profile.jitter;
    const actNormally = Math.random() < profile.actionChance;
    const deck = getCardDefs(team);
    if (!this.hand.length) this.hand = drawHand(deck, this.baseLevel);
    const state = getState();
    const allies = state.units.filter((unit) => unit.team === team);
    const opponents = state.units.filter((unit) => unit.team !== team);
    const focus = chooseFocus(state.sites, allies, opponents.filter((unit) => unit.stats.damage > 0), team, arena);
    if (!focus || (!actNormally && !(focus.defending && focus.site.isMainBase))) return;
    const upgradeCost = getBaseUpgradeCost(this.baseLevel);
    const saveForUpgrade = !focus.defending && (this.deploymentsSinceUpgrade >= profile.upgradeAfter || !this.hand.length);
    const airRaid = focus.defending && focus.threats.every((threat) => threat.flying);
    const canCounterAir = (card: CardDef) => !isEffectCard(card) && focus.threats.some((threat) => canHit(card, threat));
    const unlockAirDefense = airRaid && !deck.some((card) => card.stars <= this.baseLevel && canCounterAir(card)) && deck.some(canCounterAir);
    if (upgradeCost !== undefined && (saveForUpgrade || unlockAirDefense)) {
      if (this.aiElixir < upgradeCost) return;
      this.aiElixir -= upgradeCost;
      this.baseLevel++;
      this.deploymentsSinceUpgrade = 0;
      this.hand = drawHand(deck, this.baseLevel);
      this.events.emit('ai-base-upgraded', this.baseLevel);
      return;
    }
    let best: (Placement & { card: CardDef }) | undefined;
    let hasPlan = false;
    for (const card of new Set(this.hand)) {
      const plan = isEffectCard(card) ? missilePlacement(card, team, state, arena)
        : unitPlacement(card, team, arena, focus, allies, opponents, planDeployment);
      if (!plan) continue;
      hasPlan = true;
      if (card.cost > this.aiElixir) continue;
      const score = plan.score + Math.random() * profile.variety;
      if (!best || score > best.score) best = { card, destination: plan.destination, score };
    }
    if (best) {
      this.events.emit('ai-deploy', { card: best.card, ...best.destination });
    } else if (!hasPlan && this.aiElixir >= HAND_REROLL_COST) {
      const canRefresh = deck.some((card) => card.stars <= this.baseLevel &&
        (airRaid ? canCounterAir(card) : !isEffectCard(card) && card.damage > 0 && !targetsOnlyAir(card)));
      if (canRefresh) {
        this.aiElixir -= HAND_REROLL_COST;
        this.hand = drawHand(deck, this.baseLevel);
      }
    }
  }
}
