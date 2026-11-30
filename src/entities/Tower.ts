// ============ 建筑（旗帜）实体（格子制） ============

import * as THREE from 'three';
import { Team } from '../config';
import { Cell, cellCenter } from '../core/Grid';
import { FlagModel } from '../models/FlagModel';

export class Tower {
  readonly id: string;
  team: Team;
  hp: number;
  readonly maxHp: number;
  /** 旗帜占据的格子 */
  cell: Cell;
  pos: THREE.Vector3;
  mesh: FlagModel;
  damage: number;
  range: number;
  attackCooldown: number;
  attackTimer = 0;
  destroyed = false;

  // ---------- 占领状态 ----------
  /** 正在占领本旗的队伍（null = 未在占领） */
  occupyTeam: Team | null = null;
  /** 占领进度（秒），0 → OCCUPY.totalTime 即完成 */
  occupyProgress = 0;
  /** 当前视觉状态：'own' 原阵营色 / 'gray' 占领中灰色（避免重复刷新） */
  visualState: 'own' | 'gray' = 'own';
  /** 是否在玩家视野内，用于血条显示 */
  inVision = false;

  constructor(
    id: string,
    team: Team,
    cell: Cell,
    mesh: FlagModel,
    maxHp: number,
    damage: number,
    range: number,
    attackCooldown: number,
  ) {
    this.id = id;
    this.team = team;
    this.cell = cell;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.damage = damage;
    this.range = range;
    this.attackCooldown = attackCooldown;
    const c = cellCenter(cell.col, cell.row);
    this.pos = new THREE.Vector3(c.x, 0, c.z);
    this.mesh = mesh;
  }

  alive(): boolean {
    return this.hp > 0;
  }

  getCell(): Cell {
    return this.cell;
  }

  getPosition(): THREE.Vector3 {
    return this.pos;
  }

  update(dt: number): void {
    this.attackTimer = Math.max(0, this.attackTimer - dt);
  }

  /** 能否攻击（冷却就绪） */
  canAttack(): boolean {
    return this.attackTimer <= 0;
  }

  resetAttack(): void {
    this.attackTimer = this.attackCooldown;
  }

  destroy(): void {
    this.destroyed = true;
  }
}
