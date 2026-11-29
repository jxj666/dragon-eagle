// ============ 单位实体（格子制） ============
// 每单位占据一个格子，逐格移动，一格只能有一个单位。

import * as THREE from 'three';
import { Team, UnitStats } from '../config';
import { Grid, Cell, cellCenter, walkable } from '../core/Grid';

export interface UnitTarget {
  id: string;
  kind: 'unit' | 'building';
  team: Team;
  hp: number;
  armor: number;
  getCell: () => Cell;
  alive: () => boolean;
}

export class Unit {
  readonly id: string;
  team: Team;
  stats: UnitStats;
  hp: number;
  flying: boolean;
  mesh: THREE.Group;

  /** 当前逻辑格（占用即在此格） */
  cell: Cell;
  /** 视觉位置（格中心，或在两格间平滑插值） */
  pos: THREE.Vector3;

  target: UnitTarget | null = null;
  attackTimer = 0;

  private grid: Grid;
  private path: Cell[] = [];
  private moveTimer = 0; // 当前一格移动的剩余时间
  private moveDuration = 0;
  private moveFrom: THREE.Vector3 = new THREE.Vector3();
  private moveTo: THREE.Vector3 = new THREE.Vector3();
  private repathTimer = 0;

  constructor(id: string, team: Team, stats: UnitStats, cell: Cell, mesh: THREE.Group, grid: Grid) {
    this.id = id;
    this.team = team;
    this.stats = stats;
    this.hp = stats.hp;
    this.cell = cell;
    this.mesh = mesh;
    this.grid = grid;
    this.flying = !!stats.flying;
    const c = cellCenter(cell.col, cell.row);
    this.pos = new THREE.Vector3(c.x, 0, c.z);
  }

  alive(): boolean {
    return this.hp > 0;
  }

  getCell(): Cell {
    return this.cell;
  }

  setTarget(t: UnitTarget | null): void {
    // 目标未变化时保持现有路径计时，避免每帧重复 BFS
    const same = this.target !== null && t !== null && this.target.id === t.id && this.target.kind === t.kind;
    this.target = t;
    if (!same) this.repathTimer = 0;
  }

  /** 单位到目标的格子距离（欧氏，按格中心） */
  distToTarget(t: UnitTarget): number {
    const tc = t.getCell();
    const a = cellCenter(this.cell.col, this.cell.row);
    const b = cellCenter(tc.col, tc.row);
    return Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);
  }

  update(dt: number): void {
    this.attackTimer = Math.max(0, this.attackTimer - dt);
    this.repathTimer = Math.max(0, this.repathTimer - dt);

    // 目标失效
    if (this.target && !this.target.alive()) this.target = null;

    if (!this.target) {
      // 无目标也推进移动动画，避免卡在两格之间
      this.tryMove(dt);
      return;
    }

    const dist = this.distToTarget(this.target);
    // 注意：移动开始后逻辑格已切到下一格，但视觉动画可能未完成。
    // 必须等动画走完（moveTimer <= 0）才算真正到达，否则会视觉停在半路。
    const moving = this.moveTimer > 0;
    const inRange = this.target.kind === 'unit' ? dist <= this.stats.range : dist <= 1.5;

    if (inRange && !moving) {
      if (this.target.kind === 'unit') {
        // 敌军单位：射程内攻击（破甲 >= 装甲才能造成全额伤害，否则 1 点）
        if (this.attackTimer <= 0) {
          const armor = this.target.armor ?? 0;
          const dealt = this.stats.armorPen >= armor ? this.stats.damage : 1;
          this.target.hp -= dealt;
          // 攻速单位：每秒攻击次数 → 冷却 = 1/攻速 秒
          this.attackTimer = 1 / Math.max(0.1, this.stats.attackSpeed);
        }
      }
      this.lookAt(this.target.getCell());
      return;
    }

    this.tryMove(dt);
  }

  /** 逐格移动：一次一格，下一格被占用则等待 */
  private tryMove(dt: number): void {
    // 移动中：推进当前这一格
    if (this.moveTimer > 0) {
      this.moveTimer -= dt;
      const t = 1 - this.moveTimer / this.moveDuration;
      this.pos.lerpVectors(this.moveFrom, this.moveTo, Math.min(1, t));
      return;
    }

    // 路径缺失或失效 → 重算
    if (this.path.length === 0 || this.repathTimer <= 0) {
      this.repath();
      this.repathTimer = 0.4;
    }
    if (this.path.length === 0) return;

    const next = this.path[0];
    // 下一格必须可通行且未被占用
    if (!walkable(next, this.flying) || this.grid.isOccupied(next)) {
      // 被堵：稍后重算（可能绕路）
      this.repathTimer = 0;
      return;
    }

    // 正面朝向行进方向（在切换格子前计算，基于当前格 -> 目标格）
    this.lookAt(next);

    // 开始走这一格：立即切换占用
    this.grid.release(this.cell);
    this.grid.occupy(next, this.id);
    this.cell = next;
    this.path.shift();

    const c0 = cellCenter(next.col, next.row);
    this.moveFrom.set(this.pos.x, 0, this.pos.z);
    this.moveTo.set(c0.x, 0, c0.z);
    this.moveDuration = 1 / Math.max(0.2, this.stats.speed ?? 2.2);
    this.moveTimer = this.moveDuration;
  }

  private repath(): void {
    if (!this.target) return;
    this.path = this.grid.bfsPath(this.cell, this.target.getCell(), this.flying) ?? [];
  }

  private lookAt(c: Cell): void {
    const a = cellCenter(this.cell.col, this.cell.row);
    const b = cellCenter(c.col, c.row);
    this.mesh.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  }
}
