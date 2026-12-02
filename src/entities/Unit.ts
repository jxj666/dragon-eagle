import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats } from '../config';
import { clampToArena, findLocalDetour, Footprint, GroundPoint, groundDistanceSquared, moveOnArena, overlaps } from '../core/Arena';
import { AIRCRAFT_PATROL_RADIUS, canEngageTarget, isPatrolAircraft, isSniperInfantry, isStationaryUnit, pieceFamily, type PieceDesign } from '../models/PieceDesign';
import {
  AIR_DEFENSE_COMBAT_ANGLE, AIR_DEFENSE_INFANTRY_COMBAT_ANGLE, AIR_DEFENSE_TURRET_NAME, ARTILLERY_BARREL_NAME,
  ARTILLERY_COMBAT_ANGLE, DEPLOYMENT_WEAPON_NAME, INFANTRY_WEAPON_COMBAT_ANGLE,
} from '../models/UnitModels';

type Target = Footprint & {
  id: string;
  alive: () => boolean;
};

export type AttackTarget = Target & {
  kind: 'unit' | 'base';
  pos: THREE.Vector3;
  team: Team;
  armor: number;
  model?: PieceDesign;
  pieceType?: string;
  ignoresHitReaction?: boolean;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
};

export type UnitTarget = AttackTarget | (Target & { kind: 'town'; team: Team | null; occupyRadius: number });

type Engagement = { target: AttackTarget } & ({ fired: false } | { fired: true; damage: number });

interface NavigationProgress {
  goal: GroundPoint;
  route: GroundPoint[];
  bestDistance: number;
  stalled: number;
}

export class Unit implements Footprint {
  hp: number;
  readonly flying: boolean;
  readonly stationary: boolean;
  readonly patrolCenter: Readonly<GroundPoint> | null;
  readonly pos: THREE.Vector3;
  target: UnitTarget | null = null;
  townEngagementId: string | null = null;
  attackTimer = 0;

  private spawnProtection = BATTLE.spawnProtection;
  private deploymentGoal: GroundPoint | null;
  private bestArrivalDistance = Infinity;
  private arrivalWait = 0;
  private patrolAngle = 0;
  private readonly deploymentWeapon?: THREE.Object3D;
  private readonly travelAngle: number;
  private readonly combatAngle: number;
  private readonly airDefenseTurret?: THREE.Object3D;
  private combatProgress = 0;
  private navigation: NavigationProgress | null = null;

  constructor(
    readonly id: string,
    readonly team: Team,
    readonly stats: UnitStats,
    readonly radius: number,
    readonly mesh: THREE.Group,
    entry: GroundPoint,
    destination: GroundPoint,
    private readonly arena: ArenaMap,
    private readonly arrivalArea?: Footprint,
  ) {
    this.hp = stats.hp;
    this.flying = stats.flightAltitude > 0;
    this.stationary = isStationaryUnit(stats);
    this.pos = new THREE.Vector3(entry.x, stats.flightAltitude, entry.z);
    this.patrolCenter = isPatrolAircraft(stats.model) ? destination : null;
    if (this.patrolCenter) {
      this.patrolAngle = Math.atan2(entry.z - destination.z, entry.x - destination.x);
      this.deploymentGoal = this.patrolPosition(destination);
    } else {
      this.deploymentGoal = groundDistanceSquared(entry, destination) === 0 ? null : destination;
    }
    if (this.deploymentGoal) {
      mesh.rotation.y = Math.atan2(this.deploymentGoal.x - entry.x, this.deploymentGoal.z - entry.z);
    }
    const artilleryBarrel = mesh.getObjectByName(ARTILLERY_BARREL_NAME);
    this.deploymentWeapon = artilleryBarrel ?? mesh.getObjectByName(DEPLOYMENT_WEAPON_NAME);
    this.travelAngle = this.deploymentWeapon?.rotation.x ?? 0;
    this.airDefenseTurret = stats.airDefense ? mesh.getObjectByName(AIR_DEFENSE_TURRET_NAME) : undefined;
    this.combatAngle = artilleryBarrel ? ARTILLERY_COMBAT_ANGLE : this.airDefenseTurret ? AIR_DEFENSE_COMBAT_ANGLE
      : stats.airDefense && pieceFamily(stats.model) === 'infantry' ? AIR_DEFENSE_INFANTRY_COMBAT_ANGLE : INFANTRY_WEAPON_COMBAT_ANGLE;
    if (this.deploymentWeapon && stats.deploymentTime === 0) this.deploymentWeapon.rotation.x = this.combatAngle;
  }

  alive(): boolean {
    return this.hp > 0;
  }

  get isDeploying(): boolean {
    return this.deploymentGoal !== null || (this.stationary && !this.patrolCenter && this.combatProgress < this.stats.deploymentTime);
  }

  get orderedDestination(): Readonly<GroundPoint> | null {
    return this.deploymentGoal;
  }

