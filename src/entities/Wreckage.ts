import * as THREE from 'three';
import { LandmarkParts } from '../models/LandmarkParts';
import { pieceFamily } from '../models/PieceDesign';
import type { Unit } from './Unit';

const LIFETIME = 10;
const soot = 0x323630;
const scorchedMetal = 0x514f43;
const exposedMetal = 0x6f6a57;

function buildWreck(kind: 'infantry' | 'vehicle' | 'aircraft'): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  if (kind === 'infantry') {
    parts.add(new THREE.BoxGeometry(0.29, 0.12, 0.37).rotateY(-0.35).translate(0.04, 0.08, -0.08), scorchedMetal);
    parts.add(new THREE.BoxGeometry(0.06, 0.05, 0.49).rotateY(0.76).translate(-0.17, 0.04, 0.02), soot);
    parts.sphere(0.079, 0.21, 0.048, 0.19, 0x515240, 0.65);
  } else if (kind === 'aircraft') {
    parts.add(new THREE.BoxGeometry(0.39, 0.21, 0.72).rotateX(0.19).rotateY(-0.15).translate(0.03, 0.13, 0.02), scorchedMetal);
    parts.add(new THREE.BoxGeometry(0.65, 0.043, 0.21).rotateY(-0.56).translate(0.34, 0.055, -0.16), exposedMetal);
    parts.add(new THREE.BoxGeometry(0.48, 0.041, 0.29).rotateZ(-0.19).rotateY(0.31).translate(-0.37, 0.09, 0.24), soot);
    parts.add(new THREE.BoxGeometry(0.14, 0.11, 0.47).rotateY(0.56).translate(0.15, 0.07, -0.54), soot);
  } else {
    parts.add(new THREE.BoxGeometry(0.68, 0.22, 0.86).rotateZ(-0.13).translate(0, 0.17, -0.02), scorchedMetal);
    parts.add(new THREE.BoxGeometry(0.44, 0.17, 0.41).rotateY(0.56).translate(-0.08, 0.31, -0.09), exposedMetal);
    parts.add(new THREE.BoxGeometry(0.155, 0.14, 0.75).rotateY(-0.24).translate(0.40, 0.09, 0.03), soot);
    parts.add(new THREE.BoxGeometry(0.19, 0.07, 0.25).rotateY(0.38).translate(-0.44, 0.05, 0.40), soot);
  }
  parts.add(new THREE.IcosahedronGeometry(kind === 'infantry' ? 0.056 : 0.11, 0)
    .scale(1.35, 0.46, 1).translate(-0.33, 0.045, -0.37), exposedMetal);
  return parts.merge();
}

const geometries = {
  infantry: buildWreck('infantry'), vehicle: buildWreck('vehicle'), aircraft: buildWreck('aircraft'),
};

export class Wreckage {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private age = 0;

  constructor(unit: Unit, groundHeight: number) {
    const kind = unit.flying ? 'aircraft' : pieceFamily(unit.stats.model) === 'infantry' ? 'infantry' : 'vehicle';
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.94, transparent: true, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geometries[kind], material);
    this.mesh.name = 'unit-wreckage';
    this.mesh.position.set(unit.pos.x, groundHeight, unit.pos.z);
    this.mesh.rotation.y = unit.mesh.rotation.y;
    this.mesh.scale.copy(unit.mesh.scale);
    this.mesh.receiveShadow = true;
  }

  update(dt: number): boolean {
    this.age += dt;
    this.mesh.material.opacity = Math.max(0, 1 - this.age / LIFETIME);
    return this.age < LIFETIME;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.material.dispose();
  }
}
