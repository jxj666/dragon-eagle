import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Team } from '../config';

const plinthSize = 1.08;
const plazaHeight = 0.11;
const stone = 0xd8ccae;
const limestone = 0xf2e7cd;
const shade = 0x374650;
const vermilion = 0xae3931;
const gold = 0xe9b553;

class LandmarkParts {
  private readonly geometries: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, hex: number): void {
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    if (part !== geometry) geometry.dispose();
    const color = new THREE.Color(hex);
    const count = part.getAttribute('position').count;
    const colors = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
    for (let index = 0; index < count; index++) colors.setXYZ(index, color.r, color.g, color.b);
    part.setAttribute('color', colors);
    this.geometries.push(part);
  }

  box(w: number, h: number, d: number, x: number, y: number, z: number, color: number): void {
    this.add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color);
  }

  cylinder(top: number, bottom: number, height: number, x: number, y: number, z: number, color: number, sides = 12): void {
    this.add(new THREE.CylinderGeometry(top, bottom, height, sides).translate(x, y, z), color);
  }

  sphere(radius: number, x: number, y: number, z: number, color: number, heightScale = 1): void {
    this.add(new THREE.SphereGeometry(radius, 12, 8).scale(1, heightScale, 1).translate(x, y, z), color);
  }

  beam(start: THREE.Vector3, end: THREE.Vector3, radius: number, color: number): void {
    const axis = new THREE.Vector3().subVectors(end, start);
    const geometry = new THREE.CylinderGeometry(radius, radius, axis.length(), 6);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    this.add(geometry.applyQuaternion(rotation).translate(
      (start.x + end.x) / 2, (start.y + end.y) / 2, (start.z + end.z) / 2,
    ), color);
  }

  hipRoof(w: number, d: number, y: number, h: number, color: number): void {
    const shape = new THREE.CylinderGeometry(0.20, Math.SQRT1_2, h, 4)
      .rotateY(Math.PI / 4).scale(w, 1, d).translate(0, y + h / 2, 0);
    this.add(shape, color);
  }

  lathe(profile: ReadonlyArray<readonly [number, number]>, y: number, color: number): void {
    this.add(new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 16)
      .translate(0, y, 0), color);
  }

  merge(): THREE.BufferGeometry {
    const geometry = mergeGeometries(this.geometries)!;
    for (const part of this.geometries) part.dispose();
    return geometry;
  }
}

function tiananmen(parts: LandmarkParts): void {
  const roof = 0xd89437;
  const wall = 0xa43e34;
  parts.box(0.99, 0.043, 0.62, 0, 0.13, 0, limestone);
  parts.box(0.97, 0.25, 0.58, 0, 0.275, 0, wall);
  parts.box(1, 0.044, 0.61, 0, 0.41, 0, 0xce6551);
  for (const facing of [-1, 1]) {
    for (const x of [-0.34, -0.18, 0, 0.18, 0.34]) {
      const radius = x === 0 ? 0.071 : 0.043;
      const arch = new THREE.Shape();
      arch.moveTo(-radius, 0);
      arch.lineTo(radius, 0);
      arch.lineTo(radius, 0.115);
      arch.absarc(0, 0.115, radius, 0, Math.PI);
      arch.closePath();
      parts.add(new THREE.ShapeGeometry(arch).rotateY(facing < 0 ? Math.PI : 0)
        .translate(x, 0.151, facing * 0.292), 0x513239);
    }
  }
  parts.box(0.78, 0.21, 0.39, 0, 0.53, 0, 0x653c31);
  parts.box(0.89, 0.03, 0.53, 0, 0.632, 0, gold);
  for (const x of [-0.38, -0.25, -0.125, 0, 0.125, 0.25, 0.38]) {
    for (const z of [-0.217, 0.217]) parts.cylinder(0.016, 0.020, 0.18, x, 0.526, z, vermilion, 8);
  }
  parts.hipRoof(0.96, 0.58, 0.644, 0.115, roof);
  parts.box(0.61, 0.14, 0.29, 0, 0.767, 0, vermilion);
  parts.box(0.78, 0.024, 0.45, 0, 0.832, 0, gold);
  parts.hipRoof(0.80, 0.47, 0.844, 0.13, roof);
  parts.box(0.39, 0.027, 0.055, 0, 0.979, 0, gold);
}

