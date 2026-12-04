import * as THREE from 'three';

/** Shared geometry for the one-second airdrop. The unit enters play on touchdown. */
const canopy = new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1);
const fabric = new THREE.MeshStandardMaterial({ color: 0xd6d3b3, flatShading: true, side: THREE.DoubleSide });
const crate = new THREE.BoxGeometry(0.84, 0.42, 0.95);
const canvas = new THREE.MeshStandardMaterial({ color: 0x627051 });
const ropes = new THREE.LineBasicMaterial({ color: 0x615e50 });
const ends: THREE.Vector3[] = [];
for (let i = 0; i < 8; i++) {
  const x = Math.cos(i * Math.PI / 4), z = Math.sin(i * Math.PI / 4);
  ends.push(new THREE.Vector3(x, 1.4, z), new THREE.Vector3(x * 0.39, 0.38, z * 0.43));
}
const lines = new THREE.BufferGeometry().setFromPoints(ends);

export class CargoParachute extends THREE.Group {
  private elapsed = 0;
  private readonly load = new THREE.Mesh(crate, canvas);

  constructor(private ground: number, private height: number) {
    super();
    const silk = new THREE.Mesh(canopy, fabric);
    silk.position.y = 1.4;
    this.load.position.y = 0.21;
    this.add(silk, this.load, new THREE.LineSegments(lines, ropes));
    this.position.y = height;
  }

  attachPayload(payload: THREE.Group): void {
    this.remove(this.load);
    this.add(payload);
  }

  advance(dt: number): boolean {
    this.elapsed = Math.min(1, this.elapsed + dt);
    this.position.y = THREE.MathUtils.lerp(this.height, this.ground, this.elapsed);
    this.rotation.z = Math.sin(this.elapsed * Math.PI * 2) * 0.07;
    return this.elapsed >= 1 - 1e-9;
  }
}
