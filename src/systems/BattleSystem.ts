// ============ 战斗系统 ============
// 管理单位、据点、弹道、共享视野和胜负判定。

import * as THREE from 'three';
import {
  ArenaMap, Team, MatchResult, UnitStats, OCCUPY, BATTLE, ELIXIR, MAIN_BASE_HP, MAP_SCALE, getUnitDef,
  TOWN_MIN_SPACING, TOWN_VISION_RADIUS,
} from '../config';
import { EffectCardDef, getEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import { pieceDB } from '../data/PieceDatabase';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, inArena, overlaps } from '../core/Arena';
import { ArenaTerrain } from '../core/ArenaTerrain';
import { AttackTarget, Unit, UnitTarget } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Projectile } from '../entities/Projectile';
import { MissileStrike } from '../entities/MissileStrike';
import { FogLayer, VisionCircle } from '../entities/FogLayer';
import { MainCampModel } from '../models/MainCampModel';
import { TownModel } from '../models/TownModel';
import { townLandmarks } from '../models/TownLandmarks';
import { buildUnitModel, MAIN_ROTOR_NAME, MUZZLE_NAME, TAIL_ROTOR_NAME } from '../models/UnitModels';
import { InfantryMotion } from '../models/InfantryMotion';
import { AIRCRAFT_PATROL_RADIUS, BATTLE_MODEL_SCALE, detectionMultiplier, INFANTRY_MODEL_SCALE, isPatrolAircraft, pieceFamily, pieceWeapon } from '../models/PieceDesign';
import { EventBus } from '../core/EventBus';
import type { MinimapState } from '../ui/Minimap';

export interface BattleMapState extends MinimapState {
  readonly sites: ReadonlyArray<MinimapState['sites'][number] & {
    radius: number;
    occupyRadius: number;
    occupyTeam: Team | null;
    hp: number;
  }>;
  readonly units: ReadonlyArray<MinimapState['units'][number] & {
    flying: boolean;
    altitude: number;
    hp: number;
    stats: UnitStats;
    destination: Readonly<GroundPoint> | null;
  }>;
}

interface DeploymentOrder {
  team: Team;
  stats: UnitStats;
  radius: number;
  entry: GroundPoint;
  destination: GroundPoint;
  arrivalArea?: Footprint;
}

interface DeploymentPlan {
  team: Team;
  destination: GroundPoint;
  order: DeploymentOrder;
  patrolRadius?: number;
}

interface TownCombat {
  groundFight: boolean;
  nearbyParticipants: Set<string>;
}

interface MissileStrikeOrder {
  team: Team;
  destination: GroundPoint;
  card: EffectCardDef;
}

function siteLayout({ width, depth, townRows, townColumns }: ArenaMap, team: Team): GroundPoint[] {
  const side = team === 'ally' ? -1 : 1;
  const base = { x: 0, z: side * (depth / 2 - 1.5 * MAP_SCALE) };
  const layout = [base];
  const cellWidth = width / townColumns;
  const cellDepth = depth / 2 / townRows;
  // 相邻分块各自内缩半个最小间距，对向半场也适用。
  const inset = Math.max(TOWN_MIN_SPACING / 2, 3 * MAP_SCALE);
  const baseGap = OCCUPY.siteRadius * 2 + MAP_SCALE;

  for (let row = 0; row < townRows; row++) {
    for (let col = 0; col < townColumns; col++) {
      const left = -width / 2 + col * cellWidth;
      const near = row * cellDepth;
      // 分块中心远离主基地，在随机点反复落入基地范围时使用。
      let town = { x: left + cellWidth / 2, z: side * (near + cellDepth / 2) };
      for (let attempt = 0; attempt < 24; attempt++) {
        const x = THREE.MathUtils.lerp(left + inset, left + cellWidth - inset, Math.random());
        const z = side * THREE.MathUtils.lerp(near + inset, near + cellDepth - inset, Math.random());
        const candidate = { x, z };
        if (groundDistanceSquared(base, candidate) >= baseGap ** 2) {
          town = candidate;
          break;
        }
      }
      layout.push(town);
    }
  }
  return layout;
}

