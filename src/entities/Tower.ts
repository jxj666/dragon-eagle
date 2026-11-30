// ============ 建筑（旗帜）实体 ============

import * as THREE from 'three';
import { Team } from '../config';
import { FlagModel } from '../models/FlagModel';

export class Tower {
  readonly id: string;
  team: Team;
  hp: number;
  readonly maxHp: number;
  readonly radius: number;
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
    readonly pos: THREE.Vector3,
    mesh: FlagModel,
    maxHp: number,
    damage: number,
    range: number,
    attackCooldown: number,
    readonly isMainFlag: boolean,
  ) {
    this.id = id;
    this.team = team;
    this.radius = isMainFlag ? 0.37 : 0.25;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.damage = damage;
    this.range = range;
    this.attackCooldown = attackCooldown;
    this.mesh = mesh;
  }

  alive(): boolean {
    return this.hp > 0;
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
