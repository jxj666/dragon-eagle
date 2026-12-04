// ============ 敌方 AI 系统 ============
// 按可见战况选择防守、争夺或出牌目标。
// 行动点在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ArenaMap, AI_DEPLOY_COOLDOWN, AI_TOWN_SEARCH_WAIT, BASE_PROGRESSION, DEFAULT_AI_DIFFICULTY, ELIXIR, MAIN_BASE_HP, Team, getBaseUpgradeCost, getCardDefs, penetrationChance, regenerateElixir } from '../config';
import type { AIDifficulty, UnitStats } from '../config';
import { isEffectCard, MISSILE_BLAST_DIAMETER, type CardDef, type EffectCardDef } from '../data/EffectCards';
import { clampToArena, groundDistanceSquared, type GroundPoint } from '../core/Arena';
import { EventBus } from '../core/EventBus';
import { airliftCarrier, aircraftPatrolRadius, canEngageTarget, isReconDesign, isSniperInfantry, targetsOnlyAir, TRANSPORT_FLIGHT_SPEED } from '../models/PieceDesign';
import type { BattleMapState } from './BattleSystem';

const profiles = {
  easy: { interval: 6.7, jitter: 2.1, actionChance: 0.67, variety: 3.4, upgradeAfter: 8,
    redeploy: 'hq', counterWeight: 0.45, defenseWeight: 0.55, largeTownValue: 0.35, siegeShare: 1, positioning: 0.4 },
  normal: { interval: 1.9, jitter: 0.65, actionChance: 0.94, variety: 0.8, upgradeAfter: 4,
    redeploy: 'field', counterWeight: 1.1, defenseWeight: 1.18, largeTownValue: 2.1, siegeShare: 0.67, positioning: 0.9 },
  hard: { interval: 1.15, jitter: 0.3, actionChance: 1, variety: 0.24, upgradeAfter: 3,
    redeploy: 'air', counterWeight: 1.45, defenseWeight: 1.3, largeTownValue: 3.1, siegeShare: 0.5, positioning: 1.45 },
} as const satisfies Record<AIDifficulty, Record<string, number | string>>;

type Profile = typeof profiles[AIDifficulty];
type Site = BattleMapState['sites'][number];
type ObservedUnit = BattleMapState['units'][number];
type Focus = { site: Site; threats: readonly ObservedUnit[]; defending: boolean; priority: number };
type Placement = { destination: GroundPoint; score: number };
type Route = { destination: GroundPoint; entry: GroundPoint; radius: number };
type PlanDeployment = (card: UnitStats, point: GroundPoint) => Route | undefined;
type Reposition = (id: string, point: GroundPoint, preview: boolean) => GroundPoint | undefined;
type PlacementContext = { arena: ArenaMap; home: GroundPoint; raining: boolean; profile: Profile };
type TownPatrol = { unitId: string; waypoints: GroundPoint[] };
type TownSearch = { waitingSince: number; patrol?: TownPatrol };

const townSearchInterval = 0.25;
const townPatrolStops = 8;

function distance(a: GroundPoint, b: GroundPoint): number {
  return Math.sqrt(groundDistanceSquared(a, b));
}

function nearSite(unit: ObservedUnit, site: Site, reach: number): boolean {
  return groundDistanceSquared(unit.pos, site.pos) <= reach ** 2;
}

function canHit(card: UnitStats, target: ObservedUnit): boolean {
  return canEngageTarget(card, target.altitude, target.stats);
}

function hasEnemyInRange(unit: ObservedUnit, opponents: readonly ObservedUnit[]): boolean {
  return opponents.some((opponent) => canHit(unit.stats, opponent) && distance(unit.pos, opponent.pos) <= unit.stats.range);
}