export class BattleSystem {
  units: Unit[] = [];
  towers: Tower[] = [];
  projectiles: Projectile[] = [];
  scene: THREE.Scene;
  events: EventBus;
  private readonly vision: Record<Team, VisionCircle[]> = { ally: [], enemy: [] };
  private readonly visibleEnemies: Record<Team, Set<Unit>> = { ally: new Set(), enemy: new Set() };
  private fog: FogLayer;
  terrain: ArenaTerrain;
  private environmentTime = 0;
  private flagFrame = 0;
  private readonly infantryMotions = new WeakMap<Unit, InfantryMotion>();
  private readonly aircraftRotors = new Map<Unit, { main?: THREE.Object3D; tail?: THREE.Object3D }>();
  private nextId = 1;
  private playerTeam: Team = 'ally';
  private finished = false;
  private readonly pendingDeployments: DeploymentOrder[] = [];
  private missileStrikes: Array<{ order: MissileStrikeOrder; missile: MissileStrike }> = [];

  constructor(scene: THREE.Scene, events: EventBus, private arena: ArenaMap) {
    this.scene = scene;
    this.events = events;
    this.fog = new FogLayer(scene, arena);
    this.buildArena();
    this.terrain = new ArenaTerrain(arena, this.towers);
    // 开局即刷新视野/迷雾（开始对局前也能正确显示迷雾范围）
    this.updateVisibility();
  }

  // ---------- 场景搭建 ----------
  private buildArena(): void {
    const { largeTownsPerSide } = this.arena;
    for (const team of ['ally', 'enemy'] as const) {
      const sites = siteLayout(this.arena, team);
      const landmarks = townLandmarks(team, sites.length - 1);
      const largeTowns = new Set<number>();
      const townIndices = sites.slice(1).map((_, index) => index + 1);
      for (let i = 0; i < largeTownsPerSide; i++) {
        const [index] = townIndices.splice(Math.floor(Math.random() * townIndices.length), 1);
        largeTowns.add(index);
      }
      for (const [index, { x, z }] of sites.entries()) {
        const isMainBase = index === 0;
        const isLargeTown = largeTowns.has(index);
        const mesh = isMainBase ? new MainCampModel(team) : new TownModel(team, landmarks[index - 1], isLargeTown);
        mesh.faceViewer(this.playerTeam);
        const hp = isMainBase ? MAIN_BASE_HP : (pieceDB.get('building', 'flag-small')?.hp ?? 900);
        const pos = new THREE.Vector3(x, 0, z);
        const tower = new Tower(`${team}-${isMainBase ? 'base' : 'town'}-${index}`, isMainBase ? team : null, pos, mesh, hp, isMainBase, isLargeTown);
        this.towers.push(tower);
        mesh.position.copy(pos);
        mesh.wave(this.environmentTime);
        this.scene.add(mesh);
      }
    }
  }

  // ---------- 出兵 ----------
  planDeployment(unitId: string, team: Team, x: number, z: number): DeploymentPlan | null {
    const stats = getUnitDef(team, unitId);
    const base = this.findMainBase(team);
    if (this.finished || !stats || !base || !inArena({ x, z }, this.arena)) return null;
    const infantry = pieceFamily(stats.model) === 'infantry';
    const radius = stats.scale * (infantry ? 0.35 : 0.68);
    const patrolRadius = isPatrolAircraft(stats.model) ? AIRCRAFT_PATROL_RADIUS : undefined;
    const blockingSiteAt = (point: GroundPoint) => stats.flightAltitude === 0
      ? this.towers.find((tower) => tower.alive() && overlaps(point, radius, tower))
      : undefined;
    let destination = patrolRadius !== undefined ? { x, z } : clampToArena({ x, z }, radius, this.arena);
    const blockingSite = blockingSiteAt(destination);
    if (blockingSite) {
      // 点在城镇或主基地内时，沿点击方向移到建筑外侧。
      const dx = destination.x - blockingSite.pos.x;
      const dz = destination.z - blockingSite.pos.z;
      const distance = Math.hypot(dx, dz);
      const hasDirection = distance > 1e-6;
      const offset = blockingSite.radius + radius + 0.01;
      destination = clampToArena({
        x: blockingSite.pos.x + (hasDirection ? dx / distance : 0) * offset,
        z: blockingSite.pos.z + (hasDirection ? dz / distance : team === 'ally' ? -1 : 1) * offset,
      }, radius, this.arena);
      if (blockingSiteAt(destination)) return null;
    }

    const arrivalArea = blockingSite && {
      pos: blockingSite.pos,
      radius: blockingSite.isMainBase ? blockingSite.radius + radius + 0.65 : blockingSite.occupyRadius,
    };
    const entry = { x: destination.x, z: base.pos.z };
    if (stats.flightAltitude === 0 && overlaps(entry, radius, base)) {
      const towardField = team === 'ally' ? 1 : -1;
      const clearance = Math.sqrt((base.radius + radius) ** 2 - (entry.x - base.pos.x) ** 2);
      entry.z += towardField * (clearance + 0.01);
    }
    return { team, destination, order: { team, stats, radius, entry, destination, arrivalArea }, patrolRadius };
  }

