import * as THREE from 'three';
import { MISSILE_BLAST_DIAMETER, type EffectCardDef, type MissileVariant } from '../data/EffectCards';
import { buildMissileModel } from '../models/MissileModel';

const styles = {
  df11: { lift: 13.5, color: 0xffa052 },
  tomahawk: { lift: 2.35, color: 0x9addff },
} as const;
const minFlightTime = 0.12;
const impactTime = 0.66;
const trailCount = 10;
const up = new THREE.Vector3(0, 1, 0);
const ringGeometry = new THREE.RingGeometry(0.83, 1, 48).rotateX(-Math.PI / 2);
const discGeometry = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);

function createGlowTexture(): THREE.DataTexture {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      pixels[(y * size + x) * 4 + 3] = Math.round(255 * Math.max(0, 1 - radius) ** 1.8);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const glow = createGlowTexture();

function lightSprite(color: number): THREE.Sprite {
  return new THREE.Sprite(new THREE.SpriteMaterial({
    color, map: glow, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
}

/** A staged game effect. The caller applies the card's effect on the impact transition. */
export class MissileStrike {
  readonly mesh = new THREE.Group();
  readonly flightDuration: number;
  private readonly missile: THREE.Group;
  private readonly style: (typeof styles)[MissileVariant];
  private readonly trail: THREE.Sprite[];
  private readonly burst: THREE.Sprite;
  private readonly ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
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
    this.flightDuration = Math.max(minFlightTime, Math.hypot(end.x - start.x, end.z - start.z) / card.speed);
    this.style = styles[card.id];
    this.missile = buildMissileModel(card.id);
    this.missile.scale.setScalar(0.5);
    this.trail = Array.from({ length: trailCount }, (_, index) => lightSprite(index < 3 ? 0xffe4a7 : this.style.color));
    this.burst = lightSprite(0xffc583);
    this.ring = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({
      color: this.style.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    this.disc = new THREE.Mesh(discGeometry, new THREE.MeshBasicMaterial({
      color: 0xffb680, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    this.ring.position.copy(this.target);
    this.ring.position.y += 0.038;
    this.disc.position.copy(this.target);
    this.disc.position.y += 0.027;
    this.burst.position.copy(this.target);
    this.mesh.add(this.missile, ...this.trail, this.disc, this.ring, this.burst);
    this.update(0);
  }

  update(dt: number): { impacted: boolean; finished: boolean } {
    const flightTime = this.flightDuration;
    const wasFlying = this.elapsed < flightTime;
    this.elapsed += dt;
    const flying = this.elapsed < flightTime;
    const progress = Math.min(1, this.elapsed / flightTime);
    const impact = THREE.MathUtils.clamp((this.elapsed - flightTime) / impactTime, 0, 1);
    this.missile.visible = flying;
    if (flying) {
      this.pointAt(progress, this.missile.position);
      this.pointAt(Math.min(1, progress + 0.012), this.heading);
      this.heading.sub(this.missile.position);
      if (this.heading.lengthSq() > 1e-9) this.missile.quaternion.setFromUnitVectors(up, this.heading.normalize());
    }

    for (const [index, puff] of this.trail.entries()) {
      const sample = progress - (index + 1) * 0.044 / flightTime;
      puff.visible = sample > 0 && impact < 0.58;
      if (!puff.visible) continue;
      this.pointAt(sample, puff.position);
      puff.scale.setScalar(0.44 + index * 0.064 + impact * 0.44);
      puff.material.opacity = (0.94 - index * 0.079) * (1 - impact / 0.58);
    }

    this.burst.visible = this.ring.visible = this.disc.visible = !flying && impact < 1;
    if (this.burst.visible) {
      const radius = MISSILE_BLAST_DIAMETER / 2;
      const wave = 0.22 + 0.78 * THREE.MathUtils.smoothstep(impact, 0, 0.44);
      this.ring.scale.setScalar(radius * wave);
      this.ring.material.opacity = 0.84 * (1 - impact);
      this.disc.scale.setScalar(radius * wave);
      this.disc.material.opacity = 0.35 * (1 - impact) ** 2;
      this.burst.scale.setScalar(1.52 + 1.32 * impact);
      this.burst.position.y = this.target.y + 0.67 + 0.56 * impact;
      this.burst.material.opacity = (1 - impact) ** 1.4;
    }
    return { impacted: wasFlying && !flying, finished: impact >= 1 };
  }

  dispose(): void {
    this.ring.material.dispose();
    this.disc.material.dispose();
    this.burst.material.dispose();
    for (const puff of this.trail) puff.material.dispose();
  }

  private pointAt(progress: number, point: THREE.Vector3): void {
    const highArc = this.card.id === 'df11';
    const height = highArc
      ? 4 * progress * (1 - progress)
      : THREE.MathUtils.smoothstep(progress, 0, 0.20) * (1 - THREE.MathUtils.smoothstep(progress, 0.76, 1));
    point.lerpVectors(this.from, this.target, progress);
    point.y += height * this.style.lift;
  }
}