function potalaPalace(parts: LandmarkParts): void {
  const white = 0xf2e3c8;
  const red = 0x963d36;
  parts.add(new THREE.CylinderGeometry(0.54, Math.SQRT1_2, 0.18, 4)
    .rotateY(Math.PI / 4).scale(1.01, 1, 0.91).translate(0, 0.20, 0), 0x8b7b69);
  parts.box(0.91, 0.22, 0.62, 0, 0.34, 0, white);
  parts.box(0.80, 0.24, 0.53, 0, 0.56, -0.04, white);
  parts.box(0.49, 0.22, 0.43, 0, 0.77, -0.07, red);
  parts.box(0.53, 0.041, 0.46, 0, 0.88, -0.07, 0x61332f);
  parts.box(0.38, 0.18, 0.32, 0, 0.948, -0.08, red);
  for (const x of [-0.335, -0.20, -0.067, 0.067, 0.20, 0.335]) {
    parts.box(0.041, 0.071, 0.012, x, 0.358, 0.313, shade);
    parts.box(0.038, 0.076, 0.012, x, 0.572, 0.227, shade);
  }
  for (const x of [-0.177, -0.06, 0.06, 0.177]) {
    parts.box(0.042, 0.073, 0.012, x, 0.795, 0.147, 0x4b3434);
  }
  for (const x of [-0.125, 0.125]) {
    parts.box(0.193, 0.045, 0.33, x, 1.04, -0.08, gold);
    parts.box(0.119, 0.046, 0.22, x, 1.077, -0.08, 0xd3943b);
  }
  for (let step = 0; step < 5; step++) {
    const height = 0.031 * (step + 1);
    parts.box(0.20, height, 0.06, 0, plazaHeight + height / 2, 0.48 - step * 0.05, stone);
  }
}

function templeOfHeaven(parts: LandmarkParts): void {
  const blue = 0x2f5b98;
  const shadowBlue = 0x26477b;
  for (let tier = 0; tier < 3; tier++) {
    const radius = 0.47 - tier * 0.065;
    const level = plazaHeight + 0.067 * tier;
    parts.cylinder(radius, radius, 0.071, 0, level + 0.034, 0, limestone, 16);
    parts.cylinder(radius + 0.012, radius + 0.012, 0.018, 0, level + 0.069, 0, stone, 16);
  }
  parts.cylinder(0.237, 0.237, 0.35, 0, 0.465, 0, 0x6e3631, 16);
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    parts.cylinder(0.024, 0.025, 0.31, Math.sin(angle) * 0.255, 0.47, Math.cos(angle) * 0.255, vermilion, 8);
  }
  for (const [radius, y] of [[0.43, 0.625], [0.345, 0.80], [0.255, 0.953]]) {
    parts.cylinder(radius * 0.95, radius * 0.95, 0.033, 0, y + 0.016, 0, gold, 16);
    parts.lathe([[radius * 0.57, 0], [radius, 0], [radius * 0.71, 0.042], [radius * 0.42, 0.107], [radius * 0.29, 0.172]], y + 0.025, blue);
    parts.cylinder(radius * 0.30, radius * 0.38, 0.05, 0, y + 0.181, 0, shadowBlue);
  }
  parts.sphere(0.049, 0, 1.17, 0, gold, 1.3);
}

function orientalPearl(parts: LandmarkParts): void {
  const metal = 0xc3c9cf;
  const pearl = 0xbc5771;
  const belt = 0x6e3e61;
  parts.cylinder(0.39, 0.43, 0.12, 0, 0.17, 0, stone, 16);
  for (let index = 0; index < 3; index++) {
    const angle = index * Math.PI * 2 / 3;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    parts.beam(new THREE.Vector3(x * 0.365, 0.222, z * 0.365),
      new THREE.Vector3(x * 0.12, 0.728, z * 0.12), 0.046, metal);
  }
  parts.cylinder(0.069, 0.105, 1.25, 0, 0.83, 0, metal);
  for (const [radius, y] of [[0.248, 0.63], [0.182, 1.16], [0.082, 1.50]]) {
    parts.sphere(radius, 0, y, 0, pearl, 0.88);
    parts.cylinder(radius * 0.99, radius * 0.99, radius * 0.22, 0, y, 0, belt, 12);
  }
  parts.cylinder(0.011, 0.029, 0.24, 0, 1.69, 0, metal, 8);
  parts.cylinder(0.004, 0.011, 0.09, 0, 1.85, 0, pearl, 6);
}

