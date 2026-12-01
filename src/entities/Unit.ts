import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats } from '../config';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, moveOnArena } from '../core/Arena';
import { isSniperInfantry, isStationaryUnit } from '../models/PieceDesign';
import { AIR_DEFENSE_TURRET_NAME, ARTILLERY_BARREL_NAME, ARTILLERY_COMBAT_ANGLE, ARTILLERY_TRAVEL_ANGLE } from '../models/UnitModels';

type Target = Footprint & {
  id: string;
  alive: () => boolean;
};

export type AttackTarget = Target & {
  kind: 'unit' | 'base';
  pos: THREE.Vector3;
  team: Team;
  armor: number;
  pieceType?: string;
  ignoresHitReaction?: boolean;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
};

export type UnitTarget = AttackTarget | (Target & { kind: 'town'; team: Team | null; occupyRadius: number });

type Engagement = { target: AttackTarget } & ({ fired: false } | { fired: true; damage: number });

export class Unit implements Footprint {
  hp: number;
  readonly flying: boolean;
  readonly stationary: boolean;
  readonly pos: THREE.Vector3;
  target: UnitTarget | null = null;
  townEngagementId: string | null = null;
  attackTimer = 0;

  private spawnProtection = BATTLE.spawnProtection;
  private deploymentGoal: GroundPoint | null;
  private readonly artilleryBarrel?: THREE.Object3D;
  private readonly airDefenseTurret?: THREE.Object3D;
  private combatProgress = 0;
  private wasCombatReady = false;

  constructor(
    readonly id: string,
    readonly team: Team,
    readonly stats: UnitStats,
    readonly radius: number,
    readonly mesh: THREE.Group,
    entry: GroundPoint,
    destination: GroundPoint,
    private readonly arena: ArenaMap,
  ) {
    this.hp = stats.hp;
    this.flying = stats.flightAltitude > 0;
    this.stationary = isStationaryUnit(stats);
    this.pos = new THREE.Vector3(entry.x, stats.flightAltitude, entry.z);
    this.deploymentGoal = groundDistanceSquared(entry, destination) === 0 ? null : destination;
    this.artilleryBarrel = mesh.getObjectByName(ARTILLERY_BARREL_NAME);
    this.airDefenseTurret = stats.airDefense ? mesh.getObjectByName(AIR_DEFENSE_TURRET_NAME) : undefined;
  }

  alive(): boolean {
    return this.hp > 0;
  }

  get isDeploying(): boolean {
    return this.deploymentGoal !== null || (this.stationary && this.combatProgress < this.stats.deploymentTime);
  }

  advanceSpawnProtection(dt: number): void {
    const remaining = this.spawnProtection - dt;
    this.spawnProtection = remaining > 1e-9 ? remaining : 0;
  }

  takeDamage(damage: number, attackerAltitude = 0): void {
    // 驻留棋子和无法还击空中攻击者的地面棋子继续向部署点行军。
    if (!this.stationary && !this.ignoresAirAttack(attackerAltitude)) this.deploymentGoal = null;
    if (this.spawnProtection === 0) this.hp -= damage;
  }

  update(
    dt: number,
    obstacles: readonly Footprint[],
    findAttackTarget: (unit: Unit) => AttackTarget | null,
  ): Engagement | undefined {
    this.attackTimer = Math.max(0, this.attackTimer - dt);

    if (this.deploymentGoal) {
      this.move(this.deploymentGoal, dt, obstacles);
      if (groundDistanceSquared(this.pos, this.deploymentGoal) < 1e-8) this.deploymentGoal = null;
      return;
    }

    const duration = this.stats.deploymentTime;
    if (this.stationary && this.combatProgress < duration) {
      this.advanceCombatSetup(dt, duration);
      if (this.combatProgress < duration) return;
    }

    const aim = findAttackTarget(this);
    if (!this.stationary && duration > 0) {
      if (this.updateCombatPosture(aim, dt, duration)) {
        if (aim) this.face(aim.pos);
        if (this.combatProgress === duration) return this.attack(aim);
        return;
      }
    } else if (aim && this.inAttackRange(aim)) {
      this.face(aim.pos);
      return this.attack(aim);
    }

    if (!this.stationary && this.moveToTarget(dt, obstacles) && aim) this.face(aim.pos);
  }

