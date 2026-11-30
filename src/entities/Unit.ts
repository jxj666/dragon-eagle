import * as THREE from 'three';
import { ArenaMap, BATTLE, OCCUPY, Team, UnitStats } from '../config';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, moveOnArena } from '../core/Arena';

export interface UnitTarget extends Footprint {
  id: string;
  kind: 'unit' | 'building';
  team: Team;
  armor: number;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
  alive: () => boolean;
}

export class Unit implements Footprint {
  hp: number;
  readonly flying: boolean;
  readonly pos: THREE.Vector3;
  target: UnitTarget | null = null;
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

  update(dt: number, obstacles: readonly Footprint[], findPreferredTarget: (unit: Unit) => UnitTarget | null): UnitTarget | undefined {
    this.attackTimer = Math.max(0, this.attackTimer - dt);

    if (this.deploymentGoal) {
      this.move(this.deploymentGoal, dt, obstacles);
      if (groundDistanceSquared(this.pos, this.deploymentGoal) < 1e-8) this.deploymentGoal = null;
      return;
    }

    const target = this.target;
    if (!target?.alive()) {
      this.target = null;
      return;
    }

    const range = target.kind === 'unit' ? this.stats.range : OCCUPY.radius;
    const distance = Math.sqrt(groundDistanceSquared(this.pos, target.pos));
    if (distance > range) {
      const stop = Math.max(range - 0.04, this.radius + target.radius + 0.01);
      const travel = Math.max(0, distance - stop) / distance;
      this.move(clampToArena({
        x: this.pos.x + (target.pos.x - this.pos.x) * travel,
        z: this.pos.z + (target.pos.z - this.pos.z) * travel,
      }, this.radius, this.arena), dt, obstacles);
      return;
    }

    const aim = target.kind === 'unit' ? findPreferredTarget(this) ?? target : target;
    this.mesh.rotation.y = Math.atan2(aim.pos.x - this.pos.x, aim.pos.z - this.pos.z);
    if (aim.kind === 'unit' && this.attackTimer <= 0) {
      aim.takeDamage(this.stats.armorPen >= aim.armor ? this.stats.damage : 1);
      this.attackTimer = 1 / Math.max(0.1, this.stats.attackSpeed);
      return aim;
    }
    return undefined;
  }

  private move(goal: GroundPoint, dt: number, obstacles: readonly Footprint[]): void {
    const { x, z } = this.pos;
    moveOnArena(this, goal, Math.max(0.2, this.stats.speed ?? 2.2) * dt, obstacles, this.arena);
    if (this.pos.x === x && this.pos.z === z) return;
    const facing = Math.atan2(this.pos.x - x, this.pos.z - z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