function empireStateBuilding(parts: LandmarkParts): void {
  const facade = 0xbcae96;
  const windows = 0x566774;
  parts.box(0.83, 0.17, 0.71, 0, 0.195, 0, stone);
  parts.box(0.64, 0.72, 0.56, 0, 0.61, 0, facade);
  parts.box(0.49, 0.50, 0.45, 0, 1.11, 0, facade);
  parts.box(0.34, 0.17, 0.31, 0, 1.445, 0, stone);
  parts.box(0.22, 0.14, 0.22, 0, 1.60, 0, limestone);
  parts.cylinder(0.005, 0.036, 0.29, 0, 1.80, 0, 0xb1b2aa, 8);
  for (const sign of [-1, 1]) {
    for (const x of [-0.234, -0.12, 0, 0.12, 0.234]) {
      parts.box(0.04, 0.64, 0.014, x, 0.614, sign * 0.282, windows);
    }
    for (const offset of [-0.145, 0, 0.145]) {
      parts.box(0.041, 0.38, 0.014, offset, 1.136, sign * 0.230, windows);
      parts.box(0.014, 0.64, 0.039, sign * 0.322, 0.614, offset, windows);
      parts.box(0.014, 0.38, 0.039, sign * 0.249, 1.136, offset, windows);
    }
    for (const y of [0.43, 0.62, 0.81]) {
      parts.box(0.59, 0.024, 0.027, 0, y, sign * 0.283, stone);
      parts.box(0.027, 0.024, 0.51, sign * 0.324, y, 0, stone);
    }
  }
  parts.box(0.53, 0.037, 0.49, 0, 1.346, 0, limestone);
  parts.box(0.38, 0.032, 0.36, 0, 1.503, 0, limestone);
}

function statueOfLiberty(parts: LandmarkParts): void {
  const copper = 0x589c83;
  const brightCopper = 0x78b6a0;
  parts.box(0.72, 0.084, 0.72, 0, 0.153, 0, stone);
  parts.box(0.60, 0.076, 0.60, 0, 0.23, 0, limestone);
  parts.box(0.44, 0.38, 0.43, 0, 0.453, 0, 0xb4a188);
  parts.box(0.52, 0.063, 0.50, 0, 0.66, 0, limestone);
  parts.box(0.124, 0.147, 0.014, 0, 0.434, 0.219, shade);
  parts.cylinder(0.108, 0.183, 0.42, 0, 0.899, 0, copper, 9);
  parts.cylinder(0.116, 0.103, 0.16, 0, 1.12, 0, copper, 9);
  parts.beam(new THREE.Vector3(0.05, 1.16, 0.08), new THREE.Vector3(-0.11, 0.75, 0.13), 0.027, brightCopper);
  parts.sphere(0.081, 0, 1.276, 0.022, copper, 1.17);
  parts.box(0.052, 0.042, 0.045, 0, 1.272, 0.095, brightCopper);
  parts.cylinder(0.093, 0.093, 0.038, 0, 1.322, 0.019, brightCopper);
  for (let ray = -3; ray <= 3; ray++) {
    const angle = ray * Math.PI / 7;
    const x = Math.sin(angle);
    const y = Math.cos(angle);
    parts.beam(new THREE.Vector3(x * 0.072, 1.31 + y * 0.044, 0.019),
      new THREE.Vector3(x * 0.184, 1.31 + y * 0.146, 0.011), 0.012, brightCopper);
  }
  parts.beam(new THREE.Vector3(-0.08, 1.13, 0), new THREE.Vector3(-0.216, 1.49, 0.037), 0.041, copper);
  parts.cylinder(0.050, 0.024, 0.12, -0.216, 1.54, 0.037, brightCopper, 8);
  parts.sphere(0.046, -0.216, 1.633, 0.037, gold, 1.41);
  parts.beam(new THREE.Vector3(0.083, 1.136, 0.012), new THREE.Vector3(0.151, 1.011, 0.117), 0.047, copper);
  parts.add(new THREE.BoxGeometry(0.125, 0.22, 0.045).rotateZ(-0.23).translate(0.125, 1.052, 0.135), brightCopper);
}