  advanceSpawnProtection(dt: number): void {
    const remaining = this.spawnProtection - dt;
    this.spawnProtection = remaining > 1e-9 ? remaining : 0;
  }

  takeDamage(damage: number, attackerAltitude = 0): void {
    // 驻留棋子和无法还击空中攻击者的地面棋子继续向部署点行军。
    if (this.deploymentGoal && !this.stationary && !this.ignoresAirAttack(attackerAltitude)) {
      this.deploymentGoal = null;
      this.navigation = null;
    }
    if (this.spawnProtection === 0) this.hp -= damage;
  }

  update(
    dt: number,
    obstacles: readonly Footprint[],
    findAttackTarget: (unit: Unit) => AttackTarget | null,
  ): Engagement | undefined {
    const remainingCooldown = this.attackTimer - dt;
    const cooldownOverrun = this.attackTimer > 0 ? Math.max(0, -remainingCooldown) : 0;
    this.attackTimer = remainingCooldown > 1e-9 ? remainingCooldown : 0;

    if (this.patrolCenter && !this.deploymentGoal) {
      this.patrolAngle = (this.patrolAngle + this.moveSpeed * dt / AIRCRAFT_PATROL_RADIUS) % (Math.PI * 2);
      const { x, z } = this.patrolPosition(this.patrolCenter);
      this.pos.x = x;
      this.pos.z = z;
      this.mesh.rotation.set(0, -this.patrolAngle, -0.22);
      if (this.stats.damage > 0) return this.attack(findAttackTarget(this), cooldownOverrun);
      return;
    }

    const duration = this.stats.deploymentTime;
    if (this.stationary && !this.deploymentGoal && this.combatProgress < duration) {
      this.advanceCombatSetup(dt, duration);
      if (this.combatProgress < duration) return;
    }

    const aim = !this.deploymentGoal || (this.stats.airDefense && !this.stationary) ? findAttackTarget(this) : null;
    if (!this.stationary && duration > 0) {
      if (this.updateCombatPosture(aim, dt, duration)) {
        if (aim) this.face(aim.pos);
        if (this.combatProgress === duration) return this.attack(aim, cooldownOverrun);
        return;
      }
    } else if (aim && this.inAttackRange(aim)) {
      this.face(aim.pos);
      return this.attack(aim, cooldownOverrun);
    }

    if (this.deploymentGoal) {
      if (this.patrolCenter) this.flyToDeployment(this.deploymentGoal, dt);
      else this.move(this.deploymentGoal, dt, obstacles);
      const distance = groundDistanceSquared(this.pos, this.deploymentGoal);
      if (distance < 1e-8 || this.settledNearSite(distance, dt)) {
        this.deploymentGoal = null;
        this.navigation = null;
      }
      return;
    }

    if (!this.stationary && this.moveToTarget(dt, obstacles) && aim) this.face(aim.pos);
  }

  /** 进到据点外侧后，落点受阻的棋子可以就近结束部署。 */
  private settledNearSite(distance: number, dt: number): boolean {
    const area = this.arrivalArea;
    if (!area) return false;
    if (groundDistanceSquared(this.pos, area.pos) > area.radius ** 2) {
      this.bestArrivalDistance = Infinity;
      this.arrivalWait = 0;
      return false;
    }
    if (distance < this.bestArrivalDistance - 0.0025) {
      this.bestArrivalDistance = distance;
      this.arrivalWait = 0;
    } else {
      this.arrivalWait += dt;
    }
    return this.arrivalWait >= 1;
  }

  /** 正在架设、射击或收起时暂停行进，直到转换完成。 */
  private updateCombatPosture(enemy: AttackTarget | null, dt: number, duration: number): boolean {
    if (enemy && this.inAttackRange(enemy)) {
      this.advanceCombatSetup(dt, duration);
      return true;
    }
    if (this.combatProgress === 0) return false;

    const next = this.combatProgress - dt;
    this.setCombatProgress(next <= 1e-9 ? 0 : next, duration);
    if (this.combatProgress === 0 && this.airDefenseTurret) this.airDefenseTurret.rotation.y = 0;
    return true;
  }

  private advanceCombatSetup(dt: number, duration: number): void {
    const next = this.combatProgress + dt;
    this.setCombatProgress(next + 1e-9 >= duration ? duration : next, duration);
  }

  private setCombatProgress(progress: number, duration: number): void {
    this.combatProgress = progress;
    if (this.deploymentWeapon) {
      this.deploymentWeapon.rotation.x = THREE.MathUtils.lerp(this.travelAngle, this.combatAngle, progress / duration);
    }
  }

