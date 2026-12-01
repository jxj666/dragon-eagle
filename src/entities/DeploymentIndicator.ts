import * as THREE from 'three';
import type { Team } from '../config';
import type { GroundPoint } from '../core/Arena';

interface Placement {
  team: Team;
  destination: GroundPoint;
  blastDiameter?: number;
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
  private readonly arrowMaterial = new THREE.MeshStandardMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    roughness: 0.55,
    flatShading: true,
    emissiveIntensity: 0.34,
    toneMapped: false,
  });
  private readonly ring = new THREE.Mesh(
    new THREE.RingGeometry(0.91, 1, 64).rotateX(-Math.PI / 2),
    this.ringMaterial,
  );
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
    this.ring.renderOrder = 110;
    this.arrow.renderOrder = 111;
    this.group.add(this.ring, this.arrow);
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

  update(dt: number, preview: Placement | null): void {
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining === 0) this.confirmation = null;
    const placement = preview ?? this.confirmation;
    this.group.visible = !!placement;
    if (!placement) return;

    const { team, destination, blastDiameter } = placement;
    const drop = Math.min(1, (confirmationTime - this.remaining) / 0.23);
    this.phase += dt;
    this.group.position.set(destination.x, 0.10, destination.z);
    this.arrow.rotation.y = this.phase * 1.4;
    this.arrow.position.y = preview ? 0.40 + 0.16 * Math.sin(this.phase * 6.5) : 0.86 * (1 - drop) ** 3;
    this.ring.visible = blastDiameter !== undefined;
    if (blastDiameter !== undefined) this.ring.scale.setScalar(blastDiameter / 2);
    const color = teamColors[team];
    this.arrowMaterial.color.setHex(color);
    this.arrowMaterial.emissive.setHex(color);
    this.ringMaterial.color.setHex(color);
    const opacity = preview ? 0.92 : Math.min(1, this.remaining / 0.28);
    this.ringMaterial.opacity = opacity;
    this.arrowMaterial.opacity = opacity * 0.85;
  }
}
