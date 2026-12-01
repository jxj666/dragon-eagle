import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Team } from '../config';
import { flagArtwork } from './FlagArtwork';
import { MODEL_DETAIL } from './ModelDetail';

const layouts = {
  main: { width: 2.03, height: 1.22, poleHeight: 3.04, poleRadius: 0.058, baseRadius: 0.33 },
  small: { width: 1.03, height: 0.64, poleHeight: 1.96, poleRadius: 0.041, baseRadius: 0 },
};

type FlagLayout = typeof layouts.main;
const hardware = new Map<FlagLayout, THREE.Group>();

function flagHardware(layout: FlagLayout): THREE.Group {
  const cached = hardware.get(layout);
  if (cached) return cached.clone();

  const { height, poleHeight, poleRadius, baseRadius } = layout;
  const iron = new THREE.MeshStandardMaterial({ color: 0x434a48, roughness: 0.54, metalness: 0.28 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xcfa964, roughness: 0.46, metalness: 0.35 });
  const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const add = (geo: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z = 0) => {
    const group = parts.get(material) ?? [];
    geo.translate(x, y, z);
    const part = geo.index ? geo.toNonIndexed() : geo;
    if (part !== geo) geo.dispose();
    group.push(part);
    parts.set(material, group);
  };

  if (baseRadius > 0) {
    const stone = new THREE.MeshStandardMaterial({ color: 0x6d7773, roughness: 0.93 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xa1aba0, roughness: 0.89 });
    add(new THREE.CylinderGeometry(baseRadius, baseRadius * 1.12, 0.112, 8 * MODEL_DETAIL), stone, 0, 0.058);
    add(new THREE.CylinderGeometry(baseRadius * 0.83, baseRadius, 0.082, 8 * MODEL_DETAIL), edge, 0, 0.146);
    add(new THREE.CylinderGeometry(baseRadius * 0.46, baseRadius * 0.52, 0.13, 10 * MODEL_DETAIL), iron, 0, 0.218);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      add(new THREE.SphereGeometry(baseRadius * 0.083, 8 * MODEL_DETAIL, 6), brass, Math.cos(a) * baseRadius * 0.69, 0.183, Math.sin(a) * baseRadius * 0.69);
    }
  }
  const poleBottom = baseRadius > 0 ? 0.14 : -0.035;
  add(new THREE.CylinderGeometry(poleRadius * 0.74, poleRadius, poleHeight - poleBottom, 12 * MODEL_DETAIL), iron, 0, (poleHeight + poleBottom) / 2);
  for (const y of [0.25, 0.34, poleHeight - 0.14, poleHeight]) {
    add(new THREE.CylinderGeometry(poleRadius * 1.25, poleRadius * 1.25, 0.055, 12 * MODEL_DETAIL), brass, 0, y);
  }
  const finial = new THREE.SphereGeometry(poleRadius * 2.6, 10 * MODEL_DETAIL, 8).scale(0.57, 1.27, 0.57);
  add(finial, brass, 0, poleHeight + 0.113);
  const attachY = poleHeight - 0.14 - height / 2;
  for (const side of [-1, 1]) {
    const ring = new THREE.TorusGeometry(poleRadius * 1.18, 0.014, 6, 12 * MODEL_DETAIL).rotateX(Math.PI / 2);
    add(ring, brass, 0.015, attachY + side * (height / 2 - 0.047));
  }

  const model = new THREE.Group();
  for (const [material, geometries] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    for (const geometry of geometries) geometry.dispose();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    model.add(mesh);
  }
  hardware.set(layout, model);
  return model.clone();
}

export class FlagModel extends THREE.Group {
  private readonly cloth: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private readonly width: number;
  private readonly height: number;

  constructor(private readonly king: boolean, team: Team) {
    super();
    if (!king) this.scale.setScalar(0.5);
    const layout = king ? layouts.main : layouts.small;
    const { width, height, poleHeight, poleRadius } = layout;
    this.width = width;
    this.height = height;
    this.add(flagHardware(layout));
    this.cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(this.width, this.height, (king ? 24 : 14) * MODEL_DETAIL, king ? 12 : 8),
      new THREE.MeshStandardMaterial({
        map: flagArtwork(king, team, false),
        side: THREE.DoubleSide,
        roughness: 0.96,
      }),
    );
    this.cloth.position.set(poleRadius, poleHeight - 0.14 - height / 2, 0);
    // The fixed bounds contain all wave poses so off-screen flags can be culled.
    this.cloth.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(width / 2, 0, 0), Math.hypot(width / 2, height));
    this.cloth.castShadow = king;
    this.cloth.receiveShadow = true;
    const position = this.cloth.geometry.getAttribute('position') as THREE.BufferAttribute;
    const normal = this.cloth.geometry.getAttribute('normal') as THREE.BufferAttribute;
    position.setUsage(THREE.DynamicDrawUsage);
    normal.setUsage(THREE.DynamicDrawUsage);
    this.add(this.cloth);
    this.wave(0);
  }

  faceViewer(team: Team): void {
    this.rotation.y = (team === 'ally' ? Math.PI : 0) + 0.20;
  }

  setCloth(team: Team, gray: boolean): void {
    this.cloth.material.map = flagArtwork(this.king, team, gray);
  }

  wave(time: number): void {
    const geometry = this.cloth.geometry;
    const pos = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    const phase = time * 3.8 + this.position.x * 0.19 + this.position.z * 0.071;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      // 城镇小旗的上下边在自由端收拢，形成三角旗面。
      const v = (uv.getY(i) - 0.5) * (this.king ? 1 : 1 - u);
      const ripple = Math.sin(u * 9.8 - phase + v * 1.6) + 0.32 * Math.sin(u * 17.0 - phase * 1.43 - v * 3.1);
      const x = this.width * (u - 0.038 * u * u * (1 + Math.sin(phase - u * 5.6)));
      const y = v * this.height - u * u * this.height * (0.10 + 0.065 * Math.sin(phase - u * 5.2));
      const twist = -0.76 * v * Math.sqrt(u);
      const z = this.height * (0.15 * u * ripple + twist);
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  dispose(): void {
    this.cloth.geometry.dispose();
    this.cloth.material.dispose();
  }
}
