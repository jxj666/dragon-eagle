import * as THREE from 'three';
import type { Team } from '../config';
import type { GroundPoint } from '../core/Arena';

interface Placement {
  team: Team;
  destination: GroundPoint;
  blastDiameter?: number;
  maxDeviation?: number;
  patrolRadius?: number;
  attackRadius?: number;
  grouped?: boolean;
}

const confirmationTime = 0.85;
const arrowHeight = 2.28;
const arrowScale = 0.7;
const markerOpacity = 0.5;
const ringDotSpacing = 0.64;
const ringDotRadius = 0.036;
const maxRingDots = 256;
const teamColors: Record<Team, number> = { ally: 0xff0000, enemy: 0x0000ff };

export class DeploymentIndicator {
  private readonly group = new THREE.Group();
  private readonly ringMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  private readonly starMaterial = this.ringMaterial.clone();
  private readonly arrowMaterial = new THREE.MeshStandardMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    roughness: 0.55,
    flatShading: true,
    emissiveIntensity: 0.34,
    toneMapped: false,
  });
  private readonly dotGeometry = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2);
  private readonly ring = new THREE.InstancedMesh(this.dotGeometry, this.ringMaterial, maxRingDots);
  private readonly spreadRing = new THREE.InstancedMesh(this.dotGeometry, this.ringMaterial, maxRingDots);
  private readonly dotTransform = new THREE.Matrix4();
  private readonly arrow = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.69, 1.11),
    new THREE.Vector2(0.69, 1.19),
    new THREE.Vector2(0.27, 1.19),
    new THREE.Vector2(0.27, 2.20),
    new THREE.Vector2(0.20, arrowHeight),
    new THREE.Vector2(0, arrowHeight),
  ], 6), this.arrowMaterial);
  private readonly star = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(
    Array.from({ length: 10 }, (_, index) => {
      const angle = Math.PI / 2 + index * Math.PI / 5;
      const radius = index % 2 === 0 ? 0.72 : 0.31;
      return new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }),
  )), this.starMaterial);
  private readonly screenUp = new THREE.Vector3();
  private confirmation: Placement | null = null;
  private remaining = 0;
  private phase = 0;

  constructor(scene: THREE.Scene) {
    this.spreadRing.renderOrder = 109;
    this.ring.renderOrder = 110;
    this.spreadRing.frustumCulled = this.ring.frustumCulled = false;
    this.ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.spreadRing.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.arrow.renderOrder = 111;
    this.arrow.scale.setScalar(arrowScale);
    this.star.renderOrder = 112;
    this.group.add(this.spreadRing, this.ring, this.arrow, this.star);
    this.group.visible = false;
    scene.add(this.group);
  }

  confirm(placement: Placement): void {
    this.confirmation = placement;
    this.remaining = confirmationTime;
  }

  clear(): void {
    this.confirmation = null;
    this.remaining = 0;
    this.group.visible = false;
  }

  update(dt: number, preview: Placement | null, heightAt: (x: number, z: number) => number, viewRotation: THREE.Quaternion): void {
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining === 0) this.confirmation = null;
    const placement = preview ?? this.confirmation;
    this.group.visible = !!placement;
    if (!placement) return;

    const { team, destination, blastDiameter, patrolRadius, attackRadius = 0, maxDeviation = 0, grouped } = placement;
    const drop = Math.min(1, (confirmationTime - this.remaining) / 0.23);
    this.phase += dt;
    this.group.position.set(destination.x, heightAt(destination.x, destination.z) + 0.10, destination.z);
    this.arrow.rotation.y = this.phase * 1.4;
    this.star.visible = !!grouped;
    this.star.quaternion.copy(viewRotation);
    this.arrow.position.y = preview ? 0.40 + 0.16 * Math.sin(this.phase * 6.5) : 0.86 * (1 - drop) ** 3;
    this.star.position.set(0, this.arrow.position.y + arrowHeight * arrowScale + 0.9, 0);
    this.screenUp.set(0, 1, 0).applyQuaternion(viewRotation);
    // 俯视时在屏幕上移开群选星标，避免覆盖垂直箭头。
    this.star.position.addScaledVector(this.screenUp, 0.95 * (1 - THREE.MathUtils.smoothstep(this.screenUp.y, 0, 0.4)));
    const radius = patrolRadius ?? (blastDiameter !== undefined ? blastDiameter / 2 : attackRadius);
    this.ring.visible = radius > 0;
    if (this.ring.visible) this.drapeRing(this.ring, radius, heightAt);
    const outer = blastDiameter !== undefined ? blastDiameter / 2 + maxDeviation : patrolRadius ? attackRadius : 0;
    this.spreadRing.visible = outer > radius;
    if (this.spreadRing.visible) this.drapeRing(this.spreadRing, outer, heightAt);
    const color = teamColors[team];
    this.arrowMaterial.color.setHex(color);
    this.arrowMaterial.emissive.setHex(color);
    this.ringMaterial.color.setHex(color);
    const fade = preview ? 1 : Math.min(1, this.remaining / 0.28);
    this.arrowMaterial.opacity = markerOpacity * fade;
    this.ringMaterial.opacity = markerOpacity * fade;
    if (grouped) {
      this.starMaterial.color.setHex(color);
      this.starMaterial.opacity = (preview ? 0.92 : fade) * (patrolRadius === undefined ? 1 : 0.64);
    }
  }

  private drapeRing(ring: THREE.InstancedMesh, radius: number, heightAt: (x: number, z: number) => number): void {
    const count = THREE.MathUtils.clamp(Math.round(2 * Math.PI * radius / ringDotSpacing), 6, maxRingDots);
    const angleStep = 2 * Math.PI / count;
    const dotRadius = Math.min(ringDotRadius, radius * Math.sin(angleStep / 2) * 0.13);
    const { x, y, z } = this.group.position;
    this.dotTransform.makeScale(dotRadius, 1, dotRadius);
    ring.count = count;
    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      const dx = Math.cos(angle) * radius;
      const dz = Math.sin(angle) * radius;
      this.dotTransform.setPosition(dx, heightAt(x + dx, z + dz) - y + 0.10, dz);
      ring.setMatrixAt(i, this.dotTransform);
    }
    ring.instanceMatrix.needsUpdate = true;
  }
}