  deployUnit(unitId: string, team: Team, x: number, z: number): boolean {
    const plan = this.planDeployment(unitId, team, x, z);
    if (!plan) return false;
    this.pendingDeployments.push(plan.order);
    this.enterQueuedUnits();
    return true;
  }

  planMissileStrike(id: string, team: Team, x: number, z: number): MissileStrikeOrder | null {
    const card = getEffectCard(team, id);
    const destination = { x, z };
    if (this.finished || !card || !inArena(destination, this.arena)) return null;
    return { team, destination, card };
  }

  launchMissileStrike(id: string, team: Team, x: number, z: number): boolean {
    const order = this.planMissileStrike(id, team, x, z);
    const base = this.findMainBase(team);
    if (!order || !base) return false;
    const offset = Math.sqrt(Math.random()) * order.card.maxDeviation;
    const angle = Math.random() * Math.PI * 2;
    const impact = clampToArena({ x: x + offset * Math.cos(angle), z: z + offset * Math.sin(angle) }, 0, this.arena);
    const entry = new THREE.Vector3(x, 0, base.pos.z);
    const missile = new MissileStrike(entry, new THREE.Vector3(impact.x, this.terrain.heightAt(impact.x, impact.z), impact.z), order.card);
    this.scene.add(missile.mesh);
    this.missileStrikes.push({ order: { ...order, destination: impact }, missile });
    return true;
  }

  private enterQueuedUnits(): void {
    let index = 0;
    while (index < this.pendingDeployments.length) {
      const order = this.pendingDeployments[index];
      if (this.units.some((unit) => unit.alive() && unit.pos.y === order.stats.flightAltitude && overlaps(order.entry, order.radius, unit))) {
        index++;
        continue;
      }
      this.pendingDeployments.splice(index, 1);
      this.spawnUnit(order);
    }
  }

  private spawnUnit({ team, stats, radius, entry, destination, arrivalArea }: DeploymentOrder): void {
    const infantry = pieceFamily(stats.model) === 'infantry';
    const mesh = buildUnitModel(stats.model, team);
    mesh.scale.setScalar(stats.scale * BATTLE_MODEL_SCALE * (infantry ? INFANTRY_MODEL_SCALE : 1));
    const unit = new Unit(`u${this.nextId++}`, team, stats, radius, mesh, entry, destination, this.arena, arrivalArea);
    this.placeUnitMesh(unit);
    if (unit.flying) {
      this.fog.renderAboveFog(mesh);
      if (!unit.patrolCenter) this.aircraftRotors.set(unit, { main: mesh.getObjectByName(MAIN_ROTOR_NAME), tail: mesh.getObjectByName(TAIL_ROTOR_NAME) });
    } else if (infantry) {
      this.infantryMotions.set(unit, new InfantryMotion(mesh));
    }
    this.scene.add(mesh);
    this.units.push(unit);
    mesh.visible = team === this.playerTeam || this.inVision(this.playerTeam, entry, detectionMultiplier(stats.model));
    this.events.emit('unit-spawned', unit);
  }

  private placeUnitMesh(unit: Unit): void {
    unit.mesh.position.copy(unit.pos);
    if (!unit.flying) unit.mesh.position.y += this.terrain.heightAt(unit.pos.x, unit.pos.z);
  }

  setPlayerTeam(team: Team): void {
    this.playerTeam = team;
    for (const tower of this.towers) tower.mesh.faceViewer(team);
    this.updateVisibility();
  }

  private inVision(team: Team, point: GroundPoint, multiplier = 1): boolean {
    return this.vision[team].some((circle) => groundDistanceSquared(circle, point) <= (circle.radius * multiplier) ** 2);
  }

  animateEnvironment(dt: number): void {
    this.environmentTime += dt;
    this.fog.animate(dt);
    const flagFrame = Math.floor(this.environmentTime * 30);
    if (flagFrame !== this.flagFrame) {
      this.flagFrame = flagFrame;
      for (const tower of this.towers) tower.mesh.wave(this.environmentTime);
    }
    for (const [unit, { main, tail }] of this.aircraftRotors) {
      if (!unit.mesh.visible) continue;
      if (main) main.rotation.y -= dt * 23;
      if (tail) tail.rotation.x += dt * 40;
      unit.mesh.position.y = unit.pos.y + Math.sin(this.environmentTime * 3.4 + unit.pos.x * 0.15) * 0.08;
    }
    if (this.finished) {
      this.updateProjectiles(dt, this.projectiles.length, false);
      this.updateMissileStrikes(dt, false);
    }
  }

