// ============ 弹道实体 ============

import * as THREE from 'three';

export class Projectile {
  readonly id: string;
  private from: THREE.Vector3;
  private to: THREE.Vector3;
  private speed: number;
  private damage: number;
  private targetTeamId: string; // 命中目标 id（单位或建筑）
  mesh: THREE.Mesh | null = null;
  private t = 0;
  private arcHeight: number;

  constructor(
    id: string,
    from: THREE.Vector3,
    to: THREE.Vector3,
    speed: number,
    damage: number,
    targetTeamId: string,
    color = 0xffd166,
    arcHeight = 0.6,
  ) {
    this.id = id;
    this.from = from.clone();
    this.to = to.clone();
    this.speed = speed;
    this.damage = damage;
    this.targetTeamId = targetTeamId;
    this.arcHeight = arcHeight;
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 }),
    );
    this.mesh.position.copy(this.from);
  }

  update(dt: number): boolean {
    const dist = this.from.distanceTo(this.to);
    if (dist <= 0.01) return true;
    this.t += (this.speed * dt) / dist;
    if (this.t >= 1) {
      this.t = 1;
      if (this.mesh) this.mesh.position.copy(this.to);
      return true;
    }
    const p = this.t;
    const x = this.from.x + (this.to.x - this.from.x) * p;
    const z = this.from.z + (this.to.z - this.from.z) * p;
    const y = Math.sin(p * Math.PI) * this.arcHeight;
    this.mesh!.position.set(x, y, z);
    return false;
  }

  applyDamage(): number {
    return this.damage;
  }

  /** 命中目标 id（供战斗系统查找目标） */
  getTargetId(): string {
    return this.targetTeamId;
  }
}
