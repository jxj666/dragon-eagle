import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats } from '../config';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, moveOnArena } from '../core/Arena';
import { ARTILLERY_BARREL_NAME, ARTILLERY_COMBAT_ANGLE, ARTILLERY_TRAVEL_ANGLE } from '../models/UnitModels';

type Target = Footprint & {
  id: string;
  alive: () => boolean;
};

export type AttackTarget = Target & {
  kind: 'unit' | 'base';
  team: Team;
  armor: number;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
};

export type UnitTarget = AttackTarget | (Target & { kind: 'town'; team: Team | null; occupyRadius: number });

type Engagement = { target: AttackTarget } & ({ fired: false } | { fired: true; damage: number });

export class Unit implements Footprint {
  hp: number;
  readonly flying: boolean;
  readonly pos: THREE.Vector3;
  target: UnitTarget | null = null;
  townEngagementId: string | null = null;
  attackTimer = 0;

  private spawnProtection = BATTLE.spawnProtection;
  private deploymentGoal: GroundPoint | null;
  private readonly artilleryBarrel?: THREE.Object3D;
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
    this.flying = !!stats.flying;
    this.pos = new THREE.Vector3(entry.x, 0, entry.z);
    this.deploymentGoal = groundDistanceSquared(entry, destination) === 0 ? null : destination;
    this.artilleryBarrel = mesh.getObjectByName(ARTILLERY_BARREL_NAME);
  }

  alive(): boolean {
    return this.hp > 0;
  }

  get isDeploying(): boolean {
    return this.deploymentGoal !== null;
  }

  advanceSpawnProtection(dt: number): void {
    const remaining = this.spawnProtection - dt;
    this.spawnProtection = remaining > 1e-9 ? remaining : 0;
  }

  takeDamage(damage: number): void {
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

    const aim = findAttackTarget(this);
    const duration = this.stats.deploymentTime;
    if (duration > 0) {
      if (this.updateCombatPosture(aim, dt, duration)) {
        if (aim) this.face(aim.pos);
        if (this.combatProgress === duration) return this.attack(aim);
        return;
      }
    } else if (aim && this.inAttackRange(aim)) {
      this.face(aim.pos);
      return this.attack(aim);
    }

    if (this.moveToTarget(dt, obstacles) && aim) this.face(aim.pos);
  }

  /** 正在架设、射击或收起时暂停行进，直到转换完成。 */
  private updateCombatPosture(enemy: AttackTarget | null, dt: number, duration: number): boolean {
    if (enemy && (this.wasCombatReady || this.inAttackRange(enemy))) {
      const next = this.combatProgress + dt;
      this.setCombatProgress(next + 1e-9 >= duration ? duration : next, duration);
      if (this.combatProgress === duration) this.wasCombatReady = true;
      return true;
    }
    if (this.combatProgress === 0) return false;

    const next = this.combatProgress - dt;
    this.setCombatProgress(next <= 1e-9 ? 0 : next, duration);
    if (this.combatProgress === 0) this.wasCombatReady = false;
    return true;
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
    return groundDistanceSquared(this.pos, target.pos) <= this.attackReach(target) ** 2;
  }

  private attack(aim: AttackTarget | null): Engagement | undefined {
    if (!aim || !this.inAttackRange(aim)) return;
    if (this.attackTimer > 0) return { target: aim, fired: false };

    const multiplier = THREE.MathUtils.lerp(BATTLE.minPenetrationMultiplier, BATTLE.maxPenetrationMultiplier, Math.random());
    const damage = this.stats.armorPen * multiplier >= aim.armor ? this.stats.damage : 1;
    this.attackTimer = 1 / Math.max(0.1, this.stats.attackSpeed);
    return { target: aim, fired: true, damage };
  }

  private face(point: GroundPoint): void {
    this.mesh.rotation.y = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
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