  // ---------- 更新 ----------
  update(dt: number): void {
    if (this.finished) return;
    // 统一推进保护计时，保证被攻击时的结果与单位更新顺序无关。
    for (const unit of this.units) unit.advanceSpawnProtection(dt);
    this.updateTargets();
    const inFlightCount = this.projectiles.length;
    const fightingSites = this.updateUnits(dt);
    this.updateProjectiles(dt, inFlightCount);
    this.updateMissileStrikes(dt);
    this.resolveBaseDestruction();
    if (!this.finished) this.updateOccupations(dt, fightingSites);
    this.cleanupDead();
    if (!this.finished) this.enterQueuedUnits();
    // Use one visibility snapshot for a combat step, then publish the settled positions to the HUD and AI.
    this.updateVisibility(dt);
  }

  /**
   * 视野/迷雾：
   * - 每一方共享己方棋子和据点的圆形视野
   * - 对手单位在玩家视野外时隐藏
   * - 迷雾层渲染玩家方视野
   */
  private updateVisibility(dt?: number): void {
    this.vision.ally.length = 0;
    this.vision.enemy.length = 0;
    this.visibleEnemies.ally.clear();
    this.visibleEnemies.enemy.clear();
    const maxVisionRange = Math.hypot(this.arena.width, this.arena.depth);
    const addVision = (team: Team, { x, z }: GroundPoint, range: number) => {
      this.vision[team].push({ x, z, radius: Math.min(range, maxVisionRange) });
    };
    for (const t of this.towers) {
      if (!t.alive() || !t.team) continue;
      addVision(t.team, t.pos, t.isMainBase ? this.arena.baseVision : TOWN_VISION_RADIUS);
    }
    const towns = this.towers.filter((site) => !site.isMainBase && site.alive());
    for (const u of this.units) {
      if (!u.alive()) continue;
      const town = u.stats.visionRange < OCCUPY.largeTownEngageDistance
        ? towns.find((site) => groundDistanceSquared(u.pos, site.pos) <= site.occupyRadius ** 2)
        : undefined;
      addVision(u.team, u.pos, Math.max(u.stats.visionRange, town?.townEngageDistance ?? 0));
    }
    // 迷雾渲染（玩家方视野）
    this.fog.update(this.vision[this.playerTeam], dt);
    // 隐身只缩小敌机的探测范围，战场迷雾仍使用完整视野。
    for (const u of this.units) {
      const observer = u.team === 'ally' ? 'enemy' : 'ally';
      const visible = u.alive() && this.inVision(observer, u.pos, detectionMultiplier(u.stats.model));
      if (visible) this.visibleEnemies[observer].add(u);
      u.mesh.visible = u.team === this.playerTeam || visible;
    }
  }

  /** 交火或争夺会清空当前阶段的计时，已经完成的归属转换保留。 */
  private updateOccupations(dt: number, fightingSites: ReadonlyMap<Tower, TownCombat>): void {
    for (const tower of this.towers) {
      if (tower.isMainBase || !tower.alive()) continue;
      const adjacentUnits = this.units.filter(
        (u) => u.alive() && !u.flying && groundDistanceSquared(u.pos, tower.pos) <= tower.occupyRadius ** 2,
      );
      const candidates = adjacentUnits.filter((u) => !u.isDeploying && u.team !== tower.team);
      const nonAirDefense = candidates.filter((u) => !u.stats.airDefense);
      const occupiers = nonAirDefense.length ? nonAirDefense : candidates;
      const attacker = occupiers[0];
      if (!attacker || adjacentUnits.some((u) => u.team !== attacker.team)) {
        tower.resetOccupation();
        continue;
      }

      const combat = fightingSites.get(tower);
      if (combat && (combat.groundFight || occupiers.some((u) => combat.nearbyParticipants.has(u.id)))) {
        tower.resetOccupation();
        continue;
      }

      const transition = tower.advanceOccupation(attacker.team, dt);
      if (!transition) continue;
      if (transition === 'neutralized') {
        this.events.emit('town-neutralized', tower);
        continue;
      }

      this.events.emit('town-captured', tower);
    }
  }

