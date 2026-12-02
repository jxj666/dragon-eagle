import * as THREE from 'three';
import type { GroundPoint } from '../core/Arena';

const dropCount = 1350;
const fallHeight = 32;
const transitionDuration = 2.5;
const peakOpacity = 0.25;

export class Rain {
  private readonly drops = Array.from({ length: dropCount }, () => ({
    x: Math.random(), z: Math.random(), y: Math.random() * fallHeight,
    speed: 19 + Math.random() * 12, length: 0.45 + Math.random() * 0.65,
  }));
  private readonly vertices = new THREE.BufferAttribute(new Float32Array(dropCount * 6), 3).setUsage(THREE.DynamicDrawUsage);
  private readonly streaks = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', this.vertices),
    new THREE.LineBasicMaterial({ color: 0xc7e2ee, transparent: true, opacity: 0, depthWrite: false }),
  );
  private remaining = 0;
  private raining = false;
  private transition = 0;

  constructor(scene: THREE.Scene) {
    this.streaks.frustumCulled = false;
    this.streaks.renderOrder = 106;
    scene.add(this.streaks);
    this.reset();
  }

  get active(): boolean {
    return this.raining;
  }

  reset(): void {
    this.raining = false;
    this.transition = 0;
    this.streaks.visible = false;
    this.streaks.material.opacity = 0;
    this.remaining = 35 + Math.random() * 35;
  }

  update(dt: number, focus: GroundPoint, viewDistance: number): number {
    let transitionTime = dt;
    this.remaining -= dt;
    if (this.remaining <= 0) {
      transitionTime = -this.remaining;
      this.raining = !this.raining;
      this.remaining = this.active ? 20 + Math.random() * 20 : 35 + Math.random() * 35;
    }
    const step = transitionTime / transitionDuration;
    this.transition = THREE.MathUtils.clamp(this.transition + (this.active ? step : -step), 0, 1);
    const intensity = THREE.MathUtils.smoothstep(this.transition, 0, 1);
    this.streaks.material.opacity = peakOpacity * intensity;
    this.streaks.visible = intensity > 0;
    if (!this.streaks.visible) return intensity;

    const span = Math.max(26, viewDistance * 1.1);
    for (const [index, drop] of this.drops.entries()) {
      drop.y -= drop.speed * dt;
      if (drop.y < 0) drop.y += fallHeight;
      drop.x = (drop.x + dt * 5 / span) % 1;
      const x = focus.x + (drop.x - 0.5) * span;
      const z = focus.z + (drop.z - 0.5) * span;
      this.vertices.setXYZ(index * 2, x, drop.y, z);
      this.vertices.setXYZ(index * 2 + 1, x - drop.length * 0.23, drop.y + drop.length, z);
    }
    this.vertices.needsUpdate = true;
    return intensity;
  }
}