function townPatrolWaypoints(site: Site, unit: ObservedUnit, arena: ArenaMap): GroundPoint[] {
  const start = Math.atan2(unit.pos.z - site.pos.z, unit.pos.x - site.pos.x);
  const direction = Math.random() < 0.5 ? 1 : -1;
  const step = direction * 2 * Math.PI / townPatrolStops;
  // The chord between consecutive waypoints should also clear the town footprint.
  const radius = Math.max((site.radius + site.occupyRadius) / 2, (site.radius + unit.radius + 0.1) / Math.cos(step / 2));
  return Array.from({ length: townPatrolStops }, (_, index) => {
    const angle = start + (index + 1) * step;
    return clampToArena({ x: site.pos.x + radius * Math.cos(angle), z: site.pos.z + radius * Math.sin(angle) }, unit.radius, arena);
  });
}

function expectedDps(card: UnitStats, target: ObservedUnit): number {
  if (!canHit(card, target)) return 0;
  const damage = Math.max(0, card.damage - target.damageReduction);
  if (isSniperInfantry(card.model) && target.stats.pieceType === '兵') return damage * card.attackSpeed;
  const chance = penetrationChance(card.armorPen, target.stats.armor);
  const graze = Math.max(0, 1 - target.damageReduction);
  return (damage * chance + graze * (1 - chance)) * card.attackSpeed;
}

function travelSpeed(card: UnitStats, raining: boolean): number {
  return (card.speed ?? 2.2) * (raining && card.flightAltitude === 0 ? card.rainResistance / 10 : 1);
}

function closestPass(center: GroundPoint, point: GroundPoint, patrol: number): number {
  return Math.abs(distance(center, point) - patrol);
}

function uncoveredThreats(threats: readonly ObservedUnit[], allies: readonly ObservedUnit[], raining: boolean): ObservedUnit[] {
  return threats.filter((threat) => {
    const responseDps = allies.reduce((total, ally) => {
      const dps = expectedDps(ally.stats, threat);
      if (dps <= 0) return total;
      const from = ally.destination ?? ally.patrol ?? ally.pos;
      const approach = ally.destination ? closestPass(from, ally.pos, aircraftPatrolRadius(ally.stats)) : 0;
      const eta = approach / travelSpeed(ally.stats, raining);
      if (eta > 8 || closestPass(from, threat.pos, aircraftPatrolRadius(ally.stats)) > ally.stats.range) return total;
      const shots = ally.stats.attackSupply > 0 ? (ally.supply ?? 0) / ally.stats.attackSupply : Infinity;
      return total + dps * Math.min(1, shots / Math.max(1, ally.stats.attackSpeed * 5)) * (1 - eta / 10);
    }, 0);
    return responseDps * 5 < threat.hp;
  });
}

function chooseFocus(
  sites: readonly Site[], allies: readonly ObservedUnit[], opponents: readonly ObservedUnit[],
  team: Team, profile: Profile, raining: boolean,
): Focus[] {
  const ownBase = sites.find((site) => site.isMainBase && site.team === team);
  const enemyBase = sites.find((site) => site.isMainBase && site.team !== team);
  if (!ownBase || !enemyBase) return [];
  const towns = sites.filter((site) => !site.isMainBase);
  const ownTowns = towns.filter((site) => site.team === team).length;
  const assignsCapture = (unit: ObservedUnit, site: Site) => !unit.flying &&
    groundDistanceSquared(unit.destination ?? unit.pos, site.pos) <= site.occupyRadius ** 2;
  const goals: Focus[] = [];

  const attackers = opponents.filter((unit) => canEngageTarget(unit.stats, 0) &&
    nearSite(unit, ownBase, Math.max(9, unit.stats.range + ownBase.radius + 3)));
  const baseThreats = uncoveredThreats(attackers, allies, raining);
  if (baseThreats.length) goals.push({ site: ownBase, threats: baseThreats, defending: true, priority: 20 });

  for (const site of towns) {
    const defending = site.team === team;
    const nearby = opponents.filter((unit) => nearSite(unit, site, unit.flying ? 7 : site.occupyRadius + 5) &&
      (!unit.flying || canEngageTarget(unit.stats, 0)));
    const threats = uncoveredThreats(nearby, allies, raining);
    const travel = distance(ownBase.pos, site.pos);
    if (defending) {
      if (!threats.length) continue;
      const contested = site.occupyTeam !== null || threats.some((unit) => !unit.flying && nearSite(unit, site, site.occupyRadius + 1));
      const priority = (contested ? 11 : 4) * profile.defenseWeight + Math.min(3, threats.length) - travel * 0.04;
      goals.push({ site, threats, defending, priority });
      continue;
    }
    const assigned = allies.filter((unit) => assignsCapture(unit, site)).length;
    if (assigned > 0 && !threats.length) continue;
    const income = site.isLargeTown ? profile.largeTownValue : 0;
    const priority = (site.team === null ? 8 : 6.5) + income - travel * 0.07
      - Math.min(4, threats.length) * 0.85 - assigned * 1.25;
    goals.push({ site, threats, defending, priority });
  }
  const canSiege = ownTowns >= Math.ceil(towns.length * profile.siegeShare);
  const siege = canSiege ? 5.3 + (1 - enemyBase.hp / MAIN_BASE_HP) * 4 : -10;
  const defenders = opponents.filter((unit) => nearSite(unit, enemyBase, 12));
  goals.push({ site: enemyBase, threats: uncoveredThreats(defenders, allies, raining), defending: false, priority: siege });
  return goals.sort((a, b) => b.priority - a.priority);
}

