import * as THREE from 'three';
import { MISSILE_BLAST_DIAMETER, type EffectCardDef, type MissileVariant } from '../data/EffectCards';
import { buildMissileModel } from '../models/MissileModel';
import { BATTLE_MODEL_SCALE } from '../models/PieceDesign';
import { createEffectSprite, WeaponImpact } from './WeaponEffects';

const styles = {
  mgm140: { lift: 14, color: 0xffc783, smoke: 0xa8a59b },
  df11: { lift: 13.5, color: 0xffa052, smoke: 0xa69b8b },
  cj1000: { lift: 2.7, color: 0xffdc9b, smoke: 0xa8a69a },
  tomahawk: { lift: 2.35, color: 0x9addff, smoke: 0xa0afb1 },
} as const;
const minFlightTime = 0.12;
const impactTime = 0.66;
const trailCount = 16;
const hotTrailCount = 3;
const up = new THREE.Vector3(0, 1, 0);
const discGeometry = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);

/** A staged game effect. The caller applies the card's effect on the impact transition. */
export class MissileStrike {
  readonly mesh = new THREE.Group();
  readonly flightDuration: number;
  private readonly missile: THREE.Group;
  private readonly style: (typeof styles)[MissileVariant];
  private readonly trail: THREE.Sprite[];
  private readonly engine: THREE.Sprite;
  private readonly trailStep: number;
  private readonly impact: WeaponImpact;
  private readonly disc: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  private readonly from: THREE.Vector3;
  private readonly target: THREE.Vector3;
  private readonly heading = new THREE.Vector3();
  private elapsed = 0;

  get flightRemaining(): number {
    return Math.max(0, this.flightDuration - this.elapsed);
  }

  get flightPosition(): Readonly<THREE.Vector3> {
    return this.missile.position;
  }

  constructor(start: THREE.Vector3, end: THREE.Vector3, private readonly card: EffectCardDef) {
    this.from = start.clone();
    this.target = end.clone();
    const groundDistance = Math.hypot(end.x - start.x, end.z - start.z);
    this.flightDuration = Math.max(minFlightTime, groundDistance / card.speed);
    this.style = styles[card.id];
    this.trailStep = 0.43 / Math.hypot(groundDistance, 4 * this.style.lift);
    this.missile = buildMissileModel(card.id);
    this.missile.scale.setScalar(0.5 * BATTLE_MODEL_SCALE);
    this.engine = createEffectSprite(0xffdb9c, 'flash');
    this.trail = Array.from({ length: trailCount }, (_, index) => {
      const puff = index < hotTrailCount ? createEffectSprite(0xffc58c) : createEffectSprite(this.style.smoke, 'smoke');
      puff.material.rotation = index * 2.39996;
      return puff;
    });
    this.impact = new WeaponImpact({
      color: this.style.color, impact: 2.15, sparks: 18, smoke: 1.95, wave: MISSILE_BLAST_DIAMETER / 2,
    });
    this.disc = new THREE.Mesh(discGeometry, new THREE.MeshBasicMaterial({
      color: 0xffb680, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    this.disc.position.copy(this.target);
    this.disc.position.y += 0.027;
    this.mesh.add(this.missile, this.engine, ...this.trail, this.disc, this.impact);
    this.update(0);
  }

  update(dt: number): { impacted: boolean; finished: boolean } {
    const flightTime = this.flightDuration;
    const wasFlying = this.elapsed < flightTime;
    this.elapsed += dt;
    const flying = this.elapsed < flightTime;
    const progress = Math.min(1, this.elapsed / flightTime);
    const impact = THREE.MathUtils.clamp((this.elapsed - flightTime) / impactTime, 0, 1);
    this.missile.visible = this.engine.visible = flying;
    if (flying) {
      this.pointAt(progress, this.missile.position);
      this.pointAt(Math.min(1, progress + 0.012), this.heading);
      this.heading.sub(this.missile.position);
      if (this.heading.lengthSq() > 1e-9) this.missile.quaternion.setFromUnitVectors(up, this.heading.normalize());
      this.engine.position.copy(this.missile.position).addScaledVector(this.heading, -0.20);
      this.engine.scale.setScalar(0.46 + 0.06 * Math.sin(this.elapsed * 46));
    }

    for (const [index, puff] of this.trail.entries()) {
      const sample = progress - (index + 1) * this.trailStep;
      const hot = index < hotTrailCount;
      puff.visible = sample > 0 && impact < (hot ? 0.24 : 0.92);
      if (!puff.visible) continue;
      this.pointAt(sample, puff.position);
      if (hot) {
        puff.scale.setScalar(0.57 + index * 0.11);
        puff.material.opacity = (0.9 - index * 0.15) * (1 - impact / 0.24);
      } else {
        puff.position.y += index * 0.025 + impact * 0.35;
        puff.scale.setScalar(0.73 + index * 0.06 + impact * 0.42);
        puff.material.opacity = (0.70 - index * 0.033) * (1 - impact / 0.92);
      }
    }

    this.impact.visible = this.disc.visible = !flying && impact < 1;
    if (this.impact.visible) {
      this.impact.update(this.target, impact, true);
      const radius = MISSILE_BLAST_DIAMETER / 2;
      const wave = 0.22 + 0.78 * THREE.MathUtils.smoothstep(impact, 0, 0.44);
      this.disc.scale.setScalar(radius * wave);
      this.disc.material.opacity = 0.28 * (1 - impact) ** 2;
    }
    return { impacted: wasFlying && !flying, finished: impact >= 1 };
  }

  dispose(): void {
    this.disc.material.dispose();
    this.engine.material.dispose();
    this.impact.dispose();
    for (const puff of this.trail) puff.material.dispose();
  }

  private pointAt(progress: number, point: THREE.Vector3): void {
    const highArc = this.card.missileClass === 'ballistic';
    const height = highArc
      ? 4 * progress * (1 - progress)
      : THREE.MathUtils.smoothstep(progress, 0, 0.20) * (1 - THREE.MathUtils.smoothstep(progress, 0.76, 1));
    point.lerpVectors(this.from, this.target, progress);
    point.y += height * this.style.lift;
  }
}
