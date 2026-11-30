import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats } from '../config';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, moveOnArena } from '../core/Arena';

export type UnitTarget = Footprint & {
  id: string;
  armor: number;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
  alive: () => boolean;
} & (
  | { kind: 'unit'; team: Team }
  | { kind: 'building'; team: Team | null; occupyRadius: number; isMainFlag: boolean }
);

export type AttackTarget = Extract<UnitTarget, { kind: 'unit' }>;

interface Engagement {
  target: AttackTarget;
  fired: boolean;
}

export class Unit implements Footprint {
  hp: number;
  readonly flying: boolean;
  readonly pos: THREE.Vector3;
  target: UnitTarget | null = null;
  townEngagementId: string | null = null;
  attackTimer = 0;

  private spawnProtection = BATTLE.spawnProtection;
  private deploymentGoal: GroundPoint | null;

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
    findAttackTarget: (unit: Unit, allowOutsideRange: boolean) => AttackTarget | null,
  ): Engagement | undefined {
    this.attackTimer = Math.max(0, this.attackTimer - dt);

    if (this.deploymentGoal) {
      this.move(this.deploymentGoal, dt, obstacles);
      if (groundDistanceSquared(this.pos, this.deploymentGoal) < 1e-8) this.deploymentGoal = null;
      return;
    }

    let holdingTown = false;
    const target = this.target;
    if (target?.alive()) {
      const range = target.kind === 'unit' ? this.stats.range : target.occupyRadius;
      const distance = Math.sqrt(groundDistanceSquared(this.pos, target.pos));
      if (distance > range) {
        const stop = Math.max(range - 0.04, this.radius + target.radius + 0.01);
        const travel = Math.max(0, distance - stop) / distance;
        this.move(clampToArena({
          x: this.pos.x + (target.pos.x - this.pos.x) * travel,
          z: this.pos.z + (target.pos.z - this.pos.z) * travel,
        }, this.radius, this.arena), dt, obstacles);
      } else {
        holdingTown = target.kind === 'building' && !target.isMainFlag && target.team !== this.team;
        this.face(target.pos);
      }
    } else {
      this.target = null;
    }

    const aim = findAttackTarget(this, holdingTown);
    if (!aim) return;
    if (holdingTown) this.face(aim.pos);
    if (groundDistanceSquared(this.pos, aim.pos) > this.stats.range ** 2) return;
    if (this.attackTimer > 0) return { target: aim, fired: false };

    this.face(aim.pos);
    aim.takeDamage(this.stats.armorPen >= aim.armor ? this.stats.damage : 1);
    this.attackTimer = 1 / Math.max(0.1, this.stats.attackSpeed);
    return { target: aim, fired: true };
  }

  private face(point: GroundPoint): void {
    this.mesh.rotation.y = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
  }

  private move(goal: GroundPoint, dt: number, obstacles: readonly Footprint[]): void {
    const { x, z } = this.pos;
    // 对向接敌时选择同一侧绕障，并绕过暂时盖住接敌落点的建筑。
    moveOnArena(
      this, goal, Math.max(0.2, this.stats.speed ?? 2.2) * dt, obstacles, this.arena,
      this.target?.kind === 'unit'
        ? { waitAtBlockedGoal: false, detourSide: this.team === 'ally' ? 1 : -1 }
        : undefined,
    );
    if (this.pos.x === x && this.pos.z === z) return;
    const facing = Math.atan2(this.pos.x - x, this.pos.z - z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