  private damageSite(site: Tower, damage: number): void {
    if (!site.alive()) return;
    site.hp = Math.max(0, site.hp - damage);
    if (site.mesh instanceof MainCampModel) site.mesh.setHealth(site.hp / site.maxHp);
  }

  private resolveBaseDestruction(): void {
    const destroyed = this.towers.filter((site) => site.isMainBase && !site.alive());
    if (destroyed.length === 0) return;
    // 同一战斗帧内的所有命中先结算，双方主基地同时被摧毁算平局。
    const winner = destroyed.length > 1 ? null : destroyed[0].team === 'ally' ? 'enemy' : 'ally';
    this.finishMatch({ winner, reason: 'main-base-destroyed' });
  }

  private finishMatch(result: MatchResult): void {
    if (this.finished) return;
    this.finished = true;
    this.events.emit('game-over', result);
  }

  /** 与最近可见敌军比较时，城镇按实际距离选择。 */
  private updateTargets(): void {
    for (const u of this.units) {
      if (!u.alive() || u.isDeploying || u.stationary) continue;
      const visible = this.visibleEnemies[u.team];

      let bestEnemy: Unit | null = null;
      let bestEnemyD = Infinity;
      for (const o of visible) {
        if (!o.alive() || !u.canEngage(o.pos.y, o.stats)) continue;
        const d = groundDistanceSquared(u.pos, o.pos);
        if (d < bestEnemyD) {
          bestEnemyD = d;
          bestEnemy = o;
        }
      }

      const chaseableEnemy = bestEnemyD <= BATTLE.maxChase ** 2 ? bestEnemy : null;
      if (u.flying) {
        const goal = chaseableEnemy ?? this.findMainBase(u.team === 'ally' ? 'enemy' : 'ally');
        u.target = goal ? this.toTarget(goal) : null;
        continue;
      }

      let rescue: Tower | null = null;
      let rescueD = Infinity;
      let nearestTown: Tower | null = null;
      let nearestTownD = Infinity;
      let nearestHostileTown: Tower | null = null;
      let nearestHostileTownD = Infinity;
      let sideTown: Tower | null = null;
      let sideTownD = Infinity;
      let enemyBase: Tower | null = null;
      let townInRange: Tower | null = null;
      let townInRangeD = Infinity;
      let engagementTown: Tower | null = null;
      const wantSide = u.stats.moveDir;
      for (const t of this.towers) {
        if (!t.alive()) continue;
        if (t.isMainBase) {
          if (t.team !== u.team) enemyBase = t;
          continue;
        }
        const d = groundDistanceSquared(u.pos, t.pos);
        const threatened = t.occupyTeam !== null && t.occupyTeam !== u.team;
        if ((t.team !== u.team || threatened) && d < nearestTownD) {
          nearestTownD = d;
          nearestTown = t;
        }
        if (t.id === u.townEngagementId) engagementTown = t;
        const enemyAtTown = bestEnemy && groundDistanceSquared(bestEnemy.pos, t.pos) <= (t.occupyRadius + 1) ** 2;
        if (d <= t.occupyRadius ** 2 && d < townInRangeD && (t.team !== u.team || threatened || enemyAtTown)) {
          townInRange = t;
          townInRangeD = d;
        }
        if (t.team === u.team) {
          if (threatened && d < rescueD) {
            rescueD = d;
            rescue = t;
          }
          continue;
        }
        if (d < nearestHostileTownD) {
          nearestHostileTownD = d;
          nearestHostileTown = t;
        }
        const onPreferredSide = (wantSide === 0 && t.pos.x < 0) || (wantSide === 1 && t.pos.x > 0);
        if (onPreferredSide && d < sideTownD) {
          sideTownD = d;
          sideTown = t;
        }
      }

      const closerTown = bestEnemy && nearestTownD <= bestEnemyD ? nearestTown : null;
      const closerEnemy = !closerTown && bestEnemyD < nearestHostileTownD ? chaseableEnemy : null;
      const contestedTown = townInRange ?? engagementTown;
      let goal: Unit | Tower | null;
      if (contestedTown) {
        // 同一城镇的敌军可能隔着建筑，优先接敌以打破双方各自停在占领圈的僵持。
        const nearbyEnemy = bestEnemyD <= contestedTown.townEngageDistance ** 2 ? chaseableEnemy : null;
        const town = contestedTown.team !== u.team || (contestedTown.occupyTeam && contestedTown.occupyTeam !== u.team)
          ? contestedTown : null;
        // 短程接敌可能跨出占领范围，保留原城镇以免在范围边缘反复切换目标。
        u.townEngagementId = nearbyEnemy || (!townInRange && town) ? contestedTown.id : null;
        goal = nearbyEnemy ?? town ?? sideTown ?? nearestHostileTown ?? enemyBase;
      } else {
        u.townEngagementId = null;
        const town = sideTown ?? nearestHostileTown;
        goal = closerTown ?? closerEnemy ?? (chaseableEnemy ? town : (rescue ?? town)) ?? enemyBase;
      }
      u.target = goal ? this.toTarget(goal) : null;
    }
  }