  /** 推进行军，返回是否已在敌方城镇内守位。 */
  private moveToTarget(dt: number, obstacles: readonly Footprint[]): boolean {
    const target = this.target;
    if (!target?.alive()) {
      this.target = null;
      this.navigation = null;
      return false;
    }
    const range = target.kind === 'town' ? target.occupyRadius : this.attackReach(target);
    const distance = Math.sqrt(groundDistanceSquared(this.pos, target.pos));
    if (distance <= range) {
      this.navigation = null;
      this.face(target.pos);
      return target.kind === 'town' && target.team !== this.team;
    }
    const stop = Math.max(range - 0.04, this.radius + target.radius + 0.01);
    const travel = Math.max(0, distance - stop) / distance;
    this.move(clampToArena({
      x: this.pos.x + (target.pos.x - this.pos.x) * travel,
      z: this.pos.z + (target.pos.z - this.pos.z) * travel,
    }, this.radius, this.arena), dt, obstacles);
    return false;
  }

  private attackReach(target: AttackTarget): number {
    return this.stats.range + (target.kind === 'base' ? target.radius : 0);
  }

  inAttackRange(target: AttackTarget): boolean {
    return this.canEngage(target.pos.y, target) && groundDistanceSquared(this.pos, target.pos) <= this.attackReach(target) ** 2;
  }

  canEngage(altitude: number, target?: Pick<AttackTarget, 'model' | 'pieceType'>): boolean {
    return canEngageTarget(this.stats, altitude, target);
  }

  ignoresAirAttack(altitude: number): boolean {
    return altitude > 0 && !this.flying && !this.stats.airDefense && !this.canEngage(altitude);
  }

  private attack(aim: AttackTarget | null, cooldownOverrun: number): Engagement | undefined {
    if (!aim || !this.inAttackRange(aim)) return;
    this.navigation = null;
    if (this.attackTimer > 0) return { target: aim, fired: false };

    const multiplier = THREE.MathUtils.lerp(BATTLE.minPenetrationMultiplier, BATTLE.maxPenetrationMultiplier, Math.random());
    const sniperHit = isSniperInfantry(this.stats.model) && aim.pieceType === '兵';
    const damage = sniperHit || this.stats.armorPen * multiplier >= aim.armor ? this.stats.damage : 1;
    this.attackTimer = Math.max(0, 1 / Math.max(0.1, this.stats.attackSpeed) - cooldownOverrun);
    return { target: aim, fired: true, damage };
  }

  private face(point: GroundPoint): void {
    const direction = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
    if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = direction - this.mesh.rotation.y;
    else this.mesh.rotation.y = direction;
  }

  private patrolPosition(center: GroundPoint): GroundPoint {
    return {
      x: center.x + Math.cos(this.patrolAngle) * AIRCRAFT_PATROL_RADIUS,
      z: center.z + Math.sin(this.patrolAngle) * AIRCRAFT_PATROL_RADIUS,
    };
  }

  private get moveSpeed(): number {
    return Math.max(0.2, this.stats.speed ?? 2.2);
  }

  private flyToDeployment(goal: GroundPoint, dt: number): void {
    const dx = goal.x - this.pos.x;
    const dz = goal.z - this.pos.z;
    const distance = Math.hypot(dx, dz);
    const step = this.moveSpeed * dt;
    if (distance <= step) {
      this.pos.x = goal.x;
      this.pos.z = goal.z;
      return;
    }
    this.pos.x += dx * step / distance;
    this.pos.z += dz * step / distance;
    this.face(goal);
  }

  private move(goal: GroundPoint, dt: number, obstacles: readonly Footprint[]): void {
    const { x, z } = this.pos;
    if (!this.navigation || groundDistanceSquared(goal, this.navigation.goal) > 1) {
      this.navigation = { goal, route: [], bestDistance: Infinity, stalled: 0 };
    }
    const navigation = this.navigation;
    const waypoint = navigation.route[0];
    const destination = waypoint ?? goal;
    const approachingCombat = !this.isDeploying && this.target && this.target.kind !== 'town';
    // 对向接敌时选择同一侧绕障，并绕过暂时盖住接敌落点的建筑。
    moveOnArena(
      this, destination, this.moveSpeed * dt, obstacles, this.arena,
      { waitAtBlockedGoal: !approachingCombat, detourSide: approachingCombat && this.team === 'enemy' ? -1 : 1 },
    );
    const distance = Math.sqrt(groundDistanceSquared(this.pos, destination));
    if (waypoint && distance < 1e-4) {
      navigation.route.shift();
      navigation.bestDistance = Infinity;
      navigation.stalled = 0;
    } else if (distance < navigation.bestDistance - 0.04) {
      navigation.bestDistance = distance;
      navigation.stalled = 0;
    } else if ((navigation.stalled += dt) >= 0.8) {
      const blockedGoal = !approachingCombat && obstacles.some((o) => o !== this && overlaps(goal, this.radius, o));
      navigation.route = blockedGoal ? [] : findLocalDetour(this, goal, obstacles, this.arena);
      navigation.bestDistance = Infinity;
      navigation.stalled = 0;
    }
    if (this.pos.x === x && this.pos.z === z) return;
    const facing = Math.atan2(this.pos.x - x, this.pos.z - z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
