import * as THREE from 'three';
import type { AttackTarget } from './Unit';
import { MODEL_DETAIL } from '../models/ModelDetail';
import { BATTLE_MODEL_SCALE, type WeaponKind } from '../models/PieceDesign';
import { createEffectSprite, WeaponImpact } from './WeaponEffects';

const styles = {
  rifle: { color: 0xffd792, speed: 20, trail: 0.38, radius: 0.040, arc: 0, flash: 0.30, impact: 0.31, impactTime: 0.11, sparks: 4, smoke: 0, wave: 0 },
  machineGun: { color: 0xffc67b, speed: 20, trail: 0.60, radius: 0.049, arc: 0, flash: 0.41, impact: 0.43, impactTime: 0.14, sparks: 5, smoke: 0, wave: 0 },
  autocannon: { color: 0xffb364, speed: 18, trail: 0.65, radius: 0.069, arc: 0.12, flash: 0.52, impact: 0.55, impactTime: 0.18, sparks: 6, smoke: 0.44, wave: 0 },
  cannon: { color: 0xff955b, speed: 10, trail: 0.74, radius: 0.090, arc: 0.27, flash: 0.74, impact: 0.85, impactTime: 0.24, sparks: 8, smoke: 0.90, wave: 0.78 },
  artillery: { color: 0xffa96c, speed: 14, trail: 1.0, radius: 0.095, arc: 1.5, flash: 0.8, impact: 0.9, impactTime: 0.27, sparks: 10, smoke: 1.2, wave: 1.1 },
  rocket: { color: 0xffac71, speed: 24, trail: 1.30, radius: 0.075, arc: 0.20, flash: 0.51, impact: 0.68, impactTime: 0.22, sparks: 7, smoke: 0.64, wave: 0.62 },
  airMissile: { color: 0xffdeac, speed: 34, trail: 2.2, radius: 0.075, arc: 0.38, flash: 0.45, impact: 0.78, impactTime: 0.24, sparks: 9, smoke: 0.68, wave: 0 },
};

const tracerGeometry = new THREE.SphereGeometry(1, 10 * MODEL_DETAIL, 6);
const rocketGeometry = new THREE.LatheGeometry([
  new THREE.Vector2(0, -1), new THREE.Vector2(0.86, -1),
  new THREE.Vector2(1, -0.74), new THREE.Vector2(1, 0.52), new THREE.Vector2(0, 1),
], 8 * MODEL_DETAIL);
const up = new THREE.Vector3(0, 1, 0);

/** 弹体跟随目标的位置，在进入命中特效的同一帧结算伤害。 */
export class Projectile {
  readonly mesh = new THREE.Group();
  private readonly style: (typeof styles)[WeaponKind];
  private readonly usesMissileModel: boolean;
  private readonly tracer: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly tip: THREE.Sprite;
  private readonly muzzle: THREE.Sprite;
  private readonly exhaustSmoke?: THREE.Sprite;
  private readonly impact: WeaponImpact;
  readonly flightDuration: number;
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
    private readonly onImpact?: (position: THREE.Vector3) => void,
    terrainHeightCorrection = 0,
    readonly aircraftMissile = false,
  ) {
    this.style = styles[kind];
    this.usesMissileModel = kind === 'rocket' || kind === 'airMissile';
    this.to = target.getHitPosition();
    this.path.subVectors(this.to, from);
    // The visible trajectory follows the models, while hit timing uses logical altitudes.
    const distance = Math.hypot(this.path.x, this.path.y + terrainHeightCorrection, this.path.z);
    this.flightDuration = Math.max(0.09, distance / this.style.speed);
    this.tracer = new THREE.Mesh(this.usesMissileModel ? rocketGeometry : tracerGeometry, new THREE.MeshBasicMaterial({
      color: this.usesMissileModel ? 0xe8e4d0 : this.style.color,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }));
    this.tip = createEffectSprite(this.style.color);
    this.muzzle = createEffectSprite(0xffe5ac, 'flash');
    this.impact = new WeaponImpact(this.style);
    this.mesh.add(this.tracer, this.tip, this.muzzle, this.impact);
    if (this.usesMissileModel) {
      this.exhaustSmoke = createEffectSprite(0xa3a39a, 'smoke');
      this.mesh.add(this.exhaustSmoke);
    }
    this.update(0, targetVisible);
  }

  get flightRemaining(): number {
    return Math.max(0, this.flightDuration - this.elapsed);
  }

  get visibleFlightPosition(): Readonly<THREE.Vector3> | undefined {
    return this.tracer.visible ? this.head : undefined;
  }

  update(dt: number, targetVisible: boolean, applyDamage = true): boolean {
    const wasTraveling = this.elapsed < this.flightDuration;
    const targetAlive = this.target.alive();
    if (wasTraveling && targetAlive) {
      this.to.copy(this.target.getHitPosition());
      this.path.subVectors(this.to, this.from);
    }
    this.elapsed += dt;
    const progress = Math.min(1, this.elapsed / this.flightDuration);
    const traveling = progress < 1;
    this.tracer.visible = traveling && this.showLaunch && targetVisible;
    this.tip.visible = this.tracer.visible;
    const muzzleProgress = this.elapsed / 0.095;
    this.muzzle.visible = traveling && this.showLaunch && targetVisible && muzzleProgress < 1;
    this.impact.visible = !traveling && targetVisible;
    if (this.exhaustSmoke) this.exhaustSmoke.visible = this.tracer.visible;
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
        this.tracer.scale.set(radius, radius * 3, radius).multiplyScalar(BATTLE_MODEL_SCALE);
        this.tip.position.copy(this.head).lerp(this.tail, 0.35);
        this.tip.scale.setScalar(radius * 8);
        if (this.exhaustSmoke) {
          this.exhaustSmoke.position.copy(this.head).lerp(this.tail, 0.85);
          this.exhaustSmoke.scale.setScalar(radius * (4.5 + progress * 2.5));
          this.exhaustSmoke.material.opacity = 0.30;
        }
      } else {
        this.tracer.position.copy(this.head).lerp(this.tail, 0.5);
        this.tracer.scale.set(radius, Math.max(radius, length / 2), radius);
        this.tip.position.copy(this.head);
        this.tip.scale.setScalar(radius * 5.5);
      }
      if (this.muzzle.visible) {
        this.muzzle.position.copy(this.from);
        this.muzzle.scale.setScalar(this.style.flash * (0.63 + muzzleProgress * 0.77));
        this.muzzle.material.opacity = (1 - muzzleProgress) ** 1.45;
      }
    } else {
      if (wasTraveling && targetAlive && applyDamage) {
        this.target.takeDamage(this.damage);
        if (targetVisible) this.onImpact?.(this.to.clone());
      }
      const fade = (this.elapsed - this.flightDuration) / this.style.impactTime;
      if (fade >= 1) return true;
      if (this.impact.visible) this.impact.update(this.to, fade, this.target.pos.y === 0);
    }
    return false;
  }

  dispose(): void {
    this.tracer.material.dispose();
    this.tip.material.dispose();
    this.muzzle.material.dispose();
    this.exhaustSmoke?.material.dispose();
    this.impact.dispose();
  }

  private pointAt(progress: number, result: THREE.Vector3): void {
    result.copy(this.from).addScaledVector(this.path, progress);
    result.y += Math.sin(progress * Math.PI) * this.style.arc;
  }
}