  private toTarget(o: Unit, attackerAltitude?: number): AttackTarget;
  private toTarget(o: Unit | Tower): UnitTarget;
  private toTarget(o: Unit | Tower, attackerAltitude = 0): UnitTarget {
    const target = { id: o.id, pos: o.pos, radius: o.radius, alive: () => o.alive() };
    if (o instanceof Unit) {
      return {
        ...target, kind: 'unit', team: o.team,
        armor: o.stats.armor,
        model: o.stats.model,
        pieceType: o.stats.pieceType,
        ignoresHitReaction: o.ignoresAirAttack(attackerAltitude),
        takeDamage: (damage) => o.takeDamage(damage, attackerAltitude),
        getHitPosition: () => o.mesh.localToWorld(new THREE.Vector3(0, 0.50, 0)),
      };
    }
    const team = o.team;
    if (o.isMainBase && team) {
      return {
        ...target, kind: 'base', team, armor: 0,
        takeDamage: (damage) => this.damageSite(o, damage),
        getHitPosition: () => o.mesh.localToWorld(new THREE.Vector3(0, 0.45, 0)),
      };
    }
    return { ...target, kind: 'town', team, occupyRadius: o.occupyRadius };
  }

  private readonly findAttackTarget = (shooter: Unit): AttackTarget | null => {
    const priority = shooter.stats.attackPriority;
    const favorsHelicopters = priority === '空' && pieceFamily(shooter.stats.model) === 'helicopter';
    const visible = this.visibleEnemies[shooter.team];
    const rangeSquared = shooter.stats.range ** 2;
    let nearest: Unit | null = null;
    let nearestDistance = Infinity;
    let preferred: Unit | null = null;
    let preferredDistance = Infinity;
    for (const unit of visible) {
      if (!unit.alive() || !shooter.canEngage(unit.pos.y, unit.stats)) continue;
      const distance = groundDistanceSquared(shooter.pos, unit.pos);
      if (distance < nearestDistance) {
        nearest = unit;
        nearestDistance = distance;
      }
      const preferredType = favorsHelicopters ? pieceFamily(unit.stats.model) === 'helicopter' : unit.stats.pieceType === priority;
      if (priority && preferredType && distance <= rangeSquared && distance < preferredDistance) {
        preferred = unit;
        preferredDistance = distance;
      }
    }
    const aim = preferred ?? nearest;
    if (aim && nearestDistance <= rangeSquared) return this.toTarget(aim, shooter.pos.y);
    if (!shooter.canEngage(0)) return null;

    // 主基地是固定目标，只有射程内没有可见敌方棋子时才会攻击它。
    const base = this.findMainBase(shooter.team === 'ally' ? 'enemy' : 'ally');
    const target = base && this.toTarget(base);
    if (target?.kind === 'base' && shooter.inAttackRange(target)) return target;
    return aim && this.toTarget(aim, shooter.pos.y);
  };