function routeDistance(point: GroundPoint, from: GroundPoint, to: GroundPoint): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const lengthSquared = dx ** 2 + dz ** 2;
  if (!lengthSquared) return distance(point, from);
  const fraction = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.z - from.z) * dz) / lengthSquared));
  return distance(point, { x: from.x + dx * fraction, z: from.z + dz * fraction });
}

const placementAngles = [0, 37, -37, 75, -75, 128, -128, 180].map((angle) => angle * Math.PI / 180);

function unitPlacement(
  card: UnitStats, focus: Focus, allies: readonly ObservedUnit[], opponents: readonly ObservedUnit[],
  context: PlacementContext,
  planDeployment: PlanDeployment, current?: ObservedUnit,
): Placement | undefined {
  const { arena, home, raining, profile } = context;
  const { site, defending } = focus;
  const recon = isReconDesign(card.model);
  const patrol = aircraftPatrolRadius(card);
  if (recon && (defending || allies.some((unit) => unit.id !== current?.id && isReconDesign(unit.stats.model)))) return;
  let aim: ObservedUnit | undefined;
  let matchup = 0;
  for (const threat of focus.threats) {
    const dps = expectedDps(card, threat);
    if (!dps) continue;
    const armorMatch = Math.min(7, dps / Math.max(6, threat.hp) * 11);
    const reach = card.range - (canEngageTarget(threat.stats, card.flightAltitude, card) ? threat.stats.range : 0);
    const preferred = card.attackPriority && card.attackPriority === threat.stats.pieceType ? 0.75 : 0;
    const score = Math.max(0.1, armorMatch + Math.max(-1.5, Math.min(2.5, reach * 0.22)) + preferred + (threat.flying ? 1.5 : 0));
    if (score > matchup) {
      aim = threat;
      matchup = score;
    }
  }

  const canCapture = !site.isMainBase && !defending && card.flightAltitude === 0;
  const canSiege = site.isMainBase && !defending && canEngageTarget(card, 0);
  if (!aim && !recon && !canCapture && !canSiege) return;
  if (targetsOnlyAir(card) && !aim && focus.threats.some((unit) => unit.flying)) return;

  const anchor = aim?.pos ?? site.pos;
  const attackReach = recon ? card.visionRange : card.range + (!aim && canSiege ? site.radius : 0);
  const capturing = canCapture && !aim && !recon;
  const speed = travelSpeed(card, raining);
  const availableSupply = current?.supply ?? card.supply;
  const readiness = Math.min(3.2, card.hp * 0.07) + Math.min(1.8, card.damage * card.attackSpeed * 0.24)
    + Math.min(2.1, card.range * 0.16) + Math.min(1.2, speed * 0.35);
  // 无交火的占领任务优先看行军速度和费用，火力留给有敌军阻挡的目标。
  const roleValue = capturing ? 2.5 + Math.min(4.5, speed) * 0.85 + Math.min(1.1, card.hp * 0.035)
    - (targetsOnlyAir(card) ? 2.3 : 0) : readiness + matchup * profile.counterWeight
    + (canSiege ? Math.min(3.5, card.damage * card.attackSpeed * 0.28) : 0);
  const value = recon ? 0.8 : roleValue - card.cost * (current ? 0.16 : 0.71);
  const origin = current?.pos ?? home;
  const approach = Math.atan2(origin.z - anchor.z, origin.x - anchor.x);
  const ideal = patrol ? Math.max(0.8, attackReach - patrol * 0.65)
    : Math.max(0.7, aim ? Math.min(attackReach * 0.88, card.visionRange * 0.9) : attackReach * 0.83);
  const spacings = capturing ? [(site.radius + site.occupyRadius) / 2, site.occupyRadius - 0.025]
    : patrol ? [ideal, patrol, 0] : [ideal, Math.max(0.7, ideal * 0.6), attackReach * 0.98];
  const enemies = opponents.filter((unit) => canEngageTarget(unit.stats, card.flightAltitude, card));
  let best: Placement | undefined;
  for (const spacing of new Set(spacings)) {
    for (const offset of spacing === 0 ? [0] : placementAngles) {
      const point = clampToArena({ x: anchor.x + spacing * Math.cos(approach + offset), z: anchor.z + spacing * Math.sin(approach + offset) }, 0, arena);
      const plan = planDeployment(card, point);
      if (!plan) continue;
      const { destination, entry, radius } = plan;
      const distanceToAnchor = distance(destination, anchor);
      if (capturing ? distanceToAnchor > site.occupyRadius : Math.abs(distanceToAnchor - patrol) > attackReach) continue;
      const blocked = !patrol && allies.some((unit) => {
        if (unit.id === current?.id || unit.altitude !== card.flightAltitude) return false;
        const reserved = unit.destination ?? unit.pos;
        return groundDistanceSquared(destination, reserved) < (radius + unit.radius + 0.045) ** 2;
      });
      if (blocked) continue;

      const path = closestPass(destination, entry, patrol);
      const airlift = !current && airliftCarrier(card.model);
      const travel = airlift ? path / TRANSPORT_FLIGHT_SPEED + 1 : path / speed;
      const supplyOnArrival = airlift ? availableSupply : availableSupply - path * 1.08 * card.moveSupply;
      if (supplyOnArrival <= 0) continue;
      const travelCost = Math.min(100, travel + card.deploymentTime) * (defending ? 0.24 : 0.11);
      const distanceCost = capturing ? 0 : Math.abs(distanceToAnchor - ideal) * (patrol ? 0.07 : 0.16);
      const fireCover = enemies.reduce((risk, enemy) => {
        const reachesPosition = closestPass(destination, enemy.pos, patrol) <= enemy.stats.range;
        const crossesFire = routeDistance(enemy.pos, entry, destination) <= enemy.stats.range;
        if (!reachesPosition && !crossesFire) return risk;
        const threat = Math.min(2.5, enemy.stats.damage * enemy.stats.attackSpeed / Math.max(8, card.hp) * 3);
        return risk + threat * (reachesPosition ? 1 : 0.4);
      }, 0);
      const supplyCost = (1 - supplyOnArrival / card.supply) * (capturing ? 0.8 : 2.5);
      const siegeStandoff = canSiege && !aim ? Math.min(2.5, (attackReach - ideal) * 0.17) : 0;
      const score = value + siegeStandoff - travelCost - distanceCost - fireCover * profile.positioning - supplyCost;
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
      const damage = Math.max(0, card.damage - unit.damageReduction);
      score += unit.team === team ? -6 : unit.hp <= damage ? 4 : 1.5 * damage / card.damage;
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
  private aiElixir = ELIXIR.start;
  private difficulty: AIDifficulty = DEFAULT_AI_DIFFICULTY;
  private timer: number = profiles[this.difficulty].interval;
  private deploymentCooldown = 0;
  private preferRedeploy = true;
  private baseLevel = BASE_PROGRESSION.startLevel;
  private deploymentsSinceUpgrade = 0;
  private townSearchTimer = 0;
  private readonly townSearches = new Map<string, TownSearch>();

  constructor(private readonly events: EventBus) {
    this.events.on('ai-deploy-success', (card: CardDef) => {
      this.aiElixir = Math.max(0, this.aiElixir - card.cost);
      this.deploymentsSinceUpgrade++;
      this.deploymentCooldown = AI_DEPLOY_COOLDOWN[this.difficulty];
      this.preferRedeploy = true;
    });
  }

  refund(points: number): void {
    this.aiElixir += points;
  }

  reset(startLevel = BASE_PROGRESSION.startLevel): void {
    this.aiElixir = ELIXIR.start;
    this.timer = profiles[this.difficulty].interval;
    this.deploymentCooldown = 0;
    this.preferRedeploy = true;
    this.baseLevel = startLevel;
    this.deploymentsSinceUpgrade = 0;
    this.townSearchTimer = 0;
    this.townSearches.clear();
  }

  setDifficulty(difficulty: AIDifficulty): void {
    this.difficulty = difficulty;
    this.timer = profiles[difficulty].interval;
  }

  update(
    dt: number, team: Team, bonus: number, arena: ArenaMap, getState: () => BattleMapState,
    planDeployment: PlanDeployment, reposition: Reposition, raining: boolean,
  ): void {
    this.aiElixir = regenerateElixir(this.aiElixir, dt, bonus);
    this.deploymentCooldown = Math.max(0, this.deploymentCooldown - dt);
    this.timer -= dt;
    this.townSearchTimer -= dt;
    const checkTowns = this.townSearchTimer <= 1e-9;
    if (this.timer > 0 && !checkTowns) return;

    const state = getState();
    const allies = state.units.filter((unit) => unit.team === team && !unit.returning);
    const opponents = state.units.filter((unit) => unit.team !== team && !unit.returning);
    if (checkTowns) {
      this.townSearchTimer = townSearchInterval;
      this.updateTownSearches(state, team, arena, allies, opponents, reposition);
    }
    if (this.timer > 0) return;

    const profile = profiles[this.difficulty];
    this.timer = profile.interval + Math.random() * profile.jitter;
    const actNormally = Math.random() < profile.actionChance;
    const home = state.sites.find((site) => site.isMainBase && site.team === team)?.pos;
    if (!home) return;
    const goals = chooseFocus(state.sites, allies, opponents, team, profile, raining);
    const primary = goals[0];
    if (!primary || (!actNormally && !(primary.defending && primary.site.isMainBase))) return;
    const context = { arena, home, raining, profile };
    const tryRedeploy = () => {
      const urgent = primary.defending && primary.site.isMainBase;
      if (profile.redeploy === 'hq' && !urgent) return false;
      const candidates = goals.slice(0, profile.redeploy === 'hq' ? 1 : 3);
      if (!this.redeploy(candidates, state.sites, allies, opponents, context, reposition)) return false;
      this.deploymentCooldown = AI_DEPLOY_COOLDOWN[this.difficulty];
      this.preferRedeploy = false;
      return true;
    };

    const deck = getCardDefs(team);
    const unlocked = deck.filter((card) => card.stars <= this.baseLevel);
    const upgradeCost = getBaseUpgradeCost(arena, this.baseLevel);
    const canCounter = (card: CardDef) => !isEffectCard(card) && primary.threats.some((threat) => expectedDps(card, threat) > 0);
    const unlockDefense = primary.defending && primary.threats.length > 0 && !unlocked.some(canCounter) && deck.some(canCounter);
    const groundForces = allies.filter((unit) => !unit.flying && !targetsOnlyAir(unit.stats)).length;
    const enoughForces = this.baseLevel < 3 || groundForces >= 3 || (upgradeCost !== undefined && this.aiElixir >= upgradeCost + 4);
    const upgradeAfter = profile.upgradeAfter + (this.baseLevel - 1) * 2;
    const saveForUpgrade = !primary.defending && ((this.deploymentsSinceUpgrade >= upgradeAfter && enoughForces) || !unlocked.length);
    if (upgradeCost !== undefined && (saveForUpgrade || unlockDefense)) {
      if (this.deploymentCooldown <= 1e-9) tryRedeploy();
      if (this.aiElixir < upgradeCost) return;
      this.aiElixir -= upgradeCost;
      this.baseLevel++;
      this.deploymentsSinceUpgrade = 0;
      this.events.emit('ai-base-upgraded', this.baseLevel);
      return;
    }

    if (this.deploymentCooldown > 1e-9) return;
    const moveFirst = this.preferRedeploy;
    if (moveFirst && tryRedeploy()) return;
    const placement = this.chooseCard(unlocked, team, goals, allies, opponents, context, state, planDeployment);
    if (placement) this.events.emit('ai-deploy', { card: placement.card, ...placement.destination });
    if (!moveFirst && this.deploymentCooldown <= 1e-9) tryRedeploy();
  }

  private updateTownSearches(
    state: BattleMapState, team: Team, arena: ArenaMap, allies: readonly ObservedUnit[],
    opponents: readonly ObservedUnit[], reposition: Reposition,
  ): void {
    const stalledTowns = state.sites.filter((site) => !site.isMainBase && site.team !== team && site.occupyTeam === null);
    for (const id of this.townSearches.keys()) {
      if (!stalledTowns.some((site) => site.id === id)) this.townSearches.delete(id);
    }
    const patrolUnits = new Set([...this.townSearches.values()].map((search) => search.patrol?.unitId));
    for (const site of stalledTowns) {
      const search = this.townSearches.get(site.id);
      if (search?.patrol) {
        const patrol = search.patrol;
        const unit = allies.find((ally) => ally.id === patrol.unitId);
        if (unit && this.advanceTownPatrol(unit, patrol, opponents, reposition)) continue;
        this.townSearches.delete(site.id);
        continue;
      }

      const unit = allies.find((ally) => ally.deployed && !ally.counterattacking && !ally.flying && !patrolUnits.has(ally.id) &&
        nearSite(ally, site, site.occupyRadius) && !hasEnemyInRange(ally, opponents));
      if (!unit) {
        this.townSearches.delete(site.id);
        continue;
      }
      if (!search) {
        this.townSearches.set(site.id, { waitingSince: state.time });
        continue;
      }
      if (state.time - search.waitingSince + 1e-9 < AI_TOWN_SEARCH_WAIT || this.deploymentCooldown > 1e-9) continue;

      const patrol = { unitId: unit.id, waypoints: townPatrolWaypoints(site, unit, arena) };
      search.waitingSince = state.time;
      if (!this.advanceTownPatrol(unit, patrol, opponents, reposition)) continue;
      search.patrol = patrol;
      patrolUnits.add(unit.id);
      this.deploymentCooldown = AI_DEPLOY_COOLDOWN[this.difficulty];
      this.preferRedeploy = false;
    }
  }

  private advanceTownPatrol(
    unit: ObservedUnit, patrol: TownPatrol, opponents: readonly ObservedUnit[], reposition: Reposition,
  ): boolean {
    if (unit.counterattacking) return false;
    if (hasEnemyInRange(unit, opponents)) {
      if (unit.destination) reposition(unit.id, unit.pos, false);
      return false;
    }
    if (unit.destination) return true;
    for (let point = patrol.waypoints.shift(); point; point = patrol.waypoints.shift()) {
      if (reposition(unit.id, point, false)) return true;
    }
    return false;
  }

  private redeploy(
    goals: readonly Focus[], sites: readonly Site[], allies: readonly ObservedUnit[], opponents: readonly ObservedUnit[],
    context: PlacementContext, reposition: Reposition,
  ): boolean {
    const towns = sites.filter((site) => !site.isMainBase);
    const urgent = goals[0].defending && goals[0].site.isMainBase;
    const patrolUnits = new Set([...this.townSearches.values()].map((search) => search.patrol?.unitId));
    let best: (Placement & { unit: ObservedUnit }) | undefined;
    for (const unit of allies) {
      if (unit.destination || unit.counterattacking || patrolUnits.has(unit.id)) continue;
      const fighting = hasEnemyInRange(unit, opponents);
      const occupying = !unit.flying && towns.some((site) =>
        site.team !== unit.team && nearSite(unit, site, site.occupyRadius));
      if (fighting || occupying) continue;
      if (!urgent && !unit.flying && towns.some((site) => site.team === unit.team &&
        nearSite(unit, site, site.occupyRadius + 0.75) && opponents.some((enemy) => !enemy.flying &&
          nearSite(enemy, site, site.occupyRadius + 4)))) continue;
      if (!urgent && context.profile.redeploy === 'field' && !unit.flying && canEngageTarget(unit.stats, 0)) {
        const garrison = towns.find((site) => site.team === unit.team && nearSite(unit, site, site.occupyRadius + 0.75));
        const frontLine = garrison && towns.some((site) => site.team !== null && site.team !== unit.team &&
          groundDistanceSquared(site.pos, garrison.pos) < 20 ** 2);
        if (garrison && frontLine && !allies.some((other) => other.id !== unit.id && !other.flying &&
          canEngageTarget(other.stats, 0) && groundDistanceSquared(other.destination ?? other.pos, garrison.pos) <= garrison.occupyRadius ** 2)) continue;
      }
      if (unit.patrol && (context.profile.redeploy !== 'air' || isReconDesign(unit.stats.model))) continue;

      for (const focus of goals) {
        if (!unit.flying && !focus.site.isMainBase && nearSite(unit, focus.site, focus.site.occupyRadius)) continue;
        const alreadyCovers = focus.threats.some((threat) => canHit(unit.stats, threat) &&
          closestPass(unit.patrol ?? unit.pos, threat.pos, aircraftPatrolRadius(unit.stats)) <= unit.stats.range);
        if (alreadyCovers) continue;
        if (focus.site.isMainBase && !focus.defending && canEngageTarget(unit.stats, 0) &&
            closestPass(unit.patrol ?? unit.pos, focus.site.pos, aircraftPatrolRadius(unit.stats)) <= unit.stats.range + focus.site.radius) continue;
        if (!focus.defending && !focus.site.isMainBase && !focus.threats.length && allies.some((other) =>
          !other.flying && other.id !== unit.id && groundDistanceSquared(other.destination ?? other.pos, focus.site.pos) <= focus.site.occupyRadius ** 2)) continue;

        const plan = unitPlacement(unit.stats, focus, allies, opponents, context, (_card, point) => {
          const destination = reposition(unit.id, point, true);
          if (!destination || distance(destination, unit.patrol ?? unit.pos) < 1.4) return;
          return { destination, entry: unit.pos, radius: unit.radius };
        }, unit);
        if (!plan) continue;
        const score = plan.score + focus.priority * 0.85;
        if (!best || score > best.score) best = { ...plan, score, unit };
      }
    }
    return !!best && !!reposition(best.unit.id, best.destination, false);
  }

  private chooseCard(
    unlocked: readonly CardDef[], team: Team, goals: readonly Focus[], allies: readonly ObservedUnit[], opponents: readonly ObservedUnit[],
    context: PlacementContext, state: BattleMapState, planDeployment: PlanDeployment,
  ): (Placement & { card: CardDef }) | undefined {
    let best: (Placement & { card: CardDef }) | undefined;
    let reserveScore = -Infinity;
    for (const card of unlocked) {
      const shortfall = card.cost - this.aiElixir;
      if (shortfall > (this.difficulty === 'hard' && allies.length ? 2 : 0)) continue;
      const variety = Math.random() * context.profile.variety;
      const plans = isEffectCard(card)
        ? [{ plan: missilePlacement(card, team, state, context.arena), priority: 0 }]
        : goals.slice(0, this.difficulty === 'easy' ? 2 : 3).map((focus) => ({
          plan: unitPlacement(card, focus, allies, opponents, context, planDeployment), priority: focus.priority * 0.72,
        }));
      for (const { plan, priority } of plans) {
        if (!plan) continue;
        const score = plan.score + priority + variety - Math.max(0, shortfall) * 0.5;
        if (shortfall > 0) {
          reserveScore = Math.max(reserveScore, score);
        } else if (!best || score > best.score) {
          best = { ...plan, score, card };
        }
      }
    }
    const primary = goals[0];
    if (best && ((primary.defending && primary.site.isMainBase) || reserveScore < best.score + 1.8)) return best;
  }
}
