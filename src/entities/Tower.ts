// ============ 建筑（旗帜）实体 ============

import * as THREE from 'three';
import { OCCUPY, Team } from '../config';
import { SITE_FOOTPRINT, SiteModel } from '../models/SiteModel';

export class Tower {
  readonly id: string;
  team: Team | null;
  hp: number;
  readonly maxHp: number;
  readonly radius: number;
  readonly occupyRadius: number;
  mesh: SiteModel;
  damage: number;
  range: number;
  attackCooldown: number;
  attackTimer = 0;
  destroyed = false;

  // ---------- 占领状态 ----------
  /** 正在占领据点的队伍（null = 未在占领）。 */
  occupyTeam: Team | null = null;
  /** 当前阶段累计的连续占领时间（秒）。 */
  private occupyProgress = 0;
  /** 是否在玩家视野内，用于血条显示 */
  inVision = false;

  constructor(
    id: string,
    team: Team,
    readonly pos: THREE.Vector3,
    mesh: SiteModel,
    maxHp: number,
    damage: number,
    range: number,
    attackCooldown: number,
    readonly isMainFlag: boolean,
  ) {
    this.id = id;
    this.team = team;
    this.radius = SITE_FOOTPRINT;
    this.occupyRadius = OCCUPY.siteRadius;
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

  resetOccupation(): void {
    if (this.isMainFlag && this.team && this.occupyProgress >= OCCUPY.mainFlagGrayTime) {
      this.mesh.setCloth(this.team, false);
    }
    this.occupyTeam = null;
    this.occupyProgress = 0;
  }

  advanceOccupation(attacker: Team, dt: number): 'neutralized' | 'captured' | undefined {
    if (this.occupyTeam !== attacker) {
      this.resetOccupation();
      this.occupyTeam = attacker;
    }

    const before = this.occupyProgress;
    this.occupyProgress += dt;
    if (this.isMainFlag && this.team && before < OCCUPY.mainFlagGrayTime && this.occupyProgress >= OCCUPY.mainFlagGrayTime) {
      this.mesh.setCloth(this.team, true);
    }

    const duration = this.isMainFlag ? OCCUPY.mainFlagCaptureTime : OCCUPY.townStageTime;
    if (this.occupyProgress + 1e-9 < duration) return;
    this.occupyProgress = 0;
    this.occupyTeam = null;

    if (!this.isMainFlag && this.team) {
      this.mesh.setCloth(this.team, true);
      this.team = null;
      return 'neutralized';
    }

    this.team = attacker;
    this.mesh.setCloth(attacker, false);
    return 'captured';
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