  private updateUnits(dt: number): ReadonlyMap<Tower, TownCombat> {
    const sites = this.towers.filter((tower) => tower.alive());
    const obstacles = new Map<number, Footprint[]>([[0, [...sites]]]);
    for (const unit of this.units) {
      if (!unit.alive()) continue;
      const layer = obstacles.get(unit.pos.y);
      if (layer) layer.push(unit);
      else obstacles.set(unit.pos.y, [unit]);
    }
    const towns = sites.filter((site) => !site.isMainBase);
    const fightingSites = new Map<Tower, TownCombat>();
    for (const u of this.units) {
      if (!u.alive()) continue;
      const engagement = u.update(dt, obstacles.get(u.pos.y)!, this.findAttackTarget);
      if (u.mesh.visible) {
        this.infantryMotions.get(u)?.update(Math.sqrt(groundDistanceSquared(u.pos, u.mesh.position)), dt);
      }
      this.placeUnitMesh(u);
      if (!engagement) continue;

      const { target } = engagement;
      // 射程内持续交战也阻止占领计时，避免在两次开火之间积累进度。
      for (const site of towns) {
        const radiusSquared = site.occupyRadius ** 2;
        const shooterInRange = groundDistanceSquared(u.pos, site.pos) <= radiusSquared;
        const targetInRange = groundDistanceSquared(target.pos, site.pos) <= radiusSquared;
        if (!shooterInRange && !targetInRange) continue;

        let combat = fightingSites.get(site);
        if (!combat) {
          combat = { groundFight: false, nearbyParticipants: new Set() };
          fightingSites.set(site, combat);
        }
        if (!u.flying && target.pos.y === 0) combat.groundFight = true;
        if (shooterInRange) combat.nearbyParticipants.add(u.id);
        if (targetInRange && !target.ignoresHitReaction) combat.nearbyParticipants.add(target.id);
      }
      if (engagement.fired) this.launchShot(u, target, engagement.damage);
    }
    return fightingSites;
  }

  private launchShot(shooter: Unit, target: AttackTarget, damage: number): void {
    const muzzle = shooter.mesh.getObjectByName(MUZZLE_NAME);
    const origin = shooter.mesh.position;
    const from = muzzle
      ? muzzle.getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(origin.x, origin.y + 0.5 * BATTLE_MODEL_SCALE, origin.z);
    const to = target.getHitPosition();
    const aim = new THREE.Vector3(to.x - origin.x, 0, to.z - origin.z);
    const barrel = new THREE.Vector3(from.x - origin.x, 0, from.z - origin.z);
    const reach = barrel.dot(aim);
    const limit = aim.lengthSq() * 0.84;
    // 近距离交火时收短弹道起点，避免炮弹向后飞。
    if (reach > limit) {
      from.x = origin.x + barrel.x * limit / reach;
      from.z = origin.z + barrel.z * limit / reach;
    }

    // 雾外枪口隐藏，落在可见目标上的命中特效仍会显示。
    const weapon = pieceWeapon(shooter.stats.model);
    const aircraftMissile = shooter.flying && (weapon === 'rocket' || weapon === 'airMissile');
    const shooterHeight = shooter.flying ? 0 : origin.y - shooter.pos.y;
    const targetHeight = target.pos.y === 0 ? this.terrain.heightAt(to.x, to.z) : 0;
    const shot = new Projectile(from, target, weapon, damage, shooter.mesh.visible, this.isHitVisible(target),
      (position) => this.events.emit('combat-impact', { weapon, position }), shooterHeight - targetHeight, aircraftMissile);
    this.projectiles.push(shot);
    this.scene.add(shot.mesh);
    if (shooter.mesh.visible && !aircraftMissile) this.events.emit('combat-shot', { weapon, position: from });
  }

  private isHitVisible(target: AttackTarget): boolean {
    return target.kind === 'base' || target.team === this.playerTeam ||
      this.inVision(this.playerTeam, target.pos, detectionMultiplier(target.model));
  }

  private updateProjectiles(dt: number, inFlightCount: number, applyDamage = true): void {
    if (this.projectiles.length === 0) return;
    this.projectiles = this.projectiles.filter((shot, index) => {
      if (index >= inFlightCount || !shot.update(dt, this.isHitVisible(shot.target), applyDamage && !this.finished)) return true;
      this.removeProjectile(shot);
      return false;
    });
  }

  private removeProjectile(shot: Projectile): void {
    this.scene.remove(shot.mesh);
    shot.dispose();
  }

  *visibleMissileFlights(inViewport: (position: Readonly<THREE.Vector3>) => boolean) {
    for (const shot of this.projectiles) {
      if (!shot.aircraftMissile) continue;
      const position = shot.visibleFlightPosition;
      if (position && inViewport(position)) {
        yield { key: shot, duration: shot.flightDuration, remaining: shot.flightRemaining, aircraft: true };
      }
    }
    for (const { order, missile } of this.missileStrikes) {
      const position = missile.flightPosition;
      if (missile.flightRemaining > 0 && inViewport(position) &&
          (order.team === this.playerTeam || this.inVision(this.playerTeam, position))) {
        yield { key: missile, duration: missile.flightDuration, remaining: missile.flightRemaining, aircraft: false };
      }
    }
  }