  /** 正在架设、射击或收起时暂停行进，直到转换完成。 */
  private updateCombatPosture(enemy: AttackTarget | null, dt: number, duration: number): boolean {
    if (enemy && (this.wasCombatReady || this.inAttackRange(enemy))) {
      this.advanceCombatSetup(dt, duration);
      if (this.combatProgress === duration) this.wasCombatReady = true;
      return true;
    }
    if (this.combatProgress === 0) return false;

    const next = this.combatProgress - dt;
    this.setCombatProgress(next <= 1e-9 ? 0 : next, duration);
    if (this.combatProgress === 0) this.wasCombatReady = false;
    return true;
  }

  private advanceCombatSetup(dt: number, duration: number): void {
    const next = this.combatProgress + dt;
    this.setCombatProgress(next + 1e-9 >= duration ? duration : next, duration);
  }

  private setCombatProgress(progress: number, duration: number): void {
    this.combatProgress = progress;
    if (this.artilleryBarrel) {
      this.artilleryBarrel.rotation.x = THREE.MathUtils.lerp(ARTILLERY_TRAVEL_ANGLE, ARTILLERY_COMBAT_ANGLE, progress / duration);
    }
  }

  /** 推进行军，返回是否已在敌方城镇内守位。 */
  private moveToTarget(dt: number, obstacles: readonly Footprint[]): boolean {
    const target = this.target;
    if (!target?.alive()) {
      this.target = null;
      return false;
    }
    const range = target.kind === 'town' ? target.occupyRadius : this.attackReach(target);
    const distance = Math.sqrt(groundDistanceSquared(this.pos, target.pos));
    if (distance <= range) {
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
    return this.canReachAltitude(target.pos.y) && groundDistanceSquared(this.pos, target.pos) <= this.attackReach(target) ** 2;
  }

  canReachAltitude(altitude: number): boolean {
    return altitude <= this.stats.maxTargetAltitude && (!this.stats.airDefense || altitude > 0);
  }

  ignoresAirAttack(altitude: number): boolean {
    return altitude > 0 && !this.flying && !this.stats.airDefense && !this.canReachAltitude(altitude);
  }

  private attack(aim: AttackTarget | null): Engagement | undefined {
    if (!aim || !this.inAttackRange(aim)) return;
    if (this.attackTimer > 0) return { target: aim, fired: false };

    const multiplier = THREE.MathUtils.lerp(BATTLE.minPenetrationMultiplier, BATTLE.maxPenetrationMultiplier, Math.random());
    const sniperHit = isSniperInfantry(this.stats.model) && aim.pieceType === '兵';
    const damage = sniperHit || this.stats.armorPen * multiplier >= aim.armor ? this.stats.damage : 1;
    this.attackTimer = 1 / Math.max(0.1, this.stats.attackSpeed);
    return { target: aim, fired: true, damage };
  }

  private face(point: GroundPoint): void {
    const direction = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
    if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = direction - this.mesh.rotation.y;
    else this.mesh.rotation.y = direction;
  }

  private move(goal: GroundPoint, dt: number, obstacles: readonly Footprint[]): void {
    const { x, z } = this.pos;
    // 对向接敌时选择同一侧绕障，并绕过暂时盖住接敌落点的建筑。
    moveOnArena(
      this, goal, Math.max(0.2, this.stats.speed ?? 2.2) * dt, obstacles, this.arena,
      !this.isDeploying && this.target && this.target.kind !== 'town'
        ? { waitAtBlockedGoal: false, detourSide: this.team === 'ally' ? 1 : -1 }
        : undefined,
    );
    if (this.pos.x === x && this.pos.z === z) return;
    const facing = Math.atan2(this.pos.x - x, this.pos.z - z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
