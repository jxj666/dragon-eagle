import * as THREE from 'three';
import type { AttackTarget } from './Unit';
import type { WeaponKind } from '../models/PieceDesign';

const styles = {
  rifle: { color: 0xffd792, speed: 20, trail: 0.38, radius: 0.040, arc: 0, flash: 0.30, impact: 0.31, impactTime: 0.11 },
  machineGun: { color: 0xffc67b, speed: 20, trail: 0.60, radius: 0.049, arc: 0, flash: 0.41, impact: 0.43, impactTime: 0.14 },
  autocannon: { color: 0xffb364, speed: 18, trail: 0.65, radius: 0.069, arc: 0.12, flash: 0.52, impact: 0.55, impactTime: 0.18 },
  cannon: { color: 0xff955b, speed: 10, trail: 0.74, radius: 0.090, arc: 0.27, flash: 0.74, impact: 0.85, impactTime: 0.24 },
  artillery: { color: 0xffa96c, speed: 14, trail: 1.0, radius: 0.095, arc: 1.5, flash: 0.8, impact: 0.9, impactTime: 0.27 },
  rocket: { color: 0xffac71, speed: 24, trail: 1.30, radius: 0.075, arc: 0.20, flash: 0.51, impact: 0.68, impactTime: 0.22 },
  airMissile: { color: 0xffdeac, speed: 34, trail: 2.2, radius: 0.075, arc: 0.38, flash: 0.45, impact: 0.78, impactTime: 0.24 },
};

const tracerGeometry = new THREE.SphereGeometry(1, 10, 6);
const rocketGeometry = new THREE.LatheGeometry([
  new THREE.Vector2(0, -1), new THREE.Vector2(0.86, -1),
  new THREE.Vector2(1, -0.74), new THREE.Vector2(1, 0.52), new THREE.Vector2(0, 1),
], 8);
const up = new THREE.Vector3(0, 1, 0);

function glowTexture(): THREE.DataTexture {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      pixels[(y * size + x) * 4 + 3] = Math.round(255 * Math.max(0, 1 - radius) ** 1.6);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const glow = glowTexture();

/** 弹体跟随目标的位置，在进入命中特效的同一帧结算伤害。 */
export class Projectile {
  readonly mesh = new THREE.Group();
  private readonly style: (typeof styles)[WeaponKind];
  private readonly usesMissileModel: boolean;
  private readonly tracer: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly tip: THREE.Sprite;
  private readonly burst: THREE.Sprite;
  private readonly flightTime: number;
  private readonly path = new THREE.Vector3();
  private readonly head = new THREE.Vector3();
  private readonly tail = new THREE.Vector3();
  private readonly direction = new THREE.Vector3();
  private readonly to: THREE.Vector3;
  private elapsed = 0;

  constructor(
    private readonly from: THREE.Vector3,
    readonly target: AttackTarget,
    kind: WeaponKind,
    private readonly damage: number,
    private readonly showLaunch: boolean,
    targetVisible: boolean,
    private readonly onImpact?: () => void,
  ) {
    this.style = styles[kind];
    this.usesMissileModel = kind === 'rocket' || kind === 'airMissile';
    this.to = target.getHitPosition();
    this.path.subVectors(this.to, from);
    this.flightTime = Math.max(0.09, this.path.length() / this.style.speed);
    this.tracer = new THREE.Mesh(this.usesMissileModel ? rocketGeometry : tracerGeometry, new THREE.MeshBasicMaterial({
      color: this.usesMissileModel ? 0xe8e4d0 : this.style.color,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }));
    this.tip = this.createGlow();
    this.burst = this.createGlow();
    this.mesh.add(this.tracer, this.tip, this.burst);
    this.update(0, targetVisible);
  }

  update(dt: number, targetVisible: boolean, applyDamage = true): boolean {
    const wasTraveling = this.elapsed < this.flightTime;
    const targetAlive = this.target.alive();
    if (wasTraveling && targetAlive) {
      this.to.copy(this.target.getHitPosition());
      this.path.subVectors(this.to, this.from);
    }
    this.elapsed += dt;
    const progress = Math.min(1, this.elapsed / this.flightTime);
    const traveling = progress < 1;
    this.tracer.visible = traveling && this.showLaunch && targetVisible;
    this.tip.visible = this.tracer.visible;
    this.burst.visible = targetVisible && (!traveling || this.showLaunch);
    if (traveling) {
      const tailShift = this.style.trail / Math.max(this.style.trail, this.path.length());
      this.pointAt(progress, this.head);
      this.pointAt(Math.max(0, progress - tailShift), this.tail);
      this.direction.subVectors(this.head, this.tail);
      const length = this.direction.length();
      if (length > 0) this.tracer.quaternion.setFromUnitVectors(up, this.direction.multiplyScalar(1 / length));
      const { radius } = this.style;
      if (this.usesMissileModel) {
        this.tracer.position.copy(this.head);
        this.tracer.scale.set(radius, radius * 3, radius);
        this.tip.position.copy(this.head).lerp(this.tail, 0.35);
        this.tip.scale.setScalar(radius * 11);
      } else {
        this.tracer.position.copy(this.head).lerp(this.tail, 0.5);
        this.tracer.scale.set(radius, Math.max(radius, length / 2), radius);
        this.tip.position.copy(this.head);
        this.tip.scale.setScalar(radius * 5.5);
      }
      this.burst.position.copy(this.from);
      this.burst.scale.setScalar(this.style.flash);
      this.burst.material.opacity = Math.max(0, 1 - this.elapsed / 0.095);
    } else {
      if (wasTraveling && targetAlive && applyDamage) {
        this.target.takeDamage(this.damage);
        if (targetVisible) this.onImpact?.();
      }
      const fade = (this.elapsed - this.flightTime) / this.style.impactTime;
      if (fade >= 1) return true;
      this.burst.position.copy(this.to);
      this.burst.scale.setScalar(this.style.impact * (0.62 + fade * 0.65));
      this.burst.material.opacity = 1 - fade;
    }
    return false;
  }

  dispose(): void {
    this.tracer.material.dispose();
    this.tip.material.dispose();
    this.burst.material.dispose();
  }

  private pointAt(progress: number, result: THREE.Vector3): void {
    result.copy(this.from).addScaledVector(this.path, progress);
    result.y += Math.sin(progress * Math.PI) * this.style.arc;
  }

  private createGlow(): THREE.Sprite {
    return new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow,
      color: this.style.color,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }));
  }
}