  private updateMissileStrikes(dt: number, applyDamage = true): void {
    if (this.missileStrikes.length === 0) return;
    this.missileStrikes = this.missileStrikes.filter((strike) => {
      const { order, missile } = strike;
      const { impacted, finished } = missile.update(dt);
      if (impacted && applyDamage) {
        this.applyMissileImpact(order);
        if (order.team === this.playerTeam || this.inVision(this.playerTeam, order.destination)) {
          const { x, z } = order.destination;
          this.events.emit('missile-impact', new THREE.Vector3(x, this.terrain.heightAt(x, z), z));
        }
      }
      if (finished) this.removeMissile(missile);
      return !finished;
    });
  }

  private applyMissileImpact({ card, destination }: MissileStrikeOrder): void {
    const blastRadius = MISSILE_BLAST_DIAMETER / 2;
    for (const unit of this.units) {
      if (!unit.flying && unit.alive() && groundDistanceSquared(unit.pos, destination) <= blastRadius ** 2) {
        unit.takeDamage(card.damage);
      }
    }

    for (const site of this.towers) {
      if (groundDistanceSquared(site.pos, destination) > (blastRadius + site.radius) ** 2) continue;
      this.damageSite(site, card.damage);
    }
  }

  private removeMissile(missile: MissileStrike): void {
    this.scene.remove(missile.mesh);
    missile.dispose();
  }

  private cleanupDead(): void {
    this.units = this.units.filter((u) => {
      if (u.alive()) return true;
      this.scene.remove(u.mesh);
      this.aircraftRotors.delete(u);
      this.events.emit('unit-dead', u);
      return false;
    });

    this.towers = this.towers.filter((t) => {
      if (t.alive()) return true;
      this.scene.remove(t.mesh);
      t.mesh.dispose();
      this.events.emit('tower-destroyed', t);
      return false;
    });
  }

  getTowerCount(team: Team): number {
    return this.towers.filter((tower) => tower.team === team && tower.alive()).length;
  }

  getMinimapState(team: Team): BattleMapState {
    const visible = this.visibleEnemies[team];
    const sites = this.towers.filter((site) => site.alive()).map((site) => ({
      pos: { x: site.pos.x, z: site.pos.z },
      team: site.team,
      radius: site.radius,
      occupyRadius: site.occupyRadius,
      occupyTeam: site.occupyTeam,
      isMainBase: site.isMainBase,
      isLargeTown: site.isLargeTown,
      hp: site.hp,
    }));
    const units = this.units.filter((unit) => unit.alive() && (unit.team === team || visible.has(unit))).map((unit): BattleMapState['units'][number] => ({
      pos: { x: unit.pos.x, z: unit.pos.z },
      team: unit.team,
      kind: unit.flying ? 'aircraft' : pieceFamily(unit.stats.model) === 'infantry' ? 'infantry' : 'vehicle',
      flying: unit.flying,
      altitude: unit.pos.y,
      hp: unit.hp,
      stats: unit.stats,
      destination: unit.team === team ? unit.orderedDestination : null,
    }));
    return { sites, units, vision: this.vision[team] };
  }

  getMainBasePosition(team: Team): GroundPoint | undefined {
    return this.findMainBase(team)?.pos;
  }

  setMainBaseLevel(team: Team, level: number): void {
    const mesh = this.findMainBase(team)?.mesh;
    if (mesh instanceof MainCampModel) mesh.setLevel(level);
  }

  private findMainBase(team: Team): Tower | undefined {
    return this.towers.find((site) => site.isMainBase && site.team === team && site.alive());
  }

  getElixirBonus(team: Team): number {
    let bonus = 0;
    for (const tower of this.towers) {
      if (!tower.isMainBase && tower.team === team && tower.alive()) {
        bonus += tower.isLargeTown ? ELIXIR.bonusPerLargeTown : ELIXIR.bonusPerTown;
      }
    }
    return bonus;
  }

  /** 重置对局：清空单位和弹道，重建据点。 */
  reset(arena = this.arena): void {
    this.finished = false;
    for (const u of this.units) this.scene.remove(u.mesh);
    this.aircraftRotors.clear();
    this.units = [];
    for (const t of this.towers) {
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = [];
    for (const shot of this.projectiles) this.removeProjectile(shot);
    this.projectiles = [];
    for (const { missile } of this.missileStrikes) this.removeMissile(missile);
    this.missileStrikes = [];
    this.pendingDeployments.length = 0;
    this.nextId = 1;
    if (arena !== this.arena) {
      this.arena = arena;
      this.fog.resize(arena);
    }
    this.buildArena();
    this.terrain = new ArenaTerrain(arena, this.towers);
    this.updateVisibility();
  }
}