function capitol(parts: LandmarkParts): void {
  const dome = 0xc0cdd1;
  parts.box(0.98, 0.055, 0.68, 0, 0.14, 0, stone);
  parts.box(0.94, 0.29, 0.50, 0, 0.305, 0, limestone);
  parts.box(0.99, 0.042, 0.56, 0, 0.463, 0, 0xf5eddb);
  parts.box(0.51, 0.34, 0.35, 0, 0.337, 0.15, limestone);
  parts.box(0.51, 0.068, 0.25, 0, 0.17, 0.359, 0xf5eddb);
  parts.box(0.43, 0.18, 0.017, 0, 0.30, 0.329, shade);
  for (const x of [-0.213, -0.106, 0, 0.106, 0.213]) {
    parts.cylinder(0.022, 0.022, 0.275, x, 0.328, 0.36, 0xf8eed9, 8);
  }
  for (const x of [-0.43, -0.33, 0.33, 0.43]) {
    parts.box(0.043, 0.111, 0.016, x, 0.31, 0.253, shade);
  }
  parts.cylinder(0.242, 0.271, 0.08, 0, 0.503, 0, stone, 16);
  parts.cylinder(0.219, 0.232, 0.19, 0, 0.615, 0, limestone, 16);
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    parts.add(new THREE.BoxGeometry(0.037, 0.09, 0.016).rotateY(angle)
      .translate(Math.sin(angle) * 0.226, 0.62, Math.cos(angle) * 0.226), shade);
  }
  parts.cylinder(0.245, 0.245, 0.038, 0, 0.71, 0, 0xf5eddb, 16);
  parts.lathe([[0.242, 0], [0.234, 0.072], [0.203, 0.147], [0.148, 0.208], [0.083, 0.244], [0.04, 0.253]], 0.73, dome);
  parts.cylinder(0.047, 0.052, 0.094, 0, 1.022, 0, limestone);
  parts.sphere(0.031, 0, 1.092, 0, stone, 1.3);
}

function whiteHouse(parts: LandmarkParts): void {
  const white = 0xf4ecdb;
  const slate = 0x546671;
  parts.box(0.98, 0.025, 0.97, 0, 0.119, 0, 0x7c9667);
  parts.box(0.94, 0.052, 0.56, 0, 0.15, 0, stone);
  parts.box(0.88, 0.38, 0.47, 0, 0.36, 0, white);
  parts.box(0.94, 0.037, 0.52, 0, 0.548, 0, white);
  parts.hipRoof(0.91, 0.50, 0.564, 0.096, slate);
  for (const x of [-0.30, 0.30]) parts.box(0.09, 0.11, 0.083, x, 0.64, -0.086, white);
  for (const x of [-0.358, -0.243, -0.112, 0, 0.112, 0.243, 0.358]) {
    parts.box(0.049, 0.076, 0.015, x, 0.43, 0.237, shade);
    parts.box(0.049, 0.089, 0.015, x, 0.284, 0.237, shade);
  }
  parts.box(0.46, 0.04, 0.32, 0, 0.174, 0.30, white);
  for (const x of [-0.182, -0.06, 0.06, 0.182]) {
    parts.cylinder(0.021, 0.025, 0.337, x, 0.353, 0.386, white, 8);
  }
  parts.box(0.46, 0.036, 0.26, 0, 0.527, 0.312, white);
  const pediment = new THREE.Shape();
  pediment.moveTo(-0.236, 0);
  pediment.lineTo(0.236, 0);
  pediment.lineTo(0, 0.13);
  pediment.closePath();
  parts.add(new THREE.ExtrudeGeometry(pediment, { depth: 0.25, bevelEnabled: false })
    .translate(0, 0.544, 0.193), white);
  parts.box(0.18, 0.025, 0.074, 0, 0.143, 0.477, stone);
}

const landmarkBuilders = {
  tiananmen, potalaPalace, templeOfHeaven, orientalPearl,
  empireStateBuilding, statueOfLiberty, capitol, whiteHouse,
};
export type TownLandmark = keyof typeof landmarkBuilders;

const landmarksByTeam: Record<Team, readonly TownLandmark[]> = {
  ally: ['tiananmen', 'potalaPalace', 'templeOfHeaven', 'orientalPearl'],
  enemy: ['empireStateBuilding', 'statueOfLiberty', 'capitol', 'whiteHouse'],
};

export function townLandmarks(team: Team, count: number): (TownLandmark | undefined)[] {
  const landmarks: (TownLandmark | undefined)[] = [...landmarksByTeam[team]];
  // 空位和地标一起洗牌，让地标在地图上随机分布。
  while (landmarks.length < count) landmarks.push(undefined);
  for (let index = landmarks.length - 1; index > 0; index--) {
    const other = THREE.MathUtils.randInt(0, index);
    [landmarks[index], landmarks[other]] = [landmarks[other], landmarks[index]];
  }
  return landmarks.slice(0, count);
}

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
const geometries = new Map<TownLandmark, THREE.BufferGeometry>();

export function createTownLandmark(landmark: TownLandmark): THREE.Mesh {
  let geometry = geometries.get(landmark);
  if (!geometry) {
    const parts = new LandmarkParts();
    parts.box(plinthSize, 0.060, plinthSize, 0, 0.031, 0, 0x8e8579);
    parts.box(1.015, 0.052, 1.015, 0, 0.084, 0, stone);
    landmarkBuilders[landmark](parts);
    geometry = parts.merge();
    geometries.set(landmark, geometry);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = landmark;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
