import * as THREE from 'three';
import type { Team } from '../config';
import type { GroundPoint } from '../core/Arena';

interface Placement {
  team: Team;
  destination: GroundPoint;
  blastDiameter?: number;
  maxDeviation?: number;
  patrolRadius?: number;
}

const confirmationTime = 0.85;
const teamColors: Record<Team, number> = { ally: 0xff0000, enemy: 0x0000ff };

export class DeploymentIndicator {
  private readonly group = new THREE.Group();
  private readonly ringMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  private readonly spreadMaterial = this.ringMaterial.clone();
  private readonly arrowMaterial = new THREE.MeshStandardMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    roughness: 0.55,
    flatShading: true,
    emissiveIntensity: 0.34,
    toneMapped: false,
  });
  private readonly blastRing = new THREE.RingGeometry(0.91, 1, 64).rotateX(-Math.PI / 2);
  private readonly patrolRing = new THREE.RingGeometry(0.978, 1, 72).rotateX(-Math.PI / 2);
  private readonly ring = new THREE.Mesh(this.blastRing, this.ringMaterial);
  private readonly spreadRing = new THREE.Mesh(this.patrolRing.clone(), this.spreadMaterial);
  private readonly arrow = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.69, 1.11),
    new THREE.Vector2(0.69, 1.19),
    new THREE.Vector2(0.27, 1.19),
    new THREE.Vector2(0.27, 2.20),
    new THREE.Vector2(0.20, 2.28),
    new THREE.Vector2(0, 2.28),
  ], 6), this.arrowMaterial);
  private confirmation: Placement | null = null;
  private remaining = 0;
  private phase = 0;

  constructor(scene: THREE.Scene) {
    this.spreadRing.renderOrder = 109;
    this.ring.renderOrder = 110;
    this.spreadRing.frustumCulled = this.ring.frustumCulled = false;
    this.arrow.renderOrder = 111;
    this.group.add(this.spreadRing, this.ring, this.arrow);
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

  update(dt: number, preview: Placement | null, heightAt: (x: number, z: number) => number): void {
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining === 0) this.confirmation = null;
    const placement = preview ?? this.confirmation;
    this.group.visible = !!placement;
    if (!placement) return;

    const { team, destination, blastDiameter, patrolRadius, maxDeviation = 0 } = placement;
    const drop = Math.min(1, (confirmationTime - this.remaining) / 0.23);
    this.phase += dt;
    this.group.position.set(destination.x, heightAt(destination.x, destination.z) + 0.10, destination.z);
    this.arrow.rotation.y = this.phase * 1.4;
    this.arrow.position.y = preview ? 0.40 + 0.16 * Math.sin(this.phase * 6.5) : 0.86 * (1 - drop) ** 3;
    const radius = patrolRadius ?? (blastDiameter !== undefined ? blastDiameter / 2 : undefined);
    this.ring.visible = radius !== undefined;
    if (radius !== undefined) {
      this.ring.geometry = patrolRadius === undefined ? this.blastRing : this.patrolRing;
      this.drapeRing(this.ring, radius, heightAt);
    }
    this.spreadRing.visible = blastDiameter !== undefined && maxDeviation > 0;
    if (blastDiameter !== undefined && maxDeviation > 0) {
      this.drapeRing(this.spreadRing, blastDiameter / 2 + maxDeviation, heightAt);
    }
    const color = teamColors[team];
    this.arrowMaterial.color.setHex(color);
    this.arrowMaterial.emissive.setHex(color);
    this.ringMaterial.color.setHex(color);
    this.spreadMaterial.color.setHex(color);
    const opacity = preview ? 0.92 : Math.min(1, this.remaining / 0.28);
    this.ringMaterial.opacity = patrolRadius === undefined ? opacity : opacity * 0.64;
    this.spreadMaterial.opacity = opacity * 0.38;
    this.arrowMaterial.opacity = opacity * 0.85;
  }

  private drapeRing(ring: THREE.Mesh<THREE.RingGeometry>, radius: number, heightAt: (x: number, z: number) => number): void {
    ring.scale.set(radius, 1, radius);
    const { x, y, z } = this.group.position;
    const points = ring.geometry.getAttribute('position');
    for (let i = 0; i < points.count; i++) {
      points.setY(i, heightAt(x + points.getX(i) * radius, z + points.getZ(i) * radius) - y + 0.10);
    }
    points.needsUpdate = true;
  }
}
