// ============ 主基地与城镇实体 ============

import * as THREE from 'three';
import { OCCUPY, Team } from '../config';
import { LARGE_TOWN_FOOTPRINT, SITE_FOOTPRINT, SiteModel } from '../models/SiteModel';

export class Tower {
  readonly id: string;
  team: Team | null;
  hp: number;
  readonly maxHp: number;
  readonly radius: number;
  readonly occupyRadius: number;
  mesh: SiteModel;

  // ---------- 占领状态 ----------
  /** 正在占领据点的队伍（null = 未在占领）。 */
  occupyTeam: Team | null = null;
  flashUntil = 0;
  /** 当前阶段累计的连续占领时间（秒）。 */
  private occupyProgress = 0;
  constructor(
    id: string,
    team: Team | null,
    readonly pos: THREE.Vector3,
    mesh: SiteModel,
    maxHp: number,
    readonly isMainBase: boolean,
    readonly isLargeTown = false,
  ) {
    this.id = id;
    this.team = team;
    this.radius = isLargeTown ? LARGE_TOWN_FOOTPRINT : SITE_FOOTPRINT;
    this.occupyRadius = isMainBase ? 0 : isLargeTown ? OCCUPY.largeTownRadius : OCCUPY.siteRadius;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.mesh = mesh;
  }

  alive(): boolean {
    return this.hp > 0;
  }

  get townEngageDistance(): number {
    return this.isLargeTown ? OCCUPY.largeTownEngageDistance : OCCUPY.townEngageDistance;
  }

  resetOccupation(): void {
    this.occupyTeam = null;
    this.occupyProgress = 0;
  }

  advanceOccupation(attacker: Team, dt: number, time: number): 'neutralized' | 'captured' | undefined {
    if (this.isMainBase) return;
    if (this.occupyTeam !== attacker) {
      this.resetOccupation();
      this.occupyTeam = attacker;
    }

    this.occupyProgress += dt;
    if (this.occupyProgress + 1e-9 < OCCUPY.townStageTime) return;
    this.occupyProgress = 0;
    this.occupyTeam = null;
    this.flashUntil = time + 2.4;

    if (this.team) {
      this.mesh.setCloth(this.team, true);
      this.team = null;
      return 'neutralized';
    }

    this.team = attacker;
    this.mesh.setCloth(attacker, false);
    return 'captured';
  }
}
