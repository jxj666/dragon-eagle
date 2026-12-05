import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { TEAM_COLORS, Team } from '../config';
import { PieceDesign, detectionMultiplier, isAirDefenseInfantry, isAntiTankInfantry, isGroundAttackFighter, isSniperInfantry, isStationaryAirDefenseDesign, pieceFamily, type StationaryAirDefenseDesign } from './PieceDesign';
import { INFANTRY_HIP_HEIGHT, INFANTRY_LEFT_LEG_NAME, INFANTRY_RIGHT_LEG_NAME, INFANTRY_UPPER_BODY_NAME } from './InfantryMotion';
import { MODEL_DETAIL } from './ModelDetail';
import { paintCamouflage } from './Camouflage';

type Point = [number, number, number];
type ArmorSection = [width: number, rear: number, front: number];
export const MUZZLE_NAME = 'muzzle';
export const ARTILLERY_BARREL_NAME = 'artillery-barrel';
export const ARTILLERY_TRAVEL_ANGLE = -0.08;
export const ARTILLERY_COMBAT_ANGLE = -0.54;
export const DEPLOYMENT_WEAPON_NAME = 'deployment-weapon';
export const AIR_DEFENSE_COMBAT_ANGLE = -0.48;
export const INFANTRY_WEAPON_TRAVEL_ANGLE = 0.42;
export const INFANTRY_WEAPON_COMBAT_ANGLE = 0;
export const AIR_DEFENSE_INFANTRY_COMBAT_ANGLE = -0.47;
export const MAIN_ROTOR_NAME = 'main-rotor';
export const TAIL_ROTOR_NAME = 'tail-rotor';
export const AIR_DEFENSE_TURRET_NAME = 'air-defense-turret';
export const TANK_TURRET_NAME = 'tank-turret';

/** Combine parts by finish so the extra geometry does not add a draw call per detail. */
class Parts {
  private readonly groups = new Map<number, THREE.BufferGeometry[]>();
  private readonly paintedColors = new Set<number>();

  paint(...colors: number[]): void {
    for (const color of colors) this.paintedColors.add(color);
  }

  add(color: number, geometry: THREE.BufferGeometry, [x, y, z]: Point): void {
    geometry.translate(x, y, z);
    const group = this.groups.get(color) ?? [];
    group.push(geometry);
    this.groups.set(color, group);
  }

  box(color: number, size: Point, at: Point, tilt = 0): void {
    this.add(color, new THREE.BoxGeometry(...size).rotateX(tilt), at);
  }

  sphere(color: number, size: Point, at: Point): void {
    const segments = Math.max(...size) >= 0.10 ? 28 : 12;
    this.add(color, new THREE.SphereGeometry(1, segments * MODEL_DETAIL, 16).scale(...size), at);
  }

  tube(color: number, radius: number, from: Point, to: Point, endRadius = radius): void {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const axis = end.clone().sub(start);
    const outerRadius = Math.max(radius, endRadius);
    const segments = outerRadius >= 0.10 ? 32 : outerRadius >= 0.04 ? 24 : 12;
    const geometry = new THREE.CylinderGeometry(endRadius, radius, axis.length(), segments * MODEL_DETAIL);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    geometry.applyQuaternion(rotation);
    this.add(color, geometry, start.lerp(end, 0.5).toArray());
  }

  tire(radius: number, fromX: number, toX: number, y: number, z: number): void {
    const halfWidth = Math.abs(toX - fromX) / 2;
    const profile = [[0, -0.88], [0.69, -0.88], [0.83, -1], [0.91, -0.96], [0.98, -0.68],
      [1, -0.46], [1, -0.18], [0.996, 0], [1, 0.18], [1, 0.46], [0.98, 0.68], [0.91, 0.96],
      [0.83, 1], [0.69, 0.88], [0, 0.88]];
    const shape = profile.map(([r, x]) => new THREE.Vector2(radius * r, halfWidth * x));
    const tire = new THREE.LatheGeometry(shape, 32 * MODEL_DETAIL);
    const points = tire.getAttribute('position');
    for (let i = 0; i < points.count; i++) {
      const px = points.getX(i);
      const pz = points.getZ(i);
      const axial = points.getY(i) / halfWidth;
      const crown = THREE.MathUtils.smoothstep(Math.hypot(px, pz) / radius, 0.90, 0.995);
      const angle = Math.atan2(px, pz);
      const groove = Math.pow((1 + Math.cos(angle * 4 * MODEL_DETAIL + Math.abs(axial) * 3.4)) / 2, 2);
      const scale = 1 - 0.038 * crown * groove;
      points.setXYZ(i, px * scale, points.getY(i), pz * scale);
    }
    tire.computeVertexNormals();
    this.add(rubber, tire.rotateZ(-Math.PI / 2), [(fromX + toX) / 2, y, z]);
  }

  armor(color: number, bottom: ArmorSection, top: ArmorSection, low: number, high: number): void {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const pos = geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const upper = pos.getY(i) > 0;
      const [width, rear, front] = upper ? top : bottom;
      pos.setXYZ(i, pos.getX(i) * width / 2, upper ? high : low, pos.getZ(i) > 0 ? front : rear);
    }
    geometry.computeVertexNormals();
    this.add(color, geometry, [0, 0, 0]);
  }

  build(muzzlePosition?: Point): THREE.Group {
    const model = new THREE.Group();
    for (const [color, geometries] of this.groups) {
      const geometry = mergeGeometries(geometries);
      for (const part of geometries) part.dispose();
      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.74, ...surfaceFinishes.get(color) });
      const mesh = new THREE.Mesh(geometry, material);
      if (this.paintedColors.has(color)) mesh.userData.camouflage = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      model.add(mesh);
    }
    if (muzzlePosition) {
      const muzzle = new THREE.Object3D();
      muzzle.name = MUZZLE_NAME;
      muzzle.position.set(...muzzlePosition);
      model.add(muzzle);
    }
    return model;
  }

  buildVertexColoredMesh(material: THREE.MeshStandardMaterial): THREE.Mesh {
    const geometries: THREE.BufferGeometry[] = [];
    for (const [hex, parts] of this.groups) {
      const color = new THREE.Color(hex);
      for (const part of parts) {
        const colors = new THREE.Float32BufferAttribute(new Float32Array(part.getAttribute('position').count * 3), 3);
        for (let vertex = 0; vertex < colors.count; vertex++) colors.setXYZ(vertex, color.r, color.g, color.b);
        part.setAttribute('color', colors);
        if (this.paintedColors.size) {
          const mask = new Uint8Array(colors.count).fill(this.paintedColors.has(hex) ? 1 : 0);
          part.setAttribute('camouflageMask', new THREE.Uint8BufferAttribute(mask, 1));
        }
        geometries.push(part);
      }
    }
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    for (const geometry of geometries) geometry.dispose();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

const rubber = 0x242c2b;
const steel = 0x414b49;
const glass = 0x395e65;
const glassHighlight = 0x71949a;
const skin = 0xd5a17e;
const lamps = 0xffe2a7;
const surfaceFinishes = new Map<number, THREE.MeshStandardMaterialParameters>([
  [rubber, { roughness: 0.94 }],
  [steel, { roughness: 0.55, metalness: 0.24 }],
  [glass, { roughness: 0.28, metalness: 0.10 }],
  [glassHighlight, { roughness: 0.32, metalness: 0.08 }],
  [lamps, { roughness: 0.44, emissive: lamps, emissiveIntensity: 0.12 }],
  [skin, { roughness: 0.91 }],
]);
const infantryLegMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });

function infantry(accent: number, eagle: boolean, design: PieceDesign): THREE.Group {
  const p = new Parts();
  const model = new THREE.Group();
  const cloth = eagle ? 0x928762 : 0x698466;
  const vest = eagle ? 0x615843 : 0x465747;
  const trim = eagle ? 0xb8a87c : 0x9bad78;
  p.paint(cloth);

  for (const side of [-1, 1]) {
    const x = side * 0.095;
    const z = side * 0.055;
    const legParts = new Parts();
    legParts.paint(cloth);
    legParts.box(rubber, [0.135, 0.095, 0.24], [0, 0.057 - INFANTRY_HIP_HEIGHT, z + 0.04]);
    legParts.box(steel, [0.146, 0.028, 0.25], [0, 0.022 - INFANTRY_HIP_HEIGHT, z + 0.04]);
    legParts.tube(cloth, 0.068, [0, 0.095 - INFANTRY_HIP_HEIGHT, z], [0, 0.40 - INFANTRY_HIP_HEIGHT, 0], 0.087);
    legParts.box(vest, [0.12, 0.105, 0.063], [0, 0.22 - INFANTRY_HIP_HEIGHT, z + 0.052]);
    legParts.box(trim, [0.103, 0.04, 0.035], [0, 0.255 - INFANTRY_HIP_HEIGHT, z + 0.075]);
    legParts.box(steel, [0.095, 0.023, 0.032], [0, 0.06 - INFANTRY_HIP_HEIGHT, z + 0.147]);
    legParts.box(vest, [0.029, 0.133, 0.068], [side * 0.062, 0.285 - INFANTRY_HIP_HEIGHT, z]);
    legParts.box(vest, [0.100, 0.026, 0.021], [0, 0.100 - INFANTRY_HIP_HEIGHT, z + 0.137]);
    legParts.box(trim, [0.060, 0.031, 0.014], [0, 0.13 - INFANTRY_HIP_HEIGHT, z + 0.134], -0.31);
    const treadCount = 5 * MODEL_DETAIL / 2;
    const treadPitch = 0.18 / treadCount;
    for (let tread = 0; tread < treadCount; tread++) {
      const offset = -0.083 + (tread + 0.5) * treadPitch;
      legParts.box(steel, [0.138, 0.010, treadPitch / 2], [0, 0.013 - INFANTRY_HIP_HEIGHT, z + 0.04 + offset]);
    }
    for (let lace = 0; lace < 4; lace++) {
      legParts.box(vest, [0.060, 0.008, 0.012], [0, 0.105 - INFANTRY_HIP_HEIGHT, z + 0.06 + lace * 0.021]);
    }
    const leg = legParts.buildVertexColoredMesh(infantryLegMaterial);
    leg.name = side < 0 ? INFANTRY_LEFT_LEG_NAME : INFANTRY_RIGHT_LEG_NAME;
    leg.position.set(x, INFANTRY_HIP_HEIGHT, 0);
    model.add(leg);
    p.sphere(cloth, [0.095, 0.105, 0.095], [side * 0.208, 0.622, 0]);
    p.box(vest, [0.066, 0.041, 0.107], [side * 0.246, 0.694, 0.014], -0.28);
    p.box(accent, [0.025, 0.069, 0.091], [side * 0.284, 0.644, 0.008]);
    p.box(trim, [0.027, 0.014, 0.057], [side * 0.287, 0.651, 0.008]);
    p.box(trim, [0.050, 0.105, 0.019], [side * 0.105, 0.615, 0.153], -0.20);
  }

  p.armor(cloth, [0.29, -0.105, 0.105], [0.38, -0.125, 0.125], 0.34, 0.66);
  p.box(vest, [0.31, 0.225, 0.084], [0, 0.525, 0.12]);
  p.box(rubber, [0.315, 0.045, 0.24], [0, 0.365, 0]);
  p.box(steel, [0.066, 0.045, 0.026], [0, 0.369, 0.128]);
  for (const x of [-0.10, 0, 0.10]) {
    p.box(trim, [0.074, 0.113, 0.055], [x, 0.471, 0.167]);
    p.box(vest, [0.078, 0.028, 0.062], [x, 0.514, 0.175]);
    p.box(steel, [0.024, 0.019, 0.012], [x, 0.497, 0.207]);
    p.box(vest, [0.010, 0.073, 0.007], [x - 0.024, 0.465, 0.197]);
    p.box(vest, [0.010, 0.073, 0.007], [x + 0.024, 0.465, 0.197]);
  }
  p.box(vest, [0.255, 0.27, 0.17], [0, 0.522, -0.172]);
  for (const y of [0.46, 0.52, 0.58]) {
    p.box(cloth, [0.194, 0.012, 0.009], [0, y, -0.259]);
  }
  p.box(trim, [0.22, 0.075, 0.05], [0, 0.601, -0.258]);
  p.box(accent, [0.097, 0.045, 0.019], [0, 0.59, -0.285]);
  p.tube(cloth, 0.041, [-0.121, 0.655, -0.201], [0.121, 0.655, -0.201]);
  for (const side of [-1, 1]) {
    p.box(trim, [0.044, 0.153, 0.028], [side * 0.086, 0.514, -0.267]);
    p.box(steel, [0.048, 0.031, 0.028], [side * 0.086, 0.481, -0.276]);
    p.tube(vest, 0.045, [side * 0.087, 0.655, -0.201], [side * 0.104, 0.655, -0.201]);
  }
  p.tube(cloth, 0.093, [0, 0.637, 0.012], [0, 0.700, 0.016], 0.072);
  p.tube(skin, 0.061, [0, 0.684, 0.023], [0, 0.757, 0.024], 0.071);
  p.sphere(skin, [0.113, 0.106, 0.117], [0, 0.820, 0.015]);
  p.sphere(vest, [0.136, 0.077, 0.146], [0, 0.897, -0.008]);
  p.sphere(cloth, [0.130, 0.072, 0.146], [0, 0.920, -0.01]);
  p.box(vest, [0.218, 0.029, 0.150], [0, 0.869, 0.074]);
  if (eagle) {
    p.box(vest, [0.179, 0.049, 0.031], [0, 0.877, 0.130]);
    for (const x of [-0.042, 0.042]) {
      p.box(glass, [0.069, 0.032, 0.019], [x, 0.877, 0.147]);
      p.box(glassHighlight, [0.049, 0.007, 0.006], [x, 0.887, 0.158]);
    }
  } else {
    p.box(trim, [0.136, 0.021, 0.040], [0, 0.878, 0.124]);
    p.box(vest, [0.061, 0.034, 0.016], [0, 0.914, 0.135]);
    p.box(accent, [0.030, 0.016, 0.009], [0, 0.916, 0.147]);
  }
  for (const side of [-1, 1]) {
    p.box(trim, [0.020, 0.060, 0.046], [side * 0.114, 0.920, -0.070], 0.54);
    p.box(rubber, [0.022, 0.063, 0.063], [side * 0.113, 0.831, -0.017]);
    p.box(vest, [0.014, 0.094, 0.018], [side * 0.097, 0.791, 0.052], 0.52);
    p.box(steel, [0.017, 0.022, 0.028], [side * 0.102, 0.774, 0.060], 0.52);
    p.box(vest, [0.008, 0.023, 0.064], [side * 0.131, 0.907, -0.018]);
    for (const z of [-0.039, 0.005]) p.box(trim, [0.009, 0.012, 0.013], [side * 0.133, 0.907, z]);
    p.sphere(steel, [0.012, 0.010, 0.007], [side * 0.043, 0.837, 0.123]);
  }
  p.sphere(skin, [0.024, 0.030, 0.020], [0, 0.804, 0.126]);

  const airDefense = isAirDefenseInfantry(design);
  const antiTank = isAntiTankInfantry(design);
  const sniper = isSniperInfantry(design);
  if (design === 'airborneJavelin') {
    p.box(vest, [0.26, 0.30, 0.16], [0, 0.55, -0.17]);
    for (const side of [-1, 1]) p.box(trim, [0.033, 0.26, 0.025], [side * 0.092, 0.57, 0.18]);
  }
  let body: THREE.Group;
  if (airDefense || antiTank || sniper) {
    const arms = new Parts();
    arms.paint(cloth);
    const muzzle = sniper
      ? infantryRifle(arms, cloth, vest, eagle, true)
      : shoulderLauncher(arms, cloth, vest, trim, eagle, airDefense);
    const weapon = arms.build(muzzle);
    const pose = new THREE.Group();
    pose.name = DEPLOYMENT_WEAPON_NAME;
    pose.position.y = 0.60;
    pose.rotation.x = INFANTRY_WEAPON_TRAVEL_ANGLE;
    weapon.position.y = -pose.position.y;
    pose.add(weapon);
    body = p.build();
    body.add(pose);
  } else if (design === 'm252') {
    p.tube(cloth, 0.061, [-0.20, 0.60, 0.02], [-0.16, 0.48, 0.19]);
    p.tube(cloth, 0.061, [0.20, 0.60, 0.02], [0.17, 0.47, 0.20]);
    p.box(steel, [0.31, 0.05, 0.28], [0.13, 0.04, 0.23]);
    p.tube(steel, 0.06, [0.13, 0.07, 0.23], [0.13, 0.73, 0.57]);
    for (const side of [-1, 1]) p.tube(vest, 0.025, [0.13 + side * 0.18, 0.04, 0.60], [0.13, 0.41, 0.41]);
    body = p.build([0.13, 0.73, 0.57]);
  } else {
    if (design === 'm249') {
      p.box(vest, [0.14, 0.12, 0.14], [0.18, 0.49, 0.25]);
      p.tube(steel, 0.019, [0.151, 0.585, 0.54], [0.151, 0.585, 0.68]);
    }
    const muzzle = infantryRifle(p, cloth, vest, eagle || design === 'qbz191', false);
    if (design === 'm249') muzzle[2] = 0.68;
    body = p.build(muzzle);
  }
  const upperBody = new THREE.Group();
  upperBody.name = INFANTRY_UPPER_BODY_NAME;
  upperBody.position.y = INFANTRY_HIP_HEIGHT;
  body.position.y = -INFANTRY_HIP_HEIGHT;
  upperBody.add(body);
  model.add(upperBody);
  return model;
}

function infantryRifle(p: Parts, cloth: number, vest: number, carbineStyle: boolean, sniper: boolean): Point {
  p.tube(cloth, 0.063, [0.22, 0.602, 0.02], [0.24, 0.47, 0.134]);
  p.tube(cloth, 0.055, [0.24, 0.47, 0.134], [0.135, 0.535, 0.239]);
  p.tube(cloth, 0.062, [-0.21, 0.60, 0.025], [-0.22, 0.479, 0.15]);
  p.tube(cloth, 0.053, [-0.22, 0.479, 0.15], [0.096, 0.544, 0.32]);
  p.sphere(skin, [0.051, 0.047, 0.056], [0.135, 0.54, 0.234]);
  p.sphere(skin, [0.052, 0.041, 0.06], [0.102, 0.544, 0.323]);

  p.box(steel, [0.073, 0.082, 0.29], [0.151, 0.586, 0.21]);
  p.box(carbineStyle ? rubber : vest, [0.078, carbineStyle ? 0.058 : 0.089, carbineStyle ? 0.19 : 0.18], [0.151, 0.578, 0.04]);
  p.box(carbineStyle ? steel : vest, [0.073, 0.063, 0.136], [0.151, 0.579, 0.355]);
  p.box(rubber, [0.046, 0.085, 0.041], [0.151, 0.526, carbineStyle || sniper ? 0.142 : 0.266], 0.23);
  p.box(rubber, [0.052, sniper ? 0.068 : 0.112, 0.057], [0.151, 0.514, carbineStyle || sniper ? 0.253 : 0.121], -0.19);
  const muzzleZ = sniper ? (carbineStyle ? 0.78 : 0.83) : (carbineStyle ? 0.57 : 0.52);
  p.tube(steel, 0.020, [0.151, 0.585, 0.39], [0.151, 0.585, muzzleZ - 0.01]);
  p.tube(rubber, 0.029, [0.151, 0.585, muzzleZ - 0.042], [0.151, 0.585, muzzleZ]);
  p.box(rubber, [0.049, 0.034, 0.18], [0.151, 0.642, 0.212]);
  if (sniper) {
    p.box(carbineStyle ? 0xb29b73 : steel, [0.067, 0.059, 0.26], [0.151, 0.574, 0.367]);
    p.box(steel, [0.057, 0.029, 0.04], [0.151, 0.662, 0.126]);
    p.box(steel, [0.057, 0.029, 0.04], [0.151, 0.662, 0.285]);
    p.tube(steel, 0.032, [0.151, 0.681, 0.074], [0.151, 0.681, 0.354], 0.039);
    p.tube(glass, 0.030, [0.151, 0.681, 0.354], [0.151, 0.681, 0.361]);
  } else if (carbineStyle) {
    p.box(glass, [0.047, 0.046, 0.09], [0.151, 0.663, 0.238]);
    p.box(steel, [0.027, 0.074, 0.025], [0.151, 0.625, 0.407]);
  } else {
    p.box(steel, [0.045, 0.021, 0.158], [0.151, 0.692, 0.233]);
    for (const z of [0.174, 0.294]) p.box(steel, [0.033, 0.051, 0.025], [0.151, 0.667, z]);
  }
  return [0.151, 0.585, muzzleZ];
}

function shoulderLauncher(p: Parts, cloth: number, vest: number, trim: number, eagle: boolean, airDefense: boolean): Point {
  const x = 0.245;
  const y = 0.78;
  const front = airDefense ? (eagle ? 0.72 : 0.67) : (eagle ? 0.62 : 0.56);
  const radius = airDefense ? 0.058 : 0.074;
  p.tube(cloth, 0.064, [0.217, 0.61, 0.02], [0.29, 0.52, 0.14]);
  p.tube(cloth, 0.054, [0.29, 0.52, 0.14], [x, 0.68, 0.20]);
  p.tube(cloth, 0.064, [-0.215, 0.61, 0.02], [-0.18, 0.49, 0.16]);
  p.tube(cloth, 0.053, [-0.18, 0.49, 0.16], [0.16, 0.66, 0.33]);
  p.sphere(skin, [0.047, 0.050, 0.051], [x, 0.67, 0.20]);
  p.sphere(skin, [0.044, 0.045, 0.053], [0.16, 0.67, 0.33]);

  p.tube(vest, radius, [x, y, -0.30], [x, y, front]);
  p.tube(trim, radius + 0.005, [x, y, 0.37], [x, y, 0.41]);
  p.tube(rubber, radius + (airDefense ? 0.01 : 0.032), [x, y, -0.32], [x, y, -0.24]);
  p.tube(rubber, radius + (airDefense ? 0.012 : 0.035), [x, y, front - 0.065], [x, y, front + 0.01]);
  p.tube(steel, radius - 0.011, [x, y, front + 0.01], [x, y, front + 0.012]);
  if (airDefense) {
    p.box(steel, [0.072, 0.105, 0.144], [x - 0.011, 0.693, 0.22]);
    p.box(trim, [0.051, 0.061, 0.148], [x - 0.062, 0.775, 0.317]);
  } else {
    p.box(steel, [eagle ? 0.166 : 0.13, 0.119, 0.21], [x - 0.027, 0.697, 0.245]);
    p.box(glass, [0.061, 0.057, 0.017], [x - 0.069, 0.718, 0.357]);
    p.box(trim, [0.027, 0.077, 0.105], [x + 0.053, 0.701, 0.219]);
  }
  return [x, y, front + 0.016];
}

function grabHandle(p: Parts, x: number, y: number, z: number, width: number): void {
  p.box(steel, [width, 0.014, 0.019], [x, y + 0.018, z]);
  for (const side of [-1, 1]) {
    p.box(steel, [0.018, 0.024, 0.019], [x + side * (width / 2 - 0.008), y + 0.006, z]);
  }
}

function undercarriage(p: Parts, wheels: number, span: number, hull: number, trim: number, accent: number): void {
  const wheelCenter = 0.166;
  const radius = 0.122;
  const halfSpan = span / 2;
  const trackProfile = (path: THREE.Path, r: number) => {
    path.moveTo(-halfSpan, -r);
    path.lineTo(halfSpan, -r);
    path.absarc(halfSpan, 0, r, -Math.PI / 2, Math.PI / 2);
    path.lineTo(-halfSpan, r);
    path.absarc(-halfSpan, 0, r, Math.PI / 2, 3 * Math.PI / 2);
    path.closePath();
  };
  const shape = new THREE.Shape();
  const opening = new THREE.Path();
  trackProfile(shape, radius);
  trackProfile(opening, radius - 0.024);
  shape.holes.push(opening);
  const track = fighterPanel(shape, 0.22).translate(0, 0, -0.11).rotateY(Math.PI / 2);
  const links = 16 * MODEL_DETAIL;
  const spacing = span / links;
  for (const side of [-1, 1]) {
    const x = side * 0.365;
    p.add(rubber, track.clone(), [x, wheelCenter, 0]);
    for (let i = 0; i < wheels; i++) {
      const end = i === 0 || i === wheels - 1;
      const y = end ? wheelCenter : 0.148;
      const z = THREE.MathUtils.lerp(-halfSpan, halfSpan, i / (wheels - 1));
      p.tube(rubber, end ? 0.106 : 0.086, [x - 0.067, y, z], [x + 0.067, y, z]);
      p.tube(steel, end ? 0.085 : 0.073, [x, y, z], [side * 0.470, y, z]);
      p.tube(trim, 0.054, [side * 0.467, y, z], [side * 0.482, y, z]);
      p.tube(rubber, 0.025, [side * 0.481, y, z], [side * 0.489, y, z]);
      for (let bolt = 0; bolt < 6; bolt++) {
        const angle = bolt * Math.PI / 3;
        p.box(steel, [0.008, 0.011, 0.011], [side * 0.484, y + 0.039 * Math.cos(angle), z + 0.039 * Math.sin(angle)]);
      }
    }
    for (let i = 0; i < links; i++) {
      const z = (i + 0.5) * spacing - halfSpan;
      for (const sign of [-1, 1]) {
        p.box(steel, [0.226, 0.012, spacing * 0.7], [x, wheelCenter + sign * radius, z]);
      }
    }
    const turnLinks = Math.round(Math.PI * radius / spacing);
    for (const end of [-1, 1]) {
      for (let i = 0; i < turnLinks; i++) {
        const angle = ((i + 0.5) / turnLinks - 0.5) * Math.PI;
        const y = wheelCenter + radius * Math.sin(angle);
        const z = end * (halfSpan + radius * Math.cos(angle));
        p.box(steel, [0.226, 0.012, spacing * 0.7], [x, y, z], end * (Math.PI / 2 - angle));
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = span * ((i + 0.5) / 4 - 0.5);
      p.box(i % 2 === 0 ? hull : trim, [0.08, 0.103, span / 4 - 0.015], [side * 0.466, 0.305, z]);
      p.box(steel, [0.012, 0.028, 0.044], [side * 0.506, 0.337, z]);
      for (const offset of [-0.08, 0.08]) {
        p.box(steel, [0.008, 0.017, 0.018], [side * 0.505, 0.304, z + offset]);
      }
    }
    p.box(hull, [0.035, 0.022, span * 0.91], [side * 0.49, 0.357, 0]);
    p.box(accent, [0.016, 0.052, 0.13], [side * 0.508, 0.312, 0.12]);
  }
  track.dispose();
}

function deckDetails(p: Parts, rear: number, front: number, top: number, trim: number): void {
  for (const side of [-1, 1]) {
    p.box(steel, [0.135, 0.087, 0.089], [side * 0.347, 0.37, front]);
    p.box(lamps, [0.08, 0.035, 0.02], [side * 0.347, 0.38, front + 0.051]);
    for (const offset of [-0.023, 0.023]) {
      p.box(steel, [0.007, 0.052, 0.012], [side * 0.347 + offset, 0.38, front + 0.061]);
    }
    p.box(steel, [0.058, 0.048, 0.068], [side * 0.195, 0.367, front - 0.055]);
    p.box(trim, [0.038, 0.016, 0.072], [side * 0.195, 0.399, front - 0.055]);
    p.box(rubber, [0.11, 0.022, 0.27], [side * 0.243, top + 0.012, rear]);
    p.box(trim, [0.12, 0.02, 0.024], [side * 0.243, top + 0.026, rear]);
  }
  for (let i = 1; i <= 4 * MODEL_DETAIL; i++) {
    for (const side of [-1, 1]) {
      p.box(trim, [0.115, 0.018, 0.014 / MODEL_DETAIL], [side * 0.243, top + 0.026, rear - i * 0.043 / MODEL_DETAIL]);
    }
  }
}

function hatch(p: Parts, x: number, y: number, z: number, color: number, radius: number): void {
  p.tube(rubber, radius, [x, y, z], [x, y + 0.028, z]);
  p.tube(color, radius * 0.86, [x, y + 0.029, z], [x, y + 0.053, z]);
  p.box(steel, [radius, 0.025, 0.025], [x, y + 0.064, z - radius * 0.33]);
}

function antenna(p: Parts, x: number, y: number, z: number): void {
  p.tube(steel, 0.028, [x, y, z], [x, y + 0.09, z]);
  p.tube(rubber, 0.011, [x, y + 0.09, z], [x + 0.025, y + 0.37, z - 0.045], 0.006);
}

function mountTankTurret(body: Parts, turret: THREE.Group, pivotZ: number): THREE.Group {
  const model = body.build();
  const pivot = new THREE.Group();
  pivot.name = TANK_TURRET_NAME;
  pivot.position.z = pivotZ;
  turret.position.z = -pivotZ;
  pivot.add(turret);
  model.add(pivot);
  return model;
}

function tank(accent: number, abrams: boolean): THREE.Group {
  const body = new Parts();
  const p = new Parts();
  const hull = abrams ? 0x9f9065 : 0x648063;
  const trim = abrams ? 0xc4ad79 : 0x84956f;
  const panel = abrams ? 0x7e7254 : 0x526b59;
  body.paint(hull, panel);
  p.paint(hull, panel);

  undercarriage(body, abrams ? 7 : 6, 1.14, hull, trim, accent);
  body.armor(panel, [0.75, -0.71, 0.65], [0.85, -0.73, 0.79], 0.13, 0.29);
  body.armor(hull, [0.92, -0.74, 0.81], [0.85, -0.69, 0.53], 0.285, 0.49);
  body.box(trim, [0.78, 0.032, 0.25], [0, 0.477, 0.56], -0.43);
  deckDetails(body, -0.52, 0.662, 0.49, trim);
  body.tube(steel, 0.287, [0, 0.479, -0.038], [0, 0.54, -0.038]);
  if (abrams) {
    p.armor(panel, [0.69, -0.53, 0.34], [0.84, -0.58, 0.325], 0.52, 0.625);
    p.armor(hull, [0.86, -0.58, 0.37], [0.73, -0.52, 0.17], 0.62, 0.79);
    p.box(trim, [0.71, 0.046, 0.30], [0, 0.724, -0.57]);
    p.box(steel, [0.64, 0.025, 0.113], [0, 0.758, -0.677]);
    for (const x of [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25]) {
      p.box(trim, [0.029, 0.025, 0.106], [x, 0.777, -0.677]);
    }
    for (const side of [-1, 1]) {
      p.add(hull, new THREE.BoxGeometry(0.27, 0.132, 0.115).rotateX(-0.82).rotateY(-side * 0.24), [side * 0.225, 0.688, 0.314]);
      p.box(panel, [0.063, 0.064, 0.31], [side * 0.35, 0.732, -0.49]);
      p.box(trim, [0.035, 0.021, 0.27], [side * 0.389, 0.759, -0.49]);
      p.box(steel, [0.018, 0.022, 0.24], [side * 0.372, 0.704, -0.532]);
    }
    p.box(panel, [0.60, 0.044, 0.025], [0, 0.703, -0.713]);
    for (const x of [-0.283, -0.143, 0, 0.143, 0.283]) {
      p.box(trim, [0.019, 0.071, 0.022], [x, 0.728, -0.713]);
    }
  } else {
    p.armor(panel, [0.65, -0.40, 0.36], [0.77, -0.42, 0.43], 0.52, 0.64);
    p.armor(hull, [0.76, -0.42, 0.43], [0.59, -0.36, 0.23], 0.63, 0.79);
    for (const side of [-1, 1]) {
      for (const offset of [0.173, 0.256, 0.333]) {
        p.add(trim, new THREE.BoxGeometry(0.081, 0.054, 0.167).rotateX(-0.57).rotateY(side * 0.35),
          [side * offset, 0.702, 0.381 - offset * 0.20]);
      }
      p.box(panel, [0.100, 0.053, 0.21], [side * 0.322, 0.776, -0.027]);
      p.box(trim, [0.060, 0.021, 0.155], [side * 0.343, 0.807, -0.026]);
      for (const z of [-0.13, -0.07, -0.01]) {
        p.box(steel, [0.013, 0.022, 0.035], [side * 0.368, 0.777, z]);
      }
    }
    p.box(panel, [0.43, 0.08, 0.116], [0, 0.65, -0.455]);
  }
  for (const side of [-1, 1]) {
    const x = side * 0.365;
    body.box(panel, [0.111, 0.07, 0.078], [x, 0.416, 0.692], -0.39);
    body.box(lamps, [0.073, 0.032, 0.015], [x, 0.411, 0.736], -0.39);
    if (abrams) {
      body.box(hull, [0.035, 0.10, 0.34], [side * 0.447, 0.255, 0.496]);
      body.box(hull, [0.035, 0.10, 0.34], [side * 0.447, 0.255, 0.144]);
    }
  }

  hatch(p, -0.185, 0.79, -0.12, trim, 0.098);
  hatch(p, 0.167, 0.79, -0.13, hull, 0.087);
  p.box(steel, [0.089, 0.106, 0.105], [0.21, 0.821, 0.085]);
  p.box(glass, [0.06, 0.048, 0.025], [0.21, 0.827, 0.145]);
  p.box(trim, [0.063, 0.012, 0.017], [0.21, 0.854, 0.151]);
  grabHandle(body, -0.22, 0.49, 0.411, 0.115);
  grabHandle(body, 0.22, 0.49, 0.411, 0.115);
  p.box(steel, [0.19, 0.028, 0.13], [0.02, 0.795, -0.375]);
  for (const z of [-0.415, -0.375, -0.335]) p.box(trim, [0.147, 0.018, 0.014], [0.02, 0.816, z]);
  antenna(p, -0.26, 0.77, -0.39);
  antenna(p, 0.29, 0.75, abrams ? -0.52 : -0.33);
  p.box(accent, [0.18, 0.024, 0.09], [0, 0.796, -0.26]);

  p.box(panel, [0.19, 0.145, 0.135], [0, 0.665, 0.375]);
  p.tube(steel, 0.061, [0, 0.68, 0.40], [0, 0.68, 0.58], 0.046);
  p.tube(hull, 0.043, [0, 0.68, 0.57], [0, 0.68, 1.28], 0.032);
  const collar = abrams ? 0.77 : 0.94;
  p.tube(panel, 0.059, [0, 0.68, collar], [0, 0.68, collar + 0.15], 0.047);
  p.tube(steel, 0.037, [0, 0.68, 1.245], [0, 0.68, 1.29]);
  p.tube(rubber, 0.021, [0, 0.68, 1.29], [0, 0.68, 1.296]);
  return mountTankTurret(body, p.build([0, 0.68, 1.296]), -0.038);
}

const tankVariants = {
  type59: { hull: 0x6e7950, trim: 0xa3ac78, panel: 0x505f42, wheels: 5, span: 1.04, roof: 0.46, turretWidth: 0.66, turretTop: 0.76, turretRear: -0.36, muzzle: 1.18 },
  type15: { hull: 0x778d72, trim: 0xb0be9b, panel: 0x506b5c, wheels: 6, span: 1.00, roof: 0.43, turretWidth: 0.61, turretTop: 0.69, turretRear: -0.40, muzzle: 1.21 },
  type96: { hull: 0x546f5c, trim: 0x879e82, panel: 0x3c5149, wheels: 6, span: 1.15, roof: 0.49, turretWidth: 0.78, turretTop: 0.77, turretRear: -0.45, muzzle: 1.31 },
  booker: { hull: 0xa18e6a, trim: 0xcbbb95, panel: 0x77684f, wheels: 6, span: 1.11, roof: 0.47, turretWidth: 0.76, turretTop: 0.78, turretRear: -0.55, muzzle: 1.24 },
  ptz89: { hull: 0x64765b, trim: 0x8a9872, panel: 0x506048, wheels: 6, span: 1.08, roof: 0.45, turretWidth: 0.69, turretTop: 0.77, turretRear: -0.60, muzzle: 1.43 },
};

function variantTank(accent: number, design: keyof typeof tankVariants): THREE.Group {
  const body = new Parts();
  const p = new Parts();
  const { hull, trim, panel, wheels, span, roof, turretWidth, turretTop, turretRear, muzzle } = tankVariants[design];
  body.paint(hull, panel);
  p.paint(hull, panel);
  const end = span / 2;
  const rounded = design === 'type59';
  const pivotZ = design === 'ptz89' ? -0.22 : -0.04;
  undercarriage(body, wheels, span, hull, trim, accent);
  body.armor(panel, [0.75, -end - 0.12, end + 0.08], [0.87, -end - 0.16, end + 0.16], 0.13, 0.29);
  body.armor(hull, [0.91, -end - 0.16, end + 0.17], [0.84, -end - 0.12, end - 0.06], 0.28, roof);
  deckDetails(body, -end + 0.06, end + 0.08, roof, trim);
  body.tube(panel, turretWidth * 0.36, [0, roof, pivotZ], [0, roof + 0.055, pivotZ]);

  const gunY = roof + 0.16;
  if (rounded) {
    p.sphere(hull, [turretWidth * 0.5, turretTop - gunY, 0.32], [0, gunY, -0.02]);
    p.tube(trim, 0.302, [0, gunY + 0.041, -0.02], [0, gunY + 0.058, -0.02], 0.290);
    for (const x of [-0.25, 0.25]) {
      body.tube(trim, 0.072, [x, roof + 0.025, -0.72], [x, roof + 0.025, -0.47]);
      for (const z of [-0.64, -0.52]) {
        body.tube(steel, 0.079, [x, roof + 0.025, z], [x, roof + 0.025, z + 0.020]);
      }
      body.box(panel, [0.104, 0.036, 0.101], [x, roof + 0.013, 0.36], -0.29);
      grabHandle(body, x, roof + 0.022, 0.366, 0.065);
    }
  } else {
    p.armor(panel, [turretWidth * 0.88, turretRear, 0.24], [turretWidth, turretRear, 0.34], roof + 0.05, roof + 0.14);
    p.armor(hull, [turretWidth, turretRear, 0.34], [turretWidth * 0.83, turretRear + 0.03, 0.17], roof + 0.13, turretTop);
    for (const side of [-1, 1]) {
      p.box(trim, [0.15, 0.04, 0.13], [side * turretWidth * 0.30, turretTop - 0.061, 0.25], -0.56);
      p.box(panel, [0.045, 0.076, 0.15], [side * turretWidth * 0.49, gunY + 0.04, turretRear + 0.20]);
    }
  }
  switch (design) {
    case 'type15':
      for (const side of [-1, 1]) {
        body.box(trim, [0.062, 0.041, 0.42], [side * 0.42, roof - 0.006, 0.074]);
        body.box(panel, [0.12, 0.033, 0.22], [side * 0.257, roof + 0.015, 0.285], -0.36);
        for (const z of [-0.110, 0.009, 0.127, 0.246]) {
          body.box(panel, [0.022, 0.030, 0.062], [side * 0.452, roof - 0.006, z]);
        }
      }
      p.box(steel, [0.096, 0.067, 0.088], [-0.143, turretTop + 0.030, 0.053]);
      p.box(glass, [0.067, 0.033, 0.028], [-0.143, turretTop + 0.026, 0.104]);
      break;
    case 'type96':
      for (const side of [-1, 1]) {
        for (const z of [-0.09, 0.04, 0.17]) {
          p.box(panel, [0.119, 0.061, 0.113], [side * 0.32, turretTop - 0.010, z], -0.30);
          p.box(trim, [0.10, 0.024, 0.098], [side * 0.322, turretTop + 0.030, z], -0.30);
        }
        body.box(trim, [0.115, 0.032, 0.225], [side * 0.224, roof + 0.013, 0.295], -0.33);
      }
      break;
    case 'booker':
      p.box(panel, [0.68, 0.075, 0.18], [0, gunY + 0.015, turretRear - 0.025]);
      for (const x of [-0.24, 0, 0.24]) {
        p.box(trim, [0.14, 0.028, 0.15], [x, gunY + 0.065, turretRear - 0.025]);
        p.box(steel, [0.114, 0.032, 0.027], [x, gunY + 0.064, turretRear - 0.113]);
        grabHandle(p, x, gunY + 0.077, turretRear - 0.042, 0.09);
      }
      p.box(trim, [0.63, 0.027, 0.035], [0, gunY + 0.111, turretRear - 0.121]);
      break;
    case 'ptz89':
      p.box(trim, [0.49, 0.036, 0.16], [0, turretTop, -0.40]);
      for (const z of [0.44, 0.50, 0.56]) body.box(panel, [0.28, 0.018, 0.025], [-0.19, roof + 0.016, z]);
      break;
  }

  const hatchBase = rounded ? turretTop - 0.025 : turretTop;
  hatch(p, -0.125, hatchBase, -0.09, trim, 0.077);
  p.box(steel, [0.103, 0.089, 0.098], [0.145, turretTop + 0.015, 0.016]);
  p.box(glass, [0.067, 0.039, 0.026], [0.145, turretTop + 0.017, 0.069]);
  p.box(trim, [0.071, 0.014, 0.024], [0.145, turretTop + 0.041, 0.078]);
  p.box(accent, [0.12, 0.018, 0.07], [0.10, hatchBase + 0.005, -0.17]);
  antenna(rounded ? body : p, 0.20, rounded ? roof : roof + 0.15, turretRear + 0.025);

  p.box(panel, [0.17, 0.105, 0.13], [0, gunY, 0.31]);
  const articulated = design === 'ptz89';
  const barrel = articulated ? new Parts() : p;
  const hingeZ = 0.35;
  const at = (z: number): Point => articulated ? [0, 0, z - hingeZ] : [0, gunY, z];
  barrel.tube(steel, 0.053, at(hingeZ), at(0.48));
  barrel.tube(hull, 0.042, at(0.45), at(muzzle), 0.027);
  barrel.tube(trim, 0.052, at(0.72), at(0.85), 0.044);
  barrel.tube(steel, 0.038, at(muzzle - 0.044), at(muzzle));
  barrel.tube(rubber, 0.019, at(muzzle), at(muzzle + 0.006));
  const tip = at(muzzle + 0.006);
  if (!articulated) return mountTankTurret(body, p.build(tip), pivotZ);

  const gun = barrel.build(tip);
  gun.name = DEPLOYMENT_WEAPON_NAME;
  gun.position.set(0, gunY, hingeZ);
  gun.rotation.x = 0.13;
  const turret = p.build();
  turret.add(gun);
  return mountTankTurret(body, turret, pivotZ);
}

/** Contemporary tracked vehicle silhouettes share the low hull and full-length side armor. */
function type100Vehicle(accent: number, support: boolean): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0x637961;
  const panel = 0x43594c;
  const trim = 0x91a184;
  const roof = support ? 0.61 : 0.51;
  const pivot = support ? -0.10 : 0.018;
  const gunY = roof + (support ? 0.16 : 0.13);
  const muzzle = support ? 0.88 : 1.39;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  undercarriage(body, 6, 1.20, hull, panel, accent);
  body.armor(panel, [0.78, -0.76, 0.70], [0.96, -0.81, 0.84], 0.15, 0.33);
  body.armor(hull, [0.95, -0.81, 0.86], [0.84, -0.75, support ? 0.33 : 0.49], 0.32, roof);
  deckDetails(body, -0.41, 0.73, roof, trim);
  for (const side of [-1, 1]) {
    for (const z of [-0.43, -0.14, 0.15, 0.44]) {
      body.box(hull, [0.075, 0.125, 0.28], [side * 0.474, 0.325, z]);
      body.box(panel, [0.012, 0.025, 0.236], [side * 0.514, 0.283, z]);
    }
    body.box(panel, [0.11, 0.041, 0.18], [side * 0.29, roof - 0.012, support ? 0.41 : 0.51], -0.45);
    body.box(accent, [0.012, 0.055, 0.16], [side * 0.51, 0.367, -0.16]);
    body.box(trim, [0.14, 0.035, 0.15], [side * 0.25, roof + 0.006, -0.62]);
    antenna(body, side * 0.335, roof, -0.64);
  }
  body.tube(panel, support ? 0.25 : 0.32, [0, roof, pivot], [0, roof + 0.05, pivot]);

  if (support) {
    body.box(panel, [0.61, 0.29, 0.047], [0, 0.46, -0.771], 0.12);
    body.box(trim, [0.06, 0.041, 0.029], [0.19, 0.47, -0.800]);
    turret.armor(panel, [0.53, -0.37, 0.20], [0.49, -0.30, 0.16], roof + 0.055, roof + 0.26);
    for (const side of [-1, 1]) {
      turret.box(hull, [0.105, 0.115, 0.25], [side * 0.275, gunY + 0.024, -0.13]);
      turret.box(trim, [0.115, 0.025, 0.22], [side * 0.277, gunY + 0.090, -0.13]);
    }
  } else {
    turret.armor(panel, [0.65, -0.47, 0.23], [0.83, -0.45, 0.39], roof + 0.04, roof + 0.14);
    turret.armor(hull, [0.83, -0.45, 0.39], [0.61, -0.41, 0.24], roof + 0.14, roof + 0.25);
    for (const side of [-1, 1]) {
      turret.box(panel, [0.067, 0.07, 0.31], [side * 0.38, roof + 0.184, -0.08]);
      turret.box(trim, [0.09, 0.035, 0.18], [side * 0.26, roof + 0.25, -0.29]);
    }
  }
  turret.box(steel, [0.108, 0.083, 0.10], [-0.145, roof + 0.28, 0.02]);
  turret.box(glass, [0.073, 0.036, 0.021], [-0.145, roof + 0.291, 0.078]);
  turret.box(accent, [0.115, 0.017, 0.088], [0.13, roof + 0.257, -0.16]);
  turret.box(panel, [0.16, 0.11, 0.12], [0, gunY, support ? 0.20 : 0.39]);
  turret.tube(steel, support ? 0.035 : 0.060, [0, gunY, support ? 0.24 : 0.44], [0, gunY, muzzle], support ? 0.022 : 0.035);
  turret.tube(hull, support ? 0.041 : 0.067, [0, gunY, support ? 0.27 : 0.48], [0, gunY, support ? 0.37 : 0.82]);
  turret.tube(rubber, support ? 0.018 : 0.028, [0, gunY, muzzle], [0, gunY, muzzle + 0.006]);
  return mountTankTurret(body, turret.build([0, gunY, muzzle + 0.006]), pivot);
}

function type86InfantryVehicle(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0x697857;
  const panel = 0x505e46;
  const trim = 0x8b9678;
  const roof = 0.46;
  body.paint(hull, panel);
  turret.paint(hull, panel);
  undercarriage(body, 6, 1.13, hull, trim, accent);
  body.armor(panel, [0.68, -0.71, 0.67], [0.93, -0.78, 0.96], 0.13, 0.32);
  body.armor(hull, [0.93, -0.78, 0.96], [0.79, -0.72, 0.38], 0.32, roof);
  deckDetails(body, -0.51, 0.64, roof, trim);
  hatch(body, -0.23, roof, 0.29, hull, 0.084);
  body.box(glass, [0.10, 0.035, 0.027], [-0.23, roof + 0.032, 0.38]);
  for (const side of [-1, 1]) {
    body.box(panel, [0.105, 0.047, 1.41], [side * 0.44, 0.335, -0.025]);
    body.box(hull, [0.29, 0.16, 0.04], [side * 0.163, 0.345, -0.76]);
    body.box(accent, [0.023, 0.052, 0.10], [side * 0.438, 0.359, -0.48]);
  }
  const pivotZ = -0.085;
  const gunY = roof + 0.15;
  turret.tube(panel, 0.204, [0, roof, pivotZ], [0, roof + 0.053, pivotZ]);
  turret.armor(hull, [0.43, -0.31, 0.13], [0.32, -0.235, 0.072], roof + 0.046, roof + 0.189);
  hatch(turret, -0.065, roof + 0.19, -0.12, trim, 0.074);
  turret.box(panel, [0.156, 0.108, 0.115], [0, gunY, 0.13]);
  turret.tube(hull, 0.044, [0, gunY, 0.175], [0, gunY, 0.67], 0.031);
  turret.tube(rubber, 0.027, [0, gunY, 0.669], [0, gunY, 0.68]);
  antenna(body, 0.31, roof, -0.59);
  return mountTankTurret(body, turret.build([0, gunY, 0.68]), pivotZ);
}

function fightingVehicle(accent: number, bradley: boolean): THREE.Group {
  const p = new Parts();
  const hull = bradley ? 0xa89873 : 0x688470;
  const trim = bradley ? 0xc3b187 : 0x8fa784;
  const panel = bradley ? 0x81745c : 0x4d655c;
  p.paint(hull, panel);

  undercarriage(p, 6, 1.03, hull, trim, accent);
  p.armor(panel, [0.75, -0.61, 0.6], [0.85, -0.68, 0.73], 0.13, 0.29);
  p.armor(hull, [0.90, -0.67, 0.75], [0.79, -0.63, bradley ? 0.35 : 0.46], 0.28, bradley ? 0.62 : 0.54);
  const roof = bradley ? 0.62 : 0.54;
  deckDetails(p, -0.42, 0.61, roof, trim);
  p.box(panel, [0.49, 0.24, 0.035], [0, 0.38, -0.663]);
  p.box(trim, [0.38, 0.16, 0.036], [0, 0.388, -0.679]);
  p.box(steel, [0.22, bradley ? 0.022 : 0.037, 0.013], [0, bradley ? 0.395 : 0.428, -0.690]);
  for (const side of [-1, 1]) {
    p.box(steel, [0.045, 0.12, 0.028], [side * 0.26, 0.39, -0.676]);
    p.box(accent, [0.042, 0.033, 0.028], [side * 0.32, 0.41, -0.666]);
    p.box(panel, [0.080, 0.037, 0.152], [side * 0.359, roof - 0.084, 0.452], -0.63);
    p.box(trim, [0.073, 0.015, 0.142], [side * 0.355, roof - 0.066, 0.452], -0.63);
    if (bradley) {
      p.box(panel, [0.095, 0.099, 0.30], [side * 0.38, 0.57, -0.47]);
      p.box(trim, [0.085, 0.035, 0.26], [side * 0.391, 0.62, -0.47]);
      p.box(steel, [0.02, 0.036, 0.075], [side * 0.424, 0.58, -0.44]);
      for (const y of [0.334, 0.434]) {
        p.box(panel, [0.060, 0.033, 0.017], [side * 0.188, y, -0.702]);
      }
    } else {
      p.box(panel, [0.13, 0.028, 0.22], [side * 0.273, 0.526, 0.376], -0.43);
      p.box(trim, [0.108, 0.028, 0.12], [side * 0.294, 0.552, -0.48]);
      grabHandle(p, side * 0.28, roof, -0.50, 0.081);
    }
  }
  p.box(steel, [0.029, 0.041, 0.019], [bradley ? 0.143 : -0.14, 0.446, -0.704]);
  p.box(trim, [0.221, 0.023, 0.172], [0, roof + 0.014, -0.464]);
  grabHandle(p, 0, roof + 0.025, -0.523, 0.133);
  p.tube(panel, 0.30, [0, roof, 0.02], [0, roof + 0.07, 0.02]);
  p.armor(hull, [0.62, -0.25, 0.28], [bradley ? 0.54 : 0.46, -0.22, 0.16], roof + 0.05, roof + 0.25);
  const y = roof + 0.15;
  p.box(panel, [0.218, 0.145, 0.121], [0, y, 0.282]);
  p.tube(steel, bradley ? 0.037 : 0.059, [0, y, 0.34], [0, y, bradley ? 1.11 : 1.02], bradley ? 0.022 : 0.041);
  p.tube(panel, bradley ? 0.042 : 0.064, [0, y, 0.38], [0, y, 0.56]);
  if (bradley) {
    p.box(panel, [0.20, 0.16, 0.33], [-0.37, y + 0.007, 0.02]);
    p.box(trim, [0.204, 0.035, 0.285], [-0.37, y + 0.095, 0.02]);
    for (const x of [-0.412, -0.321]) {
      p.tube(steel, 0.036, [x, y + 0.013, 0.186], [x, y + 0.013, 0.212]);
      p.tube(rubber, 0.025, [x, y + 0.013, 0.212], [x, y + 0.013, 0.216]);
    }
  } else {
    p.tube(steel, 0.021, [0.159, y + 0.035, 0.32], [0.159, y + 0.035, 0.78]);
    p.tube(rubber, 0.034, [0.159, y + 0.035, 0.745], [0.159, y + 0.035, 0.79]);
    p.tube(steel, 0.049, [0, y, 0.98], [0, y, 1.035]);
  }
  hatch(p, -0.12, roof + 0.25, -0.07, trim, 0.092);
  p.box(panel, [0.105, 0.104, 0.106], [0.148, roof + 0.28, -0.044]);
  p.box(glass, [0.075, 0.043, 0.022], [0.148, roof + 0.285, 0.016]);
  p.box(steel, [0.11, 0.034, 0.103], [0.148, roof + 0.337, -0.03]);
  p.box(panel, [0.168, 0.022, 0.125], [-0.095, roof + 0.035, 0.385], -0.30);
  p.box(glass, [0.119, 0.019, 0.042], [-0.095, roof + 0.047, 0.422], -0.30);
  p.box(accent, [0.15, 0.018, 0.068], [0.011, roof + 0.257, -0.168]);
  antenna(p, 0.29, roof + 0.14, -0.20);
  return p.build([0, y, bradley ? 1.11 : 1.035]);
}

function amphibiousTank(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0x66745a;
  const panel = 0x46543f;
  const trim = 0x92866b;
  const roof = 0.48;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  undercarriage(body, 6, 1.12, hull, trim, accent);
  // The long, raised bow and low deck distinguish the amphibious hull.
  body.armor(panel, [0.65, -0.68, 0.42], [0.94, -0.75, 0.91], 0.11, 0.36);
  body.armor(hull, [0.94, -0.75, 0.91], [0.86, -0.71, 0.98], 0.35, roof);
  body.box(trim, [0.84, 0.035, 0.18], [0, roof + 0.011, 0.879], -0.12);
  body.box(steel, [0.81, 0.016, 0.037], [0, roof + 0.025, 0.975]);
  hatch(body, -0.23, roof, 0.37, trim, 0.087);
  for (const side of [-1, 1]) {
    body.box(trim, [0.036, 0.029, 1.32], [side * 0.462, 0.384, 0.001]);
    body.box(panel, [0.13, 0.036, 0.30], [side * 0.26, roof + 0.015, -0.51]);
    for (const z of [-0.62, -0.54, -0.46, -0.38]) {
      body.box(steel, [0.105, 0.009, 0.015], [side * 0.26, roof + 0.036, z]);
    }
    body.box(steel, [0.093, 0.055, 0.066], [side * 0.34, roof + 0.025, 0.62]);
    body.box(lamps, [0.062, 0.035, 0.016], [side * 0.34, roof + 0.025, 0.654]);
    grabHandle(body, side * 0.24, roof + 0.01, 0.79, 0.072);
    body.tube(panel, 0.074, [side * 0.27, 0.25, -0.715], [side * 0.27, 0.25, -0.764]);
    body.tube(rubber, 0.052, [side * 0.27, 0.25, -0.76], [side * 0.27, 0.25, -0.775]);
  }

  const pivot = -0.13;
  const gunY = 0.66;
  const muzzle = 1.53;
  turret.tube(panel, 0.309, [0, roof, pivot], [0, 0.54, pivot]);
  turret.armor(hull, [0.68, -0.56, 0.225], [0.54, -0.51, 0.135], 0.525, 0.765);
  turret.box(panel, [0.32, 0.125, 0.135], [0, gunY, 0.215]);
  turret.tube(steel, 0.043, [0, gunY, 0.235], [0, gunY, muzzle], 0.028);
  turret.tube(panel, 0.051, [0, gunY, 0.54], [0, gunY, 0.73]);
  turret.tube(hull, 0.043, [0, gunY, 0.77], [0, gunY, 1.26], 0.034);
  turret.tube(steel, 0.039, [0, gunY, 1.46], [0, gunY, muzzle]);
  turret.tube(rubber, 0.021, [0, gunY, muzzle - 0.005], [0, gunY, muzzle + 0.006]);
  hatch(turret, -0.13, 0.771, -0.18, trim, 0.082);
  turret.box(panel, [0.105, 0.07, 0.10], [0.14, 0.795, -0.028]);
  turret.box(glass, [0.066, 0.035, 0.015], [0.14, 0.80, 0.026]);
  turret.box(panel, [0.47, 0.036, 0.16], [0, 0.62, -0.59]);
  for (const side of [-1, 1]) {
    turret.box(accent, [0.015, 0.050, 0.094], [side * 0.299, 0.666, -0.20]);
    for (const offset of [-0.038, 0.014, 0.066]) {
      turret.tube(steel, 0.014, [side * 0.252, 0.64, offset], [side * 0.283, 0.693, offset + 0.051]);
    }
    turret.tube(steel, 0.011, [side * 0.231, 0.636, -0.65], [side * 0.231, 0.733, -0.65]);
    turret.tube(steel, 0.011, [side * 0.231, 0.733, -0.65], [side * 0.241, 0.733, -0.53]);
  }
  turret.tube(steel, 0.011, [-0.23, 0.732, -0.65], [0.23, 0.732, -0.65]);
  antenna(turret, 0.18, 0.755, -0.41);
  return mountTankTurret(body, turret.build([0, gunY, muzzle + 0.01]), pivot);
}

function trackedMissileCarrier(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const launcher = new Parts();
  const hull = 0x62765e;
  const panel = 0x46584a;
  const trim = 0x8b9974;
  const roof = 0.52;
  body.paint(hull, panel);
  turret.paint(hull, panel);
  launcher.paint(hull, panel);

  undercarriage(body, 6, 1.19, hull, trim, accent);
  body.armor(panel, [0.76, -0.71, 0.67], [0.89, -0.75, 0.84], 0.15, 0.32);
  body.armor(hull, [0.92, -0.75, 0.84], [0.80, -0.71, 0.55], 0.31, roof);
  deckDetails(body, -0.46, 0.72, roof, trim);
  hatch(body, -0.21, roof, 0.31, trim, 0.097);
  body.box(panel, [0.34, 0.022, 0.20], [0.17, roof + 0.005, 0.31]);
  for (const z of [0.24, 0.29, 0.34, 0.39]) body.box(steel, [0.31, 0.01, 0.013], [0.17, roof + 0.019, z]);
  body.box(panel, [0.47, 0.17, 0.038], [0, 0.42, -0.736]);
  grabHandle(body, 0.02, 0.48, -0.73, 0.17);
  for (const side of [-1, 1]) {
    body.box(accent, [0.012, 0.048, 0.11], [side * 0.432, 0.432, 0.12]);
    body.box(trim, [0.012, 0.022, 0.39], [side * 0.431, 0.411, -0.34]);
    body.box(panel, [0.025, 0.10, 0.13], [side * 0.43, 0.407, 0.41]);
    grabHandle(body, side * 0.27, roof, 0.49, 0.065);
    antenna(body, side * 0.32, roof, -0.60);
  }

  const pivotZ = -0.24;
  turret.tube(panel, 0.28, [0, roof, pivotZ], [0, 0.59, pivotZ]);
  turret.armor(hull, [0.50, -0.43, -0.025], [0.42, -0.39, -0.07], 0.58, 0.69);
  turret.box(steel, [0.72, 0.035, 0.32], [0, 0.68, pivotZ]);
  turret.tube(panel, 0.023, [0, 0.68, -0.40], [0, 1.09, -0.40]);
  turret.box(trim, [0.088, 0.067, 0.065], [0, 1.10, -0.40]);
  turret.box(glass, [0.056, 0.039, 0.012], [0, 1.102, -0.362]);

  // Each raised bank has four square covers, with a clear gap around the sensor mast.
  for (const side of [-1, 1]) {
    const bank = side * 0.232;
    launcher.box(panel, [0.333, 0.027, 0.58], [bank, -0.004, 0]);
    for (const x of [bank - 0.081, bank + 0.081]) {
      for (const y of [0.077, 0.225]) {
        launcher.box(hull, [0.145, 0.137, 0.60], [x, y, 0]);
        launcher.box(steel, [0.146, 0.136, 0.024], [x, y, 0.306]);
        launcher.box(panel, [0.119, 0.109, 0.022], [x, y, 0.322]);
        launcher.box(trim, [0.026, 0.022, 0.02], [x, y - 0.045, 0.336]);
      }
    }
    for (const z of [-0.20, 0.10]) {
      launcher.box(trim, [0.018, 0.28, 0.042], [bank + side * 0.16, 0.15, z]);
    }
  }
  const rack = launcher.build([0.151, 0.225, 0.34]);
  rack.rotation.x = -0.24;
  rack.position.set(0, 0.69, pivotZ);
  const upper = turret.build();
  upper.add(rack);
  return mountTankTurret(body, upper, pivotZ);
}

function wheeledVehicle(accent: number, design: 'zsl92' | 'zbl08' | 'lav3'): THREE.Group {
  const lav = design === 'lav3';
  const p = new Parts();
  const hull = lav ? 0xa79972 : 0x647e5f;
  const trim = lav ? 0xc6b592 : 0x92a77d;
  const panel = lav ? 0x71654d : 0x4a6351;
  p.paint(hull, panel);
  const roof = lav ? 0.61 : 0.55;
  p.armor(panel, [0.64, -0.71, 0.65], [0.89, -0.78, 0.77], 0.20, 0.35);
  p.armor(hull, [0.90, -0.78, 0.82], [0.75, -0.73, lav ? 0.51 : 0.58], 0.34, roof);
  deckDetails(p, -0.53, 0.74, roof, trim);
  const axles = design === 'zsl92' ? [-0.53, -0.06, 0.52] : [-0.61, -0.25, 0.23, 0.61];

  for (const side of [-1, 1]) {
    for (const z of axles) {
      p.tire(0.156, side * 0.34, side * 0.53, 0.156, z);
      p.tube(panel, 0.118, [side * 0.525, 0.156, z], [side * 0.537, 0.156, z], 0.115);
      p.tube(steel, 0.093, [side * 0.527, 0.156, z], [side * 0.541, 0.156, z]);
      p.tube(trim, 0.055, [side * 0.538, 0.156, z], [side * 0.553, 0.156, z]);
      p.tube(panel, 0.024, [side * 0.552, 0.156, z], [side * 0.558, 0.156, z]);
      p.box(panel, [0.17, 0.04, 0.29], [side * 0.445, 0.324, z]);
      p.box(trim, [0.144, 0.023, 0.082], [side * 0.438, 0.354, z - 0.064]);
    }
    p.box(steel, [0.065, 0.034, 0.19], [side * 0.448, 0.376, -0.334]);
    p.box(accent, [0.019, 0.065, 0.14], [side * 0.424, 0.454, 0.085]);
    p.box(trim, [0.10, 0.045, 0.19], [side * 0.277, roof + 0.018, 0.38]);
    p.box(panel, [0.121, 0.043, 0.081], [side * 0.304, 0.413, -0.78]);
    p.box(accent, [0.074, 0.022, 0.014], [side * 0.299, 0.423, -0.827]);
  }
  p.box(panel, [0.45, 0.20, 0.036], [0, 0.43, -0.771]);
  if (lav) {
    for (const side of [-1, 1]) {
      p.box(trim, [0.151, 0.165, 0.024], [side * 0.084, 0.43, -0.794]);
      p.box(steel, [0.028, 0.064, 0.011], [side * 0.035, 0.434, -0.799]);
      p.box(panel, [0.103, 0.031, 0.20], [side * 0.232, roof + 0.02, -0.52]);
    }
  } else {
    p.box(trim, [0.32, 0.16, 0.024], [0, 0.43, -0.794]);
    p.box(steel, [0.247, 0.028, 0.011], [0, 0.397, -0.799]);
    p.box(panel, [0.33, 0.024, 0.21], [0, roof + 0.019, -0.51]);
    grabHandle(p, -0.094, roof + 0.030, -0.556, 0.092);
    grabHandle(p, 0.094, roof + 0.030, -0.556, 0.092);
  }

  p.box(steel, [0.261, 0.033, 0.11], [0, roof + 0.012, 0.42], -0.16);
  for (const x of [-0.086, 0, 0.086]) {
    p.box(glass, [0.051, 0.032, 0.027], [x, roof + 0.025, 0.455]);
  }
  antenna(p, 0.28, roof, -0.63);
  if (design === 'zsl92') {
    const turret = new Parts();
    turret.paint(hull, panel);
    const pivotZ = -0.12;
    const gunY = roof + 0.20;
    turret.tube(panel, 0.172, [0, roof, pivotZ], [0, roof + 0.055, pivotZ]);
    turret.armor(hull, [0.40, -0.34, 0.10], [0.27, -0.27, 0.03], roof + 0.05, roof + 0.21);
    hatch(turret, -0.055, roof + 0.21, -0.17, trim, 0.074);
    turret.box(panel, [0.155, 0.13, 0.15], [0, gunY, 0.087]);
    turret.box(glass, [0.046, 0.031, 0.017], [0.106, gunY, 0.06]);
    turret.tube(steel, 0.030, [0, gunY, 0.15], [0, gunY, 0.80], 0.019);
    turret.tube(rubber, 0.025, [0, gunY, 0.75], [0, gunY, 0.81]);
    return mountTankTurret(p, turret.build([0, gunY, 0.81]), pivotZ);
  }
  if (!lav) {
    const mountZ = -0.10;
    const muzzleY = roof + 0.145;
    const muzzleZ = 0.57;
    p.tube(panel, 0.175, [0, roof, mountZ], [0, roof + 0.05, mountZ]);
    p.armor(hull, [0.35, mountZ - 0.16, mountZ + 0.16], [0.29, mountZ - 0.13, mountZ + 0.13], roof + 0.045, roof + 0.15);
    p.box(trim, [0.265, 0.031, 0.236], [0, roof + 0.153, mountZ]);
    p.box(steel, [0.094, 0.066, 0.226], [0, muzzleY, 0.113]);
    p.box(panel, [0.084, 0.095, 0.126], [-0.091, muzzleY - 0.004, 0.068]);
    p.box(steel, [0.063, 0.067, 0.084], [0.092, muzzleY + 0.043, 0.070]);
    p.box(glass, [0.048, 0.034, 0.017], [0.092, muzzleY + 0.054, 0.113]);
    p.tube(steel, 0.024, [0, muzzleY, 0.209], [0, muzzleY, 0.343]);
    p.tube(rubber, 0.018, [0, muzzleY, 0.329], [0, muzzleY, muzzleZ], 0.015);
    return p.build([0, muzzleY, muzzleZ]);
  }

  const turretZ = -0.04;
  const gunY = roof + 0.14;
  const muzzleZ = 0.93;
  p.tube(panel, 0.27, [0, roof, turretZ], [0, roof + 0.055, turretZ]);
  p.armor(hull, [0.55, turretZ - 0.26, turretZ + 0.26], [0.48, turretZ - 0.23, turretZ + 0.14], roof + 0.055, roof + 0.24);
  hatch(p, -0.13, roof + 0.24, turretZ - 0.075, trim, 0.076);
  p.box(steel, [0.105, 0.040, 0.085], [0.13, roof + 0.239, turretZ + 0.064]);
  p.box(glass, [0.084, 0.055, 0.033], [0.13, roof + 0.23, turretZ + 0.11]);
  p.box(panel, [0.18, 0.12, 0.11], [0, gunY, turretZ + 0.27]);
  p.tube(steel, 0.034, [0, gunY, turretZ + 0.31], [0, gunY, muzzleZ], 0.021);
  p.tube(rubber, 0.035, [0, gunY, muzzleZ - 0.065], [0, gunY, muzzleZ]);
  return p.build([0, gunY, muzzleZ]);
}

function stryker(accent: number, design: 'stryker' | 'm1128' | 'm1129'): THREE.Group {
  const p = new Parts();
  const hull = 0x657054;
  const trim = 0x899375;
  const panel = 0x505c45;
  p.paint(hull, panel);
  const roof = 0.66;

  // Sloped nose and a full-height troop compartment under a flat roof.
  p.armor(panel, [0.66, -0.72, 0.64], [0.91, -0.80, 0.81], 0.16, 0.37);
  p.armor(hull, [0.91, -0.80, 0.83], [0.77, -0.76, 0.40], 0.36, roof);
  p.box(trim, [0.73, 0.035, 1.10], [0, roof, -0.18]);
  p.box(panel, [0.57, 0.064, 0.078], [0, 0.327, 0.807]);

  for (const side of [-1, 1]) {
    for (const z of [-0.596, -0.234, 0.221, 0.584]) {
      p.tire(0.159, side * 0.343, side * 0.535, 0.159, z);
      p.tube(panel, 0.122, [side * 0.531, 0.159, z], [side * 0.542, 0.159, z]);
      p.tube(steel, 0.101, [side * 0.532, 0.159, z], [side * 0.548, 0.159, z]);
      p.tube(trim, 0.062, [side * 0.547, 0.159, z], [side * 0.558, 0.159, z]);
      p.tube(steel, 0.026, [side * 0.557, 0.159, z], [side * 0.565, 0.159, z]);
    }
    for (const z of [-0.415, 0.403]) {
      p.box(panel, [0.113, 0.051, 0.677], [side * 0.452, 0.336, z]);
      p.box(trim, [0.053, 0.022, 0.638], [side * 0.464, 0.369, z]);
    }

    p.box(steel, [0.119, 0.079, 0.067], [side * 0.356, 0.373, 0.782]);
    p.box(lamps, [0.068, 0.033, 0.024], [side * 0.356, 0.379, 0.817]);
    p.box(panel, [0.101, 0.108, 0.023], [side * 0.324, 0.459, -0.790]);
    p.box(accent, [0.060, 0.031, 0.018], [side * 0.324, 0.459, -0.806]);
    p.box(accent, [0.018, 0.062, 0.153], [side * 0.432, 0.477, 0.025]);
    p.box(panel, [0.058, 0.090, 0.33], [side * 0.405, 0.516, -0.548]);
    p.box(trim, [0.053, 0.025, 0.30], [side * 0.409, 0.558, -0.548]);
    p.box(steel, [0.018, 0.026, 0.13], [side * 0.435, 0.513, -0.46]);
    p.box(trim, [0.103, 0.03, 0.22], [side * 0.217, 0.555, 0.547], -0.60);
  }

  // Rear ramp and the outlined roof hatches read from different camera angles.
  p.box(steel, [0.57, 0.246, 0.043], [0, 0.480, -0.782], 0.14);
  p.box(hull, [0.506, 0.211, 0.019], [0, 0.481, -0.808], 0.14);
  p.box(panel, [0.188, 0.153, 0.014], [0.085, 0.486, -0.820], 0.14);
  p.box(steel, [0.039, 0.028, 0.021], [0.013, 0.494, -0.838]);
  if (design === 'stryker') {
    p.box(trim, [0.319, 0.026, 0.238], [0, roof + 0.021, -0.483]);
    p.box(panel, [0.025, 0.016, 0.193], [0, roof + 0.036, -0.483]);
    grabHandle(p, -0.090, roof + 0.031, -0.469, 0.080);
    grabHandle(p, 0.090, roof + 0.031, -0.469, 0.080);
  }
  hatch(p, -0.19, roof + 0.017, 0.205, trim, 0.120);
  p.box(steel, [0.186, 0.061, 0.066], [-0.194, roof + 0.023, 0.315]);
  for (const x of [-0.246, -0.193, -0.140]) {
    p.box(glass, [0.037, 0.027, 0.014], [x, roof + 0.025, 0.349]);
  }
  antenna(p, -0.293, roof + 0.016, -0.65);
  if (design === 'm1129') {
    const bayZ = -0.26;
    p.box(rubber, [0.52, 0.024, 0.68], [0, roof + 0.029, bayZ]);
    for (const side of [-1, 1]) {
      p.box(hull, [0.035, 0.21, 0.68], [side * 0.28, roof + 0.132, bayZ]);
      p.box(trim, [0.042, 0.021, 0.68], [side * 0.28, roof + 0.242, bayZ]);
    }
    const mortar = new Parts();
    mortar.tube(steel, 0.071, [0, 0, 0], [0, 0.29, 0.34], 0.05);
    mortar.tube(panel, 0.059, [0, 0.26, 0.31], [0, 0.32, 0.38]);
    mortar.tube(rubber, 0.044, [0, 0.32, 0.38], [0, 0.326, 0.387]);
    return mountArtilleryBarrel(p, mortar, [0, roof + 0.065, bayZ], 0.387, 0.326);
  }
  if (design === 'm1128') {
    const turret = new Parts();
    turret.paint(hull, panel);
    turret.tube(steel, 0.204, [0, roof, -0.22], [0, roof + 0.09, -0.22]);
    turret.armor(hull, [0.52, -0.57, 0.07], [0.40, -0.53, 0.02], roof + 0.08, roof + 0.28);
    turret.box(panel, [0.29, 0.15, 0.26], [0, roof + 0.19, 0.13]);
    turret.box(glass, [0.084, 0.046, 0.022], [0.14, roof + 0.23, 0.052]);
    const gunY = roof + 0.20;
    turret.tube(hull, 0.059, [0, gunY, 0.19], [0, gunY, 1.34], 0.030);
    turret.tube(panel, 0.059, [0, gunY, 0.51], [0, gunY, 0.70]);
    turret.tube(rubber, 0.024, [0, gunY, 1.34], [0, gunY, 1.351]);
    return mountTankTurret(p, turret.build([0, gunY, 1.351]), -0.22);
  }
  p.box(panel, [0.191, 0.029, 0.259], [0.170, roof + 0.018, -0.111]);
  for (const z of [-0.208, -0.161, -0.114, -0.067, -0.020]) {
    p.box(trim, [0.163, 0.012, 0.016], [0.170, roof + 0.036, z]);
  }

  // The compact offset mount gives the infantry carrier its low roof profile.
  const stationX = 0.145;
  const muzzleY = roof + 0.148;
  const muzzleZ = 0.566;
  p.tube(panel, 0.093, [stationX, roof + 0.016, 0.205], [stationX, roof + 0.067, 0.205]);
  p.box(steel, [0.146, 0.106, 0.187], [stationX, roof + 0.107, 0.212]);
  p.box(trim, [0.08, 0.120, 0.125], [stationX + 0.093, roof + 0.103, 0.229]);
  p.box(glass, [0.073, 0.051, 0.028], [stationX + 0.082, roof + 0.151, 0.293]);
  p.tube(steel, 0.028, [stationX, muzzleY, 0.285], [stationX, muzzleY, 0.422]);
  p.tube(rubber, 0.021, [stationX, muzzleY, 0.408], [stationX, muzzleY, muzzleZ], 0.017);

  return p.build([stationX, muzzleY, muzzleZ]);
}

function artillery(accent: number, eagle: boolean): THREE.Group {
  const p = new Parts();
  const hull = eagle ? 0xa2936c : 0x648069;
  const trim = eagle ? 0xc8b287 : 0x94a480;
  const panel = eagle ? 0x7e7057 : 0x4c6257;
  p.paint(hull, panel);
  undercarriage(p, eagle ? 7 : 6, 1.12, hull, trim, accent);
  p.armor(panel, [0.75, -0.77, 0.66], [0.90, -0.80, 0.82], 0.13, 0.31);
  p.armor(hull, [0.91, -0.81, 0.80], [0.80, -0.79, 0.63], 0.30, 0.48);
  deckDetails(p, 0.34, 0.60, 0.48, trim);
  p.tube(steel, 0.34, [0, 0.45, -0.21], [0, 0.51, -0.21]);
  const roof = eagle ? 0.89 : 0.94;
  p.armor(panel, [0.82, -0.78, 0.35], [0.87, -0.81, 0.32], 0.50, 0.64);
  p.armor(hull, [0.86, -0.80, 0.32], [eagle ? 0.82 : 0.69, -0.75, 0.17], 0.63, roof);
  p.box(panel, [0.54, 0.24, 0.04], [0, 0.70, -0.793]);
  p.box(trim, [0.145, 0.026, 0.018], [0, 0.761, -0.804]);
  for (const side of [-1, 1]) {
    const x = side * 0.37;
    p.box(trim, [0.14, 0.047, 0.29], [x, 0.54, -0.36]);
    p.box(panel, [0.075, 0.12, 0.22], [x, 0.64, -0.55]);
    p.box(lamps, [0.09, 0.065, 0.03], [x, 0.365, 0.745]);
    p.box(accent, [0.025, 0.105, 0.15], [side * 0.42, 0.70, -0.24]);
    if (eagle) {
      p.box(panel, [0.16, 0.113, 0.24], [side * 0.27, roof - 0.018, -0.61]);
      p.box(trim, [0.132, 0.029, 0.207], [side * 0.27, roof + 0.045, -0.61]);
      p.box(steel, [0.095, 0.024, 0.019], [side * 0.267, roof + 0.045, -0.732]);
    } else {
      p.box(panel, [0.14, 0.031, 0.26], [side * 0.19, roof + 0.012, -0.17]);
      for (const z of [-0.26, -0.19, -0.12, -0.05]) {
        p.box(trim, [0.118, 0.020, 0.027], [side * 0.19, roof + 0.029, z]);
      }
    }
  }
  hatch(p, -0.22, roof, -0.40, trim, 0.105);
  hatch(p, 0.19, roof, eagle ? -0.14 : -0.49, hull, 0.085);
  antenna(p, 0.31, roof - 0.03, -0.65);
  p.box(panel, [0.26, 0.19, 0.18], [0, 0.73, 0.255]);

  const gunParts = new Parts();
  gunParts.tube(steel, 0.077, [0, 0, 0], [0, 0, 0.32], 0.052);
  gunParts.tube(hull, 0.048, [0, 0, 0.31], [0, 0, 1.24], 0.035);
  gunParts.tube(trim, 0.061, [0, 0, 0.57], [0, 0, 0.69], 0.054);
  gunParts.box(steel, [eagle ? 0.145 : 0.112, 0.102, 0.15], [0, 0, 1.24]);
  for (const side of [-1, 1]) {
    gunParts.box(rubber, [0.009, 0.046, 0.040], [side * (eagle ? 0.073 : 0.056), 0, 1.247]);
  }
  gunParts.tube(rubber, 0.032, [0, 0, 1.309], [0, 0, 1.32]);
  return mountArtilleryBarrel(p, gunParts, [0, 0.74, 0.28], 1.32);
}

function mountArtilleryBarrel(body: Parts, barrel: Parts, pivot: Point, length: number, muzzleHeight = 0): THREE.Group {
  const gun = barrel.build([0, muzzleHeight, length]);
  gun.name = ARTILLERY_BARREL_NAME;
  gun.position.set(...pivot);
  gun.rotation.x = ARTILLERY_TRAVEL_ANGLE;
  const model = body.build();
  model.add(gun);
  return model;
}

function longRangeRocketTruck(accent: number): THREE.Group {
  const body = new Parts();
  const pods = new Parts();
  const hull = 0x65826a;
  const dark = 0x465f52;
  pods.paint(hull, dark);
  artilleryTruck(body, accent, 0, 0.88, false);
  for (const side of [-1, 1]) {
    truckWheel(body, side * 0.29, 0.34, side, 0.155, dark);
    const x = side * 0.183;
    pods.box(hull, [0.345, 0.32, 1.03], [x, 0, 0]);
    for (const z of [-0.37, 0.37]) pods.box(dark, [0.354, 0.335, 0.055], [x, 0, z]);
    for (const dx of [-0.078, 0.078]) for (const y of [-0.073, 0.073]) {
      pods.tube(steel, 0.065, [x + dx, y, 0.513], [x + dx, y, 0.531]);
    }
  }
  return mountArtilleryBarrel(body, pods, [0, 0.58, -0.29], 0.54);
}

function airborneIFV(accent: number): THREE.Group {
  const p = new Parts();
  const hull = 0x6d8057;
  const trim = 0x87936e;
  p.paint(hull, trim);
  undercarriage(p, 5, 0.94, hull, trim, accent);
  p.armor(hull, [0.69, -0.59, 0.59], [0.80, -0.63, 0.67], 0.15, 0.34);
  p.armor(hull, [0.80, -0.63, 0.67], [0.74, -0.57, 0.42], 0.34, 0.49);
  p.box(trim, [0.56, 0.15, 0.30], [0, 0.56, -0.42]);
  p.tube(hull, 0.24, [0, 0.49, 0.05], [0, 0.65, 0.05], 0.19);
  hatch(p, -0.06, 0.65, 0.04, trim, 0.085);
  p.tube(steel, 0.032, [0, 0.586, 0.19], [0, 0.586, 0.89], 0.021);
  for (const side of [-1, 1]) p.box(accent, [0.018, 0.064, 0.10], [side * 0.385, 0.39, -0.17]);
  return p.build([0, 0.586, 0.89]);
}

function rocketArtillery(accent: number, wheeled: boolean): THREE.Group {
  const body = new Parts();
  const launcher = new Parts();
  const paint = wheeled ? 0x9f906b : 0x617851;
  const trim = wheeled ? 0xb6a583 : 0x84936b;
  body.paint(paint);
  launcher.paint(paint);
  if (wheeled) {
    artilleryTruck(body, accent, 0, 0.78, false);
  } else {
    undercarriage(body, 6, 1.16, paint, trim, accent);
    body.armor(steel, [0.76, -0.70, 0.61], [0.89, -0.72, 0.79], 0.13, 0.31);
    body.armor(paint, [0.90, -0.71, 0.80], [0.80, -0.67, 0.56], 0.30, 0.53);
    deckDetails(body, -0.52, 0.64, 0.53, trim);
    hatch(body, -0.21, 0.53, 0.30, trim, 0.10);
  }
  body.box(steel, [0.48, 0.13, 0.40], [0, wheeled ? 0.41 : 0.57, -0.38]);
  const width = wheeled ? 0.52 : 0.66;
  const height = wheeled ? 0.35 : 0.26;
  launcher.box(paint, [width, height, 0.77], [0, 0, 0]);
  launcher.box(trim, [width + 0.02, 0.024, 0.77], [0, height / 2, 0]);
  launcher.box(steel, [width * 0.88, height * 0.81, 0.023], [0, 0, 0.386]);
  for (const side of [-1, 1]) {
    launcher.box(trim, [0.019, height, 0.073], [side * width / 2, 0, -0.24]);
    launcher.box(trim, [0.019, height, 0.073], [side * width / 2, 0, 0.24]);
    launcher.box(rubber, [width * 0.37, height * 0.54, 0.010], [side * width * 0.22, 0, 0.399]);
  }
  launcher.box(accent, [0.13, 0.015, 0.09], [0, height / 2 + 0.01, -0.14]);
  return mountArtilleryBarrel(body, launcher, [0, wheeled ? 0.64 : 0.77, -0.39], 0.41);
}

function truckWheel(p: Parts, x: number, z: number, side: number, radius: number, hub: number): void {
  p.tire(radius, x - side * 0.07, x + side * 0.07, radius, z);
  p.tube(steel, radius * 0.68, [x + side * 0.065, radius, z], [x + side * 0.077, radius, z]);
  p.tube(rubber, radius * 0.59, [x + side * 0.077, radius, z], [x + side * 0.079, radius, z]);
  p.tube(hub, radius * 0.38, [x + side * 0.076, radius, z], [x + side * 0.085, radius, z]);
  p.tube(steel, radius * 0.19, [x + side * 0.085, radius, z], [x + side * 0.093, radius, z]);
  for (let lug = 0; lug < 6; lug++) {
    const angle = lug * Math.PI / 3;
    p.box(hub, [0.011, 0.017, 0.017], [x + side * 0.082, radius * (1 + 0.49 * Math.cos(angle)), z + radius * 0.49 * Math.sin(angle)]);
  }
}

function amphibiousFireSupport(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0x65735a;
  const panel = 0x485145;
  const trim = 0x87937a;
  const roof = 0.72;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  body.armor(panel, [0.62, -0.78, 0.51], [0.97, -0.86, 0.94], 0.19, 0.48);
  body.armor(hull, [0.99, -0.86, 0.94], [0.81, -0.80, 0.60], 0.47, roof);
  body.box(trim, [0.77, 0.035, 1.26], [0, roof, -0.089]);
  body.box(panel, [0.61, 0.154, 0.04], [0, 0.502, -0.855]);
  body.box(steel, [0.58, 0.022, 0.065], [0, 0.494, 0.907]);
  hatch(body, -0.20, roof + 0.004, 0.43, trim, 0.075);
  for (const side of [-1, 1]) {
    for (const z of [-0.665, -0.315, 0.035, 0.385]) truckWheel(body, side * 0.429, z, side, 0.172, trim);
    body.box(hull, [0.059, 0.16, 1.40], [side * 0.478, 0.452, -0.11]);
    body.box(accent, [0.013, 0.054, 0.11], [side * 0.463, 0.571, -0.19]);
    body.box(panel, [0.034, 0.184, 0.15], [side * 0.477, 0.594, 0.20]);
    for (const y of [0.53, 0.555, 0.58, 0.605, 0.63, 0.655]) {
      body.box(steel, [0.011, 0.007, 0.124], [side * 0.495, y, 0.20]);
    }
    for (const z of [-0.65, -0.50, -0.35]) {
      body.box(panel, [0.028, 0.106, 0.091], [side * 0.476, 0.55, z]);
      body.box(trim, [0.011, 0.021, 0.057], [side * 0.494, 0.577, z]);
    }
    body.box(panel, [0.108, 0.081, 0.073], [side * 0.349, 0.532, 0.811]);
    body.tube(lamps, 0.026, [side * 0.349, 0.534, 0.847], [side * 0.349, 0.534, 0.858]);
    body.box(0x94483d, [0.055, 0.030, 0.016], [side * 0.349, 0.48, -0.868]);
    body.box(steel, [0.12, 0.091, 0.11], [side * 0.29, 0.30, -0.769]);
    grabHandle(body, side * 0.29, roof + 0.015, 0.54, 0.11);
    antenna(body, side * 0.33, roof, -0.68);
  }

  const pivot = -0.21;
  const gunY = 0.897;
  const tip = 1.11;
  turret.tube(panel, 0.27, [0, roof, pivot], [0, 0.775, pivot]);
  turret.armor(hull, [0.64, -0.59, 0.17], [0.51, -0.52, 0.055], 0.77, 1.006);
  turret.box(panel, [0.235, 0.097, 0.099], [0, gunY, 0.161]);
  turret.tube(steel, 0.046, [0, gunY, 0.18], [0, gunY, 0.37], 0.030);
  turret.tube(steel, 0.029, [0, gunY, 0.32], [0, gunY, tip], 0.021);
  turret.tube(panel, 0.029, [0, gunY, tip - 0.061], [0, gunY, tip]);
  turret.box(panel, [0.116, 0.116, 0.137], [-0.16, 1.035, -0.16]);
  turret.box(glass, [0.082, 0.056, 0.013], [-0.16, 1.054, -0.085]);
  turret.box(trim, [0.161, 0.027, 0.14], [0.126, 1.008, -0.305]);
  for (const side of [-1, 1]) {
    turret.box(panel, [0.021, 0.103, 0.28], [side * 0.301, 0.868, -0.34]);
    turret.box(steel, [0.021, 0.044, 0.05], [side * 0.312, 0.873, -0.244]);
  }
  return mountTankTurret(body, turret.build([0, gunY, tip + 0.008]), pivot);
}

function humveeModel(accent: number): THREE.Group {
  const p = new Parts();
  const hull = 0x9d906d;
  const trim = 0xbab08e;
  const panel = 0x6f6551;
  p.paint(hull, panel);
  const width = 0.74;
  const roof = 0.61;
  const roofRear = -0.28;
  const roofFront = 0.19;
  const hood = 0.43;

  p.box(steel, [width * 0.84, 0.10, 1.46], [0, 0.224, 0]);
  p.armor(panel, [width * 0.83, -0.72, 0.71], [width, -0.74, 0.73], 0.24, 0.36);
  p.armor(hull, [width, 0.24, 0.75], [width * 0.86, 0.26, 0.67], 0.36, hood);
  p.armor(hull, [width, -0.71, 0.39], [width * 0.85, roofRear, roofFront], 0.36, roof);
  p.box(trim, [width * 0.87, 0.033, roofFront - roofRear], [0, roof, (roofFront + roofRear) / 2]);
  p.box(steel, [width * 0.93, 0.061, 0.07], [0, 0.28, 0.758]);
  p.box(steel, [width * 0.90, 0.056, 0.061], [0, 0.28, -0.738]);
  p.box(rubber, [0.29, 0.084, 0.022], [0, 0.395, 0.733]);
  for (const x of [-0.10, -0.05, 0, 0.05, 0.10]) {
    p.box(panel, [0.015, 0.066, 0.016], [x, 0.395, 0.749]);
  }

  const windshieldTilt = Math.atan2(roofFront - 0.39, roof - 0.36);
  const panelY = (roof + 0.36) / 2 + 0.03;
  const panelZ = (roofFront + 0.39) / 2 + 0.002;
  for (const side of [-1, 1]) {
    const outer = side * width / 2;
    for (const z of [-0.52, 0.52]) {
      truckWheel(p, outer, z, side, 0.165, trim);
      p.box(panel, [0.16, 0.050, 0.36], [outer * 0.98, 0.368, z]);
    }
    p.box(glass, [width * 0.31, (roof - 0.36) * 0.47, 0.032], [side * width * 0.177, panelY, panelZ], windshieldTilt);
    p.box(glass, [0.024, (roof - 0.36) * 0.33, 0.24], [outer * 0.91, panelY, -0.01]);
    p.box(accent, [0.022, 0.063, 0.128], [outer * 0.96, 0.444, -0.11]);
    p.box(0x94483d, [0.08, 0.035, 0.02], [outer * 0.76, 0.356, -0.749]);
    p.tube(lamps, 0.036, [outer * 0.70, 0.393, 0.723], [outer * 0.70, 0.393, 0.754]);
  }

  const mountZ = -0.08;
  const gunY = roof + 0.143;
  const muzzleZ = 0.42;
  p.tube(panel, 0.106, [0, roof, mountZ], [0, roof + 0.058, mountZ]);
  p.box(steel, [0.080, 0.059, 0.229], [0, gunY, 0.018]);
  p.box(panel, [0.067, 0.083, 0.108], [-0.062, gunY - 0.015, 0.033]);
  p.tube(steel, 0.019, [0, gunY, 0.125], [0, gunY, muzzleZ], 0.014);
  antenna(p, width * 0.32, roof, roofRear + 0.04);
  return p.build([0, gunY, muzzleZ]);
}

function mengshiSixWheeler(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0x657563;
  const panel = 0x414e42;
  const trim = 0x889481;
  const roof = 0.77;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  body.box(steel, [0.52, 0.09, 1.73], [0, 0.216, -0.03]);
  body.armor(panel, [0.58, -0.95, 0.72], [0.78, -0.99, 0.83], 0.248, 0.426);
  body.armor(hull, [0.77, 0.23, 0.84], [0.67, 0.28, 0.74], 0.39, 0.562);
  body.armor(hull, [0.79, -0.99, 0.39], [0.685, -0.91, 0.20], 0.423, roof);
  body.box(hull, [0.693, 0.035, 1.104], [0, roof - 0.008, -0.35]);
  body.box(panel, [0.064, 0.026, 0.31], [0, 0.567, 0.472], -0.08);
  body.box(steel, [0.73, 0.059, 0.074], [0, 0.335, 0.846]);
  body.box(steel, [0.67, 0.047, 0.057], [0, 0.323, -0.984]);
  body.armor(rubber, [0.59, 0.785, 0.861], [0.48, 0.765, 0.813], 0.42, 0.542);
  for (const y of [0.438, 0.456, 0.474, 0.492, 0.51, 0.528]) {
    const z = 0.861 - (y - 0.42) * 0.39;
    body.box(panel, [0.50, 0.008, 0.012], [0, y, z]);
  }
  body.box(trim, [0.052, 0.032, 0.012], [0, 0.49, 0.843]);
  body.box(panel, [0.18, 0.048, 0.045], [0, 0.36, 0.886]);
  body.tube(steel, 0.027, [-0.069, 0.361, 0.898], [0.069, 0.361, 0.898]);

  for (const side of [-1, 1]) {
    // The rear tandem axle leaves a longer gap to the steering axle.
    for (const z of [-0.763, -0.403, 0.545]) {
      const radius = z > 0 ? 0.179 : 0.161;
      truckWheel(body, side * 0.353, z, side, radius, trim);
      body.box(panel, [0.151, 0.039, radius * 2 + 0.071], [side * 0.368, radius * 2 + 0.034, z]);
    }
    body.box(panel, [0.105, 0.083, 0.085], [side * 0.327, 0.463, 0.761]);
    for (const offset of [-0.022, 0.022]) {
      const x = side * (0.327 + offset);
      body.tube(lamps, 0.017, [x, 0.468, 0.807], [x, 0.468, 0.816]);
      body.box(steel, [0.034, 0.010, 0.013], [x, 0.484, 0.817]);
    }
    body.box(trim, [0.25, 0.138, 0.028], [side * 0.157, 0.653, 0.277], -0.50);
    body.box(glass, [0.213, 0.093, 0.024], [side * 0.157, 0.652, 0.292], -0.50);
    body.tube(steel, 0.006, [side * 0.17, 0.625, 0.316], [side * 0.228, 0.658, 0.298]);
    for (const z of [-0.70, -0.115]) {
      body.box(panel, [0.016, 0.193, 0.291], [side * 0.389, 0.536, z]);
      body.box(hull, [0.014, 0.174, 0.270], [side * 0.399, 0.539, z]);
      body.box(trim, [0.021, 0.102, 0.155], [side * 0.368, 0.681, z]);
      body.box(glass, [0.022, 0.076, 0.129], [side * 0.380, 0.681, z]);
      body.box(steel, [0.024, 0.026, 0.066], [side * 0.411, 0.553, z - 0.055]);
      for (const y of [0.473, 0.589]) body.box(steel, [0.029, 0.03, 0.028], [side * 0.41, y, z + 0.115]);
    }
    body.box(rubber, [0.111, 0.025, 0.278], [side * 0.389, 0.29, -0.074]);
    body.box(accent, [0.012, 0.031, 0.072], [side * 0.414, 0.483, -0.202]);
    body.box(0x99483e, [0.052, 0.068, 0.023], [side * 0.326, 0.386, -0.991]);
    body.tube(steel, 0.009, [side * 0.343, 0.601, 0.264], [side * 0.469, 0.639, 0.338]);
    body.box(panel, [0.054, 0.086, 0.031], [side * 0.469, 0.659, 0.338]);
  }
  body.box(panel, [0.49, 0.239, 0.033], [0, 0.509, -0.967], 0.18);
  body.box(hull, [0.456, 0.20, 0.026], [0, 0.517, -0.980], 0.18);
  antenna(body, 0.28, roof, -0.62);

  const pivot = -0.17;
  const muzzle: Point = [0, 1.096, 0.46];
  turret.tube(panel, 0.12, [0, roof, pivot], [0, 0.827, pivot]);
  turret.box(hull, [0.154, 0.10, 0.17], [0, 0.872, pivot]);
  turret.box(steel, [0.073, 0.061, 0.187], [0, 0.965, -0.111], -0.22);
  turret.box(panel, [0.078, 0.084, 0.153], [-0.103, 0.919, -0.084]);
  for (const side of [-1, 1]) {
    turret.tube(steel, 0.008, [side * 0.087, 0.846, -0.049], [side * 0.087, 0.918, 0.016]);
    turret.tube(steel, 0.008, [side * 0.087, 0.918, 0.016], [side * 0.043, 0.969, 0.015]);
  }
  turret.box(glass, [0.043, 0.036, 0.014], [0.077, 0.932, 0.007]);
  turret.tube(steel, 0.016, [0, 0.980, -0.020], muzzle, 0.009);
  turret.tube(panel, 0.023, [0, 1.078, 0.390], [0, 1.087, 0.425]);
  return mountTankTurret(body, turret.build(muzzle), pivot);
}

function armoredSecurityVehicle(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0xa49171;
  const panel = 0x827359;
  const trim = 0xbaab88;
  const roof = 0.68;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  body.armor(panel, [0.63, -0.68, 0.62], [0.88, -0.79, 0.82], 0.20, 0.43);
  body.armor(hull, [0.88, -0.79, 0.82], [0.67, -0.64, 0.40], 0.43, roof);
  for (const side of [-1, 1]) {
    for (const z of [-0.49, 0.48]) truckWheel(body, side * 0.412, z, side, 0.20, trim);
    body.box(panel, [0.21, 0.105, 0.028], [side * 0.143, 0.60, 0.535], -1.01);
    body.box(glass, [0.17, 0.074, 0.032], [side * 0.143, 0.611, 0.537], -1.01);
    body.box(hull, [0.035, 0.18, 0.27], [side * 0.414, 0.44, 0.015]);
    body.box(panel, [0.014, 0.026, 0.065], [side * 0.438, 0.498, -0.065]);
    body.box(accent, [0.015, 0.044, 0.096], [side * 0.426, 0.43, -0.27]);
    body.box(steel, [0.134, 0.062, 0.038], [side * 0.29, 0.438, 0.79]);
    body.box(lamps, [0.086, 0.042, 0.019], [side * 0.29, 0.442, 0.814]);
  }
  deckDetails(body, -0.49, 0.52, roof, trim);
  antenna(body, -0.27, roof, -0.54);

  const pivot = -0.10;
  const gunY = roof + 0.15;
  turret.tube(panel, 0.185, [0, roof, pivot], [0, roof + 0.05, pivot]);
  turret.armor(hull, [0.45, -0.32, 0.13], [0.34, -0.26, 0.066], roof + 0.047, roof + 0.204);
  hatch(turret, -0.05, roof + 0.21, -0.14, trim, 0.073);
  turret.box(panel, [0.148, 0.089, 0.115], [0.015, gunY, 0.13]);
  turret.tube(steel, 0.025, [0.035, gunY, 0.18], [0.035, gunY + 0.057, 0.59], 0.017);
  turret.tube(panel, 0.038, [-0.057, gunY, 0.16], [-0.057, gunY + 0.014, 0.27]);
  return mountTankTurret(body, turret.build([0.035, gunY + 0.057, 0.59]), pivot);
}

function mineResistantPatrolVehicle(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0xb09a6b;
  const trim = 0xcebb8a;
  const panel = 0x7f7053;
  const roof = 0.78;
  body.paint(hull, panel);
  turret.paint(hull, panel);

  body.box(steel, [0.49, 0.12, 1.47], [0, 0.22, -0.025]);
  body.armor(panel, [0.43, -0.72, 0.71], [0.78, -0.75, 0.75], 0.24, 0.43);
  body.armor(hull, [0.78, 0.29, 0.78], [0.65, 0.28, 0.71], 0.39, 0.54);
  body.armor(hull, [0.78, -0.38, 0.40], [0.66, -0.34, 0.19], 0.42, roof);
  body.box(trim, [0.66, 0.036, 0.53], [0, roof - 0.01, -0.07]);
  body.box(hull, [0.71, 0.105, 0.39], [0, 0.43, -0.579]);
  body.box(panel, [0.58, 0.088, 0.23], [0, 0.51, -0.64]);
  body.box(steel, [0.74, 0.067, 0.086], [0, 0.351, 0.787]);
  body.box(panel, [0.235, 0.054, 0.050], [0, 0.351, 0.839]);
  body.box(steel, [0.70, 0.046, 0.077], [0, 0.35, -0.78]);
  for (const side of [-1, 1]) {
    for (const z of [-0.55, 0.55]) {
      truckWheel(body, side * 0.376, z, side, 0.197, trim);
      body.box(hull, [0.18, 0.061, 0.39], [side * 0.365, 0.414, z]);
    }
    body.box(rubber, [0.154, 0.099, 0.025], [side * 0.09, 0.469, 0.756]);
    for (const offset of [-0.057, -0.029, 0, 0.029, 0.057]) {
      body.box(panel, [0.008, 0.079, 0.012], [side * 0.09 + offset, 0.469, 0.773]);
    }
    body.tube(steel, 0.043, [side * 0.251, 0.474, 0.736], [side * 0.251, 0.474, 0.76]);
    body.tube(lamps, 0.032, [side * 0.251, 0.474, 0.76], [side * 0.251, 0.474, 0.766]);
    body.box(0xbe8e4e, [0.023, 0.025, 0.014], [side * 0.303, 0.496, 0.751]);
    body.box(trim, [0.253, 0.133, 0.026], [side * 0.150, 0.673, 0.275], -0.53);
    body.box(glass, [0.212, 0.092, 0.023], [side * 0.150, 0.675, 0.292], -0.53);
    body.box(panel, [0.012, 0.160, 0.246], [side * 0.380, 0.553, -0.026], 0.04);
    body.box(hull, [0.022, 0.139, 0.222], [side * 0.382, 0.552, -0.026]);
    body.box(glass, [0.024, 0.060, 0.132], [side * 0.363, 0.676, -0.022]);
    for (const z of [-0.12, 0.08]) body.box(steel, [0.024, 0.045, 0.018], [side * 0.396, 0.56, z]);
    body.box(rubber, [0.093, 0.026, 0.26], [side * 0.396, 0.32, -0.014]);
    body.box(accent, [0.014, 0.046, 0.081], [side * 0.405, 0.527, -0.165]);
    body.tube(steel, 0.009, [side * 0.351, 0.635, 0.209], [side * 0.49, 0.663, 0.24]);
    body.box(panel, [0.043, 0.08, 0.041], [side * 0.49, 0.666, 0.24]);
    body.box(hull, [0.072, 0.26, 0.043], [side * 0.319, 0.63, -0.72]);
    body.box(0x94483d, [0.052, 0.026, 0.021], [side * 0.31, 0.422, -0.77]);
  }
  antenna(body, 0.27, roof, -0.25);
  antenna(body, -0.28, 0.65, -0.70);

  const pivotZ = -0.115;
  turret.tube(panel, 0.205, [0, roof, pivotZ], [0, 0.829, pivotZ]);
  for (const side of [-1, 1]) {
    turret.box(hull, [0.044, 0.19, 0.285], [side * 0.155, 0.938, pivotZ]);
    turret.box(hull, [0.124, 0.17, 0.033], [side * 0.119, 0.932, 0.04], -0.15);
    turret.box(glass, [0.058, 0.056, 0.017], [side * 0.12, 0.967, 0.064]);
    turret.box(steel, [0.019, 0.116, 0.021], [side * 0.155, 1.018, -0.216]);
  }
  turret.box(trim, [0.346, 0.025, 0.196], [0, 1.09, -0.156], -0.12);
  turret.box(steel, [0.066, 0.049, 0.19], [0, 0.937, -0.027]);
  turret.box(panel, [0.078, 0.068, 0.084], [-0.071, 0.911, -0.02]);
  turret.tube(steel, 0.018, [0, 0.945, 0.058], [0, 0.945, 0.389], 0.012);
  return mountTankTurret(body, turret.build([0, 0.945, 0.389]), pivotZ);
}

function artilleryTruck(p: Parts, accent: number, x: number, front: number, tow: boolean): number {
  const paint = tow ? 0x9a8c6e : 0x65826a;
  const trim = tow ? 0xc7b690 : 0x9caa81;
  p.paint(paint);
  const rear = front - (tow ? 1.06 : 1.57);
  const cab = front - (tow ? 0.33 : 0.23);
  p.box(steel, [0.56, 0.11, front - rear], [x, 0.24, (front + rear) / 2]);
  p.box(paint, [0.66, 0.10, front - rear], [x, 0.33, (front + rear) / 2]);
  p.box(paint, [0.62, 0.34, 0.39], [x, 0.56, cab]);
  p.box(trim, [0.64, 0.042, 0.40], [x, 0.74, cab]);
  p.box(glass, [0.53, 0.14, 0.026], [x, 0.62, cab + 0.197], -0.08);
  p.box(paint, [0.028, 0.14, 0.03], [x, 0.62, cab + 0.215]);
  p.box(paint, [0.55, 0.14, 0.20], [x, 0.43, front - 0.10]);
  p.box(steel, [0.66, 0.067, 0.065], [x, 0.30, front]);
  p.box(rubber, [0.32, 0.087, 0.02], [x, 0.43, front + 0.01]);
  for (const grilleY of [0.404, 0.431, 0.458]) {
    p.box(steel, [0.289, 0.009, 0.006], [x, grilleY, front + 0.024]);
  }
  for (const side of [-1, 1]) {
    p.box(glass, [0.024, 0.115, 0.235], [x + side * 0.31, 0.62, cab + 0.025]);
    p.box(glass, [0.217, 0.013, 0.012], [x + side * 0.127, 0.676, cab + 0.210]);
    p.box(steel, [0.024, 0.019, 0.048], [x + side * 0.311, 0.545, cab - 0.078]);
    p.box(accent, [0.018, 0.05, 0.11], [x + side * 0.316, 0.48, cab - 0.015]);
    p.box(lamps, [0.082, 0.055, 0.022], [x + side * 0.252, 0.412, front + 0.014]);
    p.box(trim, [0.025, 0.08, cab - rear - 0.21], [x + side * 0.32, 0.42, (cab + rear - 0.21) / 2]);
    p.box(steel, [0.055, 0.024, 0.20], [x + side * 0.337, 0.269, cab - 0.12]);
    for (const z of tow ? [rear + 0.19, front - 0.17] : [rear + 0.18, rear + 0.49, front - 0.17]) {
      truckWheel(p, x + side * 0.29, z, side, 0.155, trim);
    }
  }
  return rear;
}

function slottedHowitzerMuzzle(barrel: Parts, tip: number, radius: number, slots: number): void {
  const start = tip - radius * 3;
  barrel.tube(steel, radius, [0, 0, start], [0, 0, tip]);
  for (let i = 0; i < slots; i++) {
    const z = start + (i + 1) * (tip - start) / (slots + 1);
    for (const side of [-1, 1]) barrel.box(rubber, [0.012, radius * 0.86, 0.012], [side * radius, 0, z]);
  }
  barrel.tube(rubber, radius * 0.51, [0, 0, tip - 0.008], [0, 0, tip + 0.004]);
}

function lightTruckHowitzer(accent: number): THREE.Group {
  const body = new Parts();
  const barrel = new Parts();
  const hull = 0x6c7d62;
  const panel = 0x4c5d49;
  const trim = 0x989d73;
  const roof = 0.684;
  body.paint(hull, panel);
  barrel.paint(hull, panel);

  body.box(steel, [0.52, 0.10, 1.76], [0, 0.216, -0.02]);
  body.armor(panel, [0.58, -0.91, 0.78], [0.734, -0.934, 0.896], 0.24, 0.38);
  body.armor(hull, [0.735, 0.365, 0.897], [0.66, 0.39, 0.819], 0.374, 0.52);
  body.armor(hull, [0.750, -0.292, 0.467], [0.64, -0.257, 0.303], 0.381, roof);
  body.box(trim, [0.653, 0.021, 0.553], [0, roof, 0.020]);
  body.box(steel, [0.70, 0.049, 0.080], [0, 0.331, 0.886]);
  body.armor(rubber, [0.45, 0.846, 0.884], [0.405, 0.803, 0.851], 0.417, 0.515);
  for (const y of [0.432, 0.449, 0.466, 0.483, 0.50]) {
    body.box(panel, [0.391, 0.009, 0.010], [0, y, 0.884 - (y - 0.417) * 0.333]);
  }
  body.box(trim, [0.043, 0.033, 0.015], [0, 0.467, 0.874]);
  body.box(hull, [0.75, 0.094, 0.62], [0, 0.364, -0.615]);
  body.box(panel, [0.40, 0.138, 0.48], [0, 0.46, -0.61]);
  body.tube(steel, 0.107, [0, 0.51, -0.58], [0, 0.626, -0.58], 0.075);

  for (const side of [-1, 1]) {
    for (const z of [-0.731, -0.392, 0.626]) {
      truckWheel(body, side * 0.335, z, side, 0.157, trim);
      body.box(panel, [0.145, 0.039, 0.326], [side * 0.341, 0.346, z]);
    }
    body.box(trim, [0.242, 0.119, 0.025], [side * 0.139, 0.587, 0.365], -0.44);
    body.box(glass, [0.207, 0.083, 0.023], [side * 0.139, 0.586, 0.38], -0.44);
    body.box(lamps, [0.074, 0.037, 0.025], [side * 0.279, 0.461, 0.853]);
    for (const z of [-0.095, 0.227]) {
      body.box(panel, [0.018, 0.17, 0.26], [side * 0.363, 0.467, z]);
      body.box(hull, [0.014, 0.149, 0.243], [side * 0.373, 0.47, z]);
      body.box(glass, [0.025, 0.078, 0.152], [side * 0.343, 0.596, z + 0.012]);
      body.box(steel, [0.016, 0.024, 0.048], [side * 0.388, 0.48, z - 0.084]);
    }
    body.box(accent, [0.013, 0.044, 0.083], [side * 0.383, 0.424, 0.102]);
    body.box(steel, [0.085, 0.019, 0.52], [side * 0.378, 0.299, 0.025]);
    body.box(panel, [0.118, 0.20, 0.218], [side * 0.29, 0.497, -0.414]);
    for (const y of [0.435, 0.49, 0.545]) {
      for (const z of [-0.465, -0.403, -0.341]) {
        body.tube(trim, 0.021, [side * 0.344, y, z], [side * 0.359, y, z]);
      }
    }
    body.tube(panel, 0.034, [side * 0.246, 0.425, -0.821], [side * 0.272, 0.237, -1.031]);
    body.box(steel, [0.118, 0.045, 0.139], [side * 0.272, 0.233, -1.036], 0.21);
  }
  antenna(body, -0.29, 0.624, -0.77);
  barrel.box(hull, [0.225, 0.101, 0.278], [0, 0, -0.043]);
  barrel.tube(panel, 0.042, [0, 0, 0.075], [0, 0, 1.44], 0.024);
  barrel.tube(hull, 0.038, [0, 0, 0.30], [0, 0, 0.78], 0.030);
  slottedHowitzerMuzzle(barrel, 1.46, 0.038, 5);
  return mountArtilleryBarrel(body, barrel, [0, 0.712, -0.58], 1.466);
}

function heavyTruckHowitzer(accent: number): THREE.Group {
  const body = new Parts();
  const barrel = new Parts();
  const hull = 0x63785c;
  const panel = 0x465d49;
  const trim = 0x8d9870;
  const roof = 0.801;
  body.paint(hull, panel);
  barrel.paint(hull, panel);

  body.box(steel, [0.58, 0.118, 1.77], [0, 0.236, -0.012]);
  body.armor(panel, [0.65, 0.227, 0.752], [0.784, 0.245, 0.858], 0.29, 0.42);
  body.armor(hull, [0.782, 0.243, 0.854], [0.734, 0.263, 0.774], 0.416, roof);
  body.box(trim, [0.745, 0.024, 0.516], [0, roof, 0.519]);
  body.box(steel, [0.752, 0.06, 0.064], [0, 0.332, 0.811]);
  body.box(panel, [0.43, 0.076, 0.024], [0, 0.494, 0.843]);
  for (const y of [0.469, 0.487, 0.506, 0.521]) body.box(steel, [0.37, 0.009, 0.012], [0, y, 0.862]);
  body.box(hull, [0.75, 0.106, 1.026], [0, 0.406, -0.311]);
  body.box(panel, [0.60, 0.09, 0.62], [0, 0.493, -0.498]);
  body.tube(steel, 0.168, [0, 0.503, -0.49], [0, 0.619, -0.49], 0.12);
  body.armor(panel, [0.47, -0.701, -0.282], [0.388, -0.659, -0.296], 0.56, 0.755);

  for (const side of [-1, 1]) {
    for (const z of [-0.673, -0.312, 0.569]) {
      truckWheel(body, side * 0.352, z, side, 0.17, trim);
      body.box(trim, [0.137, 0.036, 0.36], [side * 0.365, 0.372, z]);
    }
    body.box(panel, [0.272, 0.129, 0.025], [side * 0.164, 0.67, 0.806], -0.20);
    body.box(glass, [0.226, 0.098, 0.020], [side * 0.164, 0.676, 0.825], -0.20);
    body.box(lamps, [0.072, 0.046, 0.020], [side * 0.327, 0.459, 0.851]);
    for (const z of [0.405, 0.612]) {
      body.box(panel, [0.019, 0.201, 0.183], [side * 0.376, 0.572, z]);
      body.box(hull, [0.017, 0.178, 0.167], [side * 0.386, 0.570, z]);
      body.box(glass, [0.025, 0.081, 0.139], [side * 0.374, 0.694, z]);
      body.box(steel, [0.017, 0.018, 0.046], [side * 0.398, 0.582, z - 0.044]);
    }
    body.tube(steel, 0.008, [side * 0.343, 0.637, 0.745], [side * 0.473, 0.688, 0.819]);
    body.box(panel, [0.039, 0.077, 0.036], [side * 0.473, 0.691, 0.818]);
    body.box(steel, [0.093, 0.025, 0.17], [side * 0.359, 0.275, 0.287]);
    body.box(accent, [0.013, 0.05, 0.093], [side * 0.397, 0.476, 0.412]);
    body.box(panel, [0.121, 0.19, 0.37], [side * 0.31, 0.417, -0.006]);
    for (const y of [0.376, 0.441]) {
      for (const z of [-0.13, -0.066, -0.002, 0.062, 0.126]) {
        body.tube(trim, 0.021, [side * 0.37, y, z], [side * 0.386, y, z]);
      }
    }
    body.box(hull, [0.108, 0.12, 0.274], [side * 0.29, 0.501, -0.514]);
    body.box(trim, [0.092, 0.019, 0.26], [side * 0.29, 0.572, -0.514]);
    body.tube(panel, 0.041, [side * 0.245, 0.398, -0.777], [side * 0.245, 0.662, -0.964]);
    body.box(steel, [0.155, 0.048, 0.202], [side * 0.245, 0.665, -0.97], -0.42);
  }
  hatch(body, 0.126, roof, 0.49, trim, 0.072);
  antenna(body, 0.27, 0.55, -0.53);
  barrel.armor(hull, [0.278, -0.31, 0.13], [0.211, -0.273, 0.20], -0.063, 0.096);
  barrel.tube(panel, 0.055, [0, 0, 0.105], [0, 0, 1.68], 0.033);
  barrel.tube(hull, 0.050, [0, 0, 0.18], [0, 0, 0.50], 0.043);
  slottedHowitzerMuzzle(barrel, 1.70, 0.045, 4);
  return mountArtilleryBarrel(body, barrel, [0, 0.829, -0.49], 1.706);
}

function towedArtillery(accent: number): THREE.Group {
  const body = new Parts();
  const paint = 0xa4926e;
  body.paint(paint);
  // Keep the truck, hitch and carriage aligned, with clearance for the lowered barrel.
  const truckRear = artilleryTruck(body, accent, 0, 1.14, true);
  const hitchY = 0.26;
  const hitchZ = truckRear - 0.01;
  body.box(paint, [0.43, 0.13, 0.20], [0, 0.431, truckRear + 0.155]);
  body.box(steel, [0.41, 0.018, 0.029], [0, 0.504, truckRear + 0.102]);
  body.box(steel, [0.12, 0.072, 0.10], [0, hitchY, hitchZ]);
  body.tube(steel, 0.030, [0, hitchY, -0.54], [0, hitchY, hitchZ]);
  body.box(steel, [0.60, 0.10, 0.12], [0, 0.17, -0.70]);
  body.box(paint, [0.42, 0.13, 0.31], [0, 0.29, -0.68]);
  for (const side of [-1, 1]) {
    truckWheel(body, side * 0.27, -0.70, side, 0.157, paint);
    body.box(paint, [0.14, 0.023, 0.24], [side * 0.272, 0.329, -0.70]);
    body.box(steel, [0.080, 0.064, 0.16], [side * 0.171, 0.335, -0.742]);
    body.tube(paint, 0.037, [side * 0.14, 0.27, -0.73], [side * 0.26, 0.10, -1.11]);
    body.box(steel, [0.13, 0.049, 0.16], [side * 0.25, 0.086, -1.09]);
    body.tube(paint, 0.031, [side * 0.18, 0.32, -0.64], [side * 0.23, 0.116, -0.44]);
    body.box(steel, [0.11, 0.037, 0.112], [side * 0.23, 0.098, -0.43]);
  }
  body.box(accent, [0.16, 0.025, 0.09], [0, 0.371, -0.79]);
  const barrel = new Parts();
  barrel.box(steel, [0.19, 0.13, 0.25], [0, 0, -0.055]);
  barrel.tube(paint, 0.055, [0, 0, 0.03], [0, 0, 0.68], 0.029);
  barrel.box(steel, [0.103, 0.075, 0.085], [0, 0, 0.688]);
  for (const side of [-1, 1]) barrel.box(rubber, [0.008, 0.037, 0.044], [side * 0.052, 0, 0.688]);
  barrel.tube(rubber, 0.020, [0, 0, 0.729], [0, 0, 0.732]);
  return mountArtilleryBarrel(body, barrel, [0, 0.43, -0.68], 0.73);
}

function fighterPanel(shape: THREE.Shape, depth: number): THREE.BufferGeometry {
  const panel = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 4 * MODEL_DETAIL, bevelEnabled: false });
  const indexed = mergeVertices(panel);
  panel.dispose();
  return indexed;
}

function wingPanel(parts: Parts, color: number, height: number, points: [number, number][]): void {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const beveled = new THREE.ExtrudeGeometry(shape, {
    depth: 0.030,
    bevelThickness: 0.0075,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 4 * MODEL_DETAIL,
  });
  const panel = mergeVertices(beveled);
  beveled.dispose();
  const tip = Math.max(...points.map(([x]) => Math.abs(x)));
  const position = panel.getAttribute('position');
  for (let vertex = 0; vertex < position.count; vertex++) {
    const taper = 1 - 0.72 * Math.abs(position.getX(vertex)) / tip;
    position.setZ(vertex, (position.getZ(vertex) - 0.015) * taper);
  }
  panel.computeVertexNormals();
  parts.add(color, panel.rotateX(-Math.PI / 2), [0, height + 0.0225, 0]);

  // Trace the hinge line inboard of the trailing edge and follow the tapered skin.
  const [edgeA, edgeB] = points.slice(2, 4);
  const root = points[0];
  const hinge = (along: number, inset: number): [number, number] => [
    THREE.MathUtils.lerp(THREE.MathUtils.lerp(edgeA[0], edgeB[0], along), root[0], inset),
    THREE.MathUtils.lerp(THREE.MathUtils.lerp(edgeA[1], edgeB[1], along), root[1], inset),
  ];
  const seam = new THREE.Shape([hinge(0.12, 0.14), hinge(0.90, 0.14), hinge(0.90, 0.17), hinge(0.12, 0.17)]
    .map(([x, z]) => new THREE.Vector2(x, -z)));
  const seamGeometry = new THREE.ShapeGeometry(seam).rotateX(-Math.PI / 2);
  const seamPosition = seamGeometry.getAttribute('position');
  for (let vertex = 0; vertex < seamPosition.count; vertex++) {
    const taper = 1 - 0.72 * Math.abs(seamPosition.getX(vertex)) / tip;
    seamPosition.setY(vertex, 0.0225 * taper + 0.001);
  }
  seamGeometry.computeVertexNormals();
  parts.add(steel, seamGeometry, [0, height + 0.0225, 0]);
}

function wingSurface(parts: Parts, color: number, height: number, points: [number, number][]): void {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  parts.add(color, new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), [0, height, 0]);
}

type AirframeSection = [z: number, halfWidth: number, bottom: number, top: number];

function smoothSections(profile: AirframeSection[]): AirframeSection[] {
  const sections: AirframeSection[] = [profile[0]];
  const samplesPerSection = 4;
  for (let index = 1; index < profile.length; index++) {
    const start = profile[index - 1];
    const end = profile[index];
    const previous = profile[index - 2] ?? start;
    const following = profile[index + 1] ?? end;
    const length = end[0] - start[0];
    for (let step = 1; step < samplesPerSection; step++) {
      const t = step / samplesPerSection;
      const interpolate = (component: 1 | 2 | 3) => {
        const a = start[component];
        const b = end[component];
        const leftSlope = length * (b - previous[component]) / (end[0] - previous[0]);
        const rightSlope = length * (following[component] - a) / (following[0] - start[0]);
        const y = THREE.MathUtils.lerp(a, b, t * t * (3 - 2 * t))
          + t * (1 - t) * ((1 - t) * leftSlope - t * rightSlope);
        return THREE.MathUtils.clamp(y, Math.min(a, b), Math.max(a, b));
      };
      sections.push([start[0] + length * t, interpolate(1), interpolate(2), interpolate(3)]);
    }
    sections.push(end);
  }
  return sections;
}

/** Loft smooth or chamfered cross sections along the aircraft silhouette. */
function fuselage(parts: Parts, color: number, profile: AirframeSection[], angular = false, offset = 0, openFront = false): void {
  const sections = angular ? profile : smoothSections(profile);
  const corners = [[0.64, 1], [1, 0.53], [0.76, 0], [-0.76, 0], [-1, 0.53], [-0.64, 1]];
  const rings = 16 * MODEL_DETAIL;
  const ring = angular
    ? corners.flatMap(([x, y], index) => {
      const [nextX, nextY] = corners[(index + 1) % corners.length];
      return [0.09, 0.91].map((t) => [THREE.MathUtils.lerp(x, nextX, t), THREE.MathUtils.lerp(y, nextY, t)]);
    })
    : Array.from({ length: rings }, (_, index) => {
      const angle = (index + 0.5) * Math.PI * 2 / rings;
      return [Math.sin(angle), (Math.cos(angle) + 1) / 2];
    });
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const [index, [z, width, bottom, top]] of sections.entries()) {
    for (const [vertex, [x, y]] of ring.entries()) {
      positions.push(x * width, THREE.MathUtils.lerp(bottom, top, y), z);
      uvs.push(vertex / ring.length, index / (sections.length - 1));
    }
    if (index === 0) continue;
    for (let vertex = 0; vertex < ring.length; vertex++) {
      const current = index * ring.length + vertex;
      const next = index * ring.length + (vertex + 1) % ring.length;
      indices.push(current - ring.length, next, current, current - ring.length, next - ring.length, next);
    }
  }
  const last = (sections.length - 1) * ring.length;
  for (let vertex = 1; vertex < ring.length - 1; vertex++) {
    if (!openFront) indices.push(0, vertex + 1, vertex);
    indices.push(last, last + vertex, last + vertex + 1);
  }
  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shell.setIndex(indices);
  shell.computeVertexNormals();
  if (!angular) {
    parts.add(color, shell, [offset, 0, 0]);
    return;
  }
  const faceted = shell.toNonIndexed();
  shell.dispose();
  faceted.computeVertexNormals();
  parts.add(color, mergeVertices(faceted), [offset, 0, 0]);
  faceted.dispose();
}

function airframeIntake(parts: Parts, color: number, x: number, z: number, width: number, height: number): void {
  const y = 0.21;
  const housing = new THREE.BoxGeometry(width, height, 0.38).rotateY(-Math.sign(x) * 0.08);
  parts.add(color, housing, [x, y, z - 0.17]);
  parts.box(rubber, [width * 0.78, height * 0.72, 0.014], [x, y, z + 0.024]);
}

function undersideIntake(parts: Parts, color: number, x: number): void {
  // Recess the dark surface behind the lip where the duct meets the belly.
  fuselage(parts, color, [[0.235, 0.073, 0.087, 0.169], [0.062, 0.087, 0.079, 0.196],
    [-0.25, 0.103, 0.064, 0.236], [-0.64, 0.105, 0.101, 0.276]], true, x, true);
  parts.box(rubber, [0.135, 0.070, 0.008], [x, 0.128, 0.190]);
}

function jetNozzle(parts: Parts, x: number, z: number, radius: number, flat = false): void {
  if (flat) {
    parts.box(steel, [radius * 2.12, radius * 0.94, 0.22], [x, 0.25, z + 0.075]);
    parts.box(rubber, [radius * 1.81, radius * 0.52, 0.014], [x, 0.25, z - 0.043]);
  } else {
    parts.tube(steel, radius * 0.81, [x, 0.255, z - 0.07], [x, 0.255, z + 0.12], radius);
    parts.tube(rubber, radius * 0.62, [x, 0.255, z - 0.077], [x, 0.255, z - 0.066]);
    parts.tube(steel, radius * 0.85, [x, 0.255, z - 0.041], [x, 0.255, z - 0.029]);
  }
}

function sweptFin(parts: Parts, color: number, x: number, y: number, cant: number, points: [number, number][]): void {
  const shape = new THREE.Shape(points.map(([height, z]) => new THREE.Vector2(height, z)));
  const fin = fighterPanel(shape, 0.034).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(-0.017, 0, 0);
  parts.add(color, fin.rotateZ(-Math.sign(x) * cant), [x, y, 0]);
}

function stealthCockpit(parts: Parts, f22: boolean): void {
  const canopy: AirframeSection[] = f22
    ? [[0.80, 0.035, 0.352, 0.390], [0.65, 0.097, 0.367, 0.499], [0.49, 0.112, 0.389, 0.539], [0.31, 0.096, 0.410, 0.510], [0.15, 0.040, 0.408, 0.453]]
    : [[0.79, 0.035, 0.363, 0.405], [0.66, 0.092, 0.374, 0.516], [0.53, 0.109, 0.388, 0.549], [0.37, 0.104, 0.423, 0.531], [0.22, 0.040, 0.451, 0.483]];
  fuselage(parts, 0x434f56, canopy);
}

function intakeFace(parts: Parts, color: number, side: number, z: number, x: number, bump: boolean): void {
  const face = bump
    ? [[x - 0.061, 0.215], [x + 0.043, 0.184], [x + 0.075, 0.281], [x - 0.045, 0.319]]
    : [[x - 0.077, 0.171], [x + 0.061, 0.188], [x + 0.083, 0.287], [x - 0.071, 0.303]];
  const outline = new THREE.Shape(face.map(([u, y]) => new THREE.Vector2(u * side, y)));
  const surround = fighterPanel(outline, 0.038);
  const opening = surround.clone().translate(-x * side, -0.248, 0).scale(0.77, 0.76, 0.12).translate(x * side, 0.248, 0);
  parts.add(color, surround, [0, 0, z]);
  parts.add(rubber, opening, [0, 0, z + 0.039]);
}

function f22Fighter(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0x85929a;
  const edge = 0x939da0;
  const aft = 0x707e87;
  fuselage(parts, hull, [
    [1.15, 0.009, 0.287, 0.303], [0.91, 0.103, 0.221, 0.350], [0.66, 0.187, 0.175, 0.403],
    [0.38, 0.277, 0.141, 0.433], [0.07, 0.330, 0.129, 0.435], [-0.39, 0.323, 0.138, 0.409],
    [-0.74, 0.281, 0.161, 0.367], [-0.98, 0.241, 0.200, 0.307],
  ], true);
  stealthCockpit(parts, true);
  for (const side of [-1, 1]) {
    fuselage(parts, hull, [[0.37, 0.087, 0.154, 0.322], [0.18, 0.111, 0.127, 0.369],
      [-0.38, 0.133, 0.136, 0.389], [-0.81, 0.117, 0.156, 0.362], [-1.035, 0.106, 0.186, 0.323]], true, side * 0.144);
    intakeFace(parts, aft, side, 0.365, 0.233, false);
    wingPanel(parts, hull, 0.251, [[side * 0.234, 0.31], [side * 0.815, -0.184], [side * 0.794, -0.314],
      [side * 0.361, -0.584], [side * 0.247, -0.542]]);
    wingPanel(parts, edge, 0.258, [[side * 0.442, -0.444], [side * 0.794, -0.314],
      [side * 0.753, -0.347], [side * 0.432, -0.525]]);
    wingSurface(parts, aft, 0.284, [[side * 0.390, -0.496], [side * 0.430, -0.466],
      [side * 0.667, -0.367], [side * 0.661, -0.378], [side * 0.433, -0.478], [side * 0.395, -0.506]]);
    wingPanel(parts, hull, 0.236, [[side * 0.207, -0.554], [side * 0.535, -0.841], [side * 0.499, -1.007],
      [side * 0.237, -1.086], [side * 0.188, -0.951]]);
    sweptFin(parts, aft, side * 0.238, 0.322, 0.29, [[0, -0.543], [0.277, -0.753], [0.288, -0.889], [0, -1.016]]);
    jetNozzle(parts, side * 0.122, -1.035, 0.103, true);
    parts.box(accent, [0.081, 0.007, 0.066], [side * 0.586, 0.286, -0.255]);
  }
  return parts.build([0.23, 0.145, 0.08]);
}

function f35Fighter(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0x748089;
  const leadingEdge = 0x899397;
  const trim = 0x626e78;
  fuselage(parts, hull, [
    [1.054, 0.012, 0.262, 0.282], [0.87, 0.088, 0.208, 0.352], [0.65, 0.163, 0.155, 0.402],
    [0.38, 0.256, 0.103, 0.461], [0.08, 0.302, 0.095, 0.483], [-0.28, 0.299, 0.105, 0.449],
    [-0.59, 0.260, 0.115, 0.413], [-0.83, 0.203, 0.144, 0.382], [-0.965, 0.133, 0.134, 0.369],
  ]);
  stealthCockpit(parts, false);
  for (const side of [-1, 1]) {
    fuselage(parts, hull, [[0.41, 0.065, 0.169, 0.331], [0.30, 0.100, 0.129, 0.374],
      [0.04, 0.112, 0.098, 0.390], [-0.43, 0.096, 0.113, 0.347], [-0.68, 0.047, 0.165, 0.300]], false, side * 0.184);
    intakeFace(parts, trim, side, 0.384, 0.204, true);
    parts.sphere(hull, [0.044, 0.065, 0.131], [side * 0.168, 0.252, 0.445]);
    wingPanel(parts, hull, 0.237, [[side * 0.228, 0.189], [side * 0.732, -0.184], [side * 0.717, -0.305],
      [side * 0.350, -0.471], [side * 0.239, -0.405]]);
    wingPanel(parts, leadingEdge, 0.246, [[side * 0.269, 0.151], [side * 0.732, -0.184],
      [side * 0.727, -0.222], [side * 0.301, 0.094]]);
    wingSurface(parts, trim, 0.266, [[side * 0.348, -0.340], [side * 0.637, -0.253],
      [side * 0.649, -0.265], [side * 0.352, -0.353]]);
    wingPanel(parts, hull, 0.225, [[side * 0.153, -0.531], [side * 0.459, -0.748], [side * 0.439, -0.871],
      [side * 0.212, -0.946], [side * 0.136, -0.881]]);
    sweptFin(parts, trim, side * 0.176, 0.300, 0.42, [[0, -0.447], [0.269, -0.663], [0.273, -0.765], [0, -0.901]]);
    parts.box(accent, [0.072, 0.007, 0.059], [side * 0.528, 0.274, -0.225]);
  }
  jetNozzle(parts, 0, -0.979, 0.126);
  return parts.build([0.23, 0.145, 0.08]);
}

function flyingLeopard(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0x9b9e91;
  const trim = 0x717e7b;
  fuselage(parts, hull, [
    [1.24, 0.015, 0.251, 0.270], [0.96, 0.112, 0.185, 0.354], [0.64, 0.168, 0.146, 0.448],
    [0.28, 0.218, 0.106, 0.461], [-0.31, 0.241, 0.111, 0.450], [-0.82, 0.216, 0.147, 0.385], [-1.06, 0.184, 0.144, 0.356],
  ]);
  parts.sphere(glass, [0.105, 0.097, 0.32], [0, 0.438, 0.43]);
  parts.add(trim, new THREE.TorusGeometry(1, 0.046, 6, 20 * MODEL_DETAIL).scale(0.105, 0.097, 0.1), [0, 0.438, 0.45]);
  for (const side of [-1, 1]) {
    airframeIntake(parts, trim, side * 0.194, 0.52, 0.127, 0.135);
    wingPanel(parts, hull, 0.274, [[side * 0.17, 0.27], [side * 0.855, -0.236], [side * 0.833, -0.402], [side * 0.20, -0.552]]);
    wingPanel(parts, trim, 0.254, [[side * 0.159, -0.61], [side * 0.46, -0.873], [side * 0.423, -1.014], [side * 0.154, -0.989]]);
    parts.box(accent, [0.107, 0.013, 0.075], [side * 0.586, 0.315, -0.276]);
    jetNozzle(parts, side * 0.104, -1.052, 0.096);
  }
  sweptFin(parts, trim, 0, 0.385, 0, [[0, -0.34], [0.383, -0.69], [0.348, -0.856], [0, -1.04]]);
  return parts.build([0.18, 0.149, 0.23]);
}

function flyingWingDrone(accent: number): THREE.Group {
  const p = new Parts();
  const hull = 0x7d8790;
  fuselage(p, hull, [[0.87, 0.012, 0.19, 0.20], [0.26, 0.20, 0.14, 0.34],
    [-0.28, 0.23, 0.13, 0.30], [-0.54, 0.11, 0.18, 0.24]], true);
  for (const side of [-1, 1]) {
    wingPanel(p, hull, 0.20, [[0, 0.87], [1.37 * side, -0.55], [0.84 * side, -0.39],
      [0.63 * side, -0.54], [0.42 * side, -0.39], [0.22 * side, -0.55], [0, -0.44]]);
    p.box(accent, [0.085, 0.012, 0.05], [0.76 * side, 0.24, -0.23]);
  }
  return p.build([0, 0.13, 0.30]);
}

function heavyTransport(accent: number, globemaster: boolean): THREE.Group {
  const p = new Parts();
  const hull = 0x929da1;
  fuselage(p, hull, [[1.62, 0.03, 0.32, 0.42], [1.31, 0.24, 0.17, 0.60],
    [0.90, 0.33, 0.09, 0.72], [-0.68, 0.34, 0.09, 0.72], [-1.32, 0.21, 0.30, 0.64], [-1.69, 0.05, 0.46, 0.56]]);
  p.sphere(glass, [0.21, 0.09, 0.22], [0, 0.56, 1.15]);
  sweptFin(p, hull, 0, 0.55, 0, [[0, -0.88], [0.64, -1.43], [0.64, -1.60], [0, -1.58]]);
  for (const side of [-1, 1]) {
    wingPanel(p, hull, 0.63, [[0.18 * side, 0.55], [1.94 * side, -0.31], [1.94 * side, -0.52], [0.20 * side, -0.17]]);
    if (globemaster) sweptFin(p, hull, 1.92 * side, 0.63, side * 0.14, [[0, -0.31], [0.19, -0.45], [0.18, -0.52], [0, -0.52]]);
    wingPanel(p, hull, 1.14, [[0, -1.35], [0.69 * side, -1.62], [0.67 * side, -1.78], [0, -1.56]]);
    for (const [x, z] of [[0.70, 0.23], [1.34, -0.08]]) {
      p.box(hull, [0.065, 0.20, 0.21], [x * side, 0.51, z]);
      p.tube(hull, 0.123, [x * side, 0.36, z - 0.13], [x * side, 0.36, z + 0.23]);
      p.tube(steel, 0.092, [x * side, 0.36, z + 0.23], [x * side, 0.36, z + 0.237]);
    }
    p.box(accent, [0.12, 0.015, 0.08], [side * 1.35, 0.67, -0.17]);
  }
  return p.build();
}

function nighthawk(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0x454b4e;
  const panel = 0x535b5d;
  const trim = 0x303739;
  fuselage(parts, hull, [
    [1.08, 0.017, 0.239, 0.247], [0.72, 0.166, 0.183, 0.318], [0.37, 0.263, 0.141, 0.405],
    [-0.04, 0.365, 0.121, 0.429], [-0.39, 0.364, 0.143, 0.344], [-0.69, 0.249, 0.151, 0.253], [-0.93, 0.148, 0.166, 0.235],
  ], true);
  fuselage(parts, 0x41565e, [[0.70, 0.026, 0.278, 0.345], [0.51, 0.085, 0.307, 0.446],
    [0.32, 0.094, 0.355, 0.458], [0.22, 0.070, 0.364, 0.410]], true);
  for (const side of [-1, 1]) {
    wingPanel(parts, hull, 0.195, [[side * 0.052, 0.96], [side * 0.89, -0.425], [side * 0.87, -0.50],
      [side * 0.50, -0.502], [side * 0.29, -0.792], [side * 0.15, -0.93], [side * 0.052, -0.72]]);
    wingPanel(parts, panel, 0.205, [[side * 0.13, 0.62], [side * 0.508, -0.09], [side * 0.45, -0.365], [side * 0.21, -0.54]]);
    wingSurface(parts, trim, 0.224, [[side * 0.519, -0.412], [side * 0.840, -0.422],
      [side * 0.835, -0.433], [side * 0.521, -0.426], [side * 0.445, -0.493], [side * 0.432, -0.492]]);
    sweptFin(parts, trim, side * 0.153, 0.236, 0.58, [[0, -0.456], [0.278, -0.703], [0.255, -0.800], [0, -0.922]]);
    parts.box(trim, [0.137, 0.027, 0.036], [side * 0.09, 0.207, -0.900]);
    parts.box(accent, [0.079, 0.009, 0.055], [side * 0.570, 0.233, -0.359]);
  }
  return parts.build([0, 0.138, 0.12]);
}

function fighter(accent: number, eagle: boolean, groundAttack: boolean): THREE.Group {
  const parts = new Parts();
  const hull = eagle ? 0x879196 : 0x969c91;
  const trim = eagle ? 0x646f77 : 0x697b73;
  const fin = eagle ? 0x76818b : 0x829188;
  fuselage(parts, hull, [
    [1.19, 0.015, 0.27, 0.28], [0.85, 0.095, 0.19, 0.35],
    [0.48, 0.152, 0.13, 0.43], [0.12, eagle ? 0.195 : 0.207, 0.115, 0.46],
    [-0.43, 0.22, 0.105, 0.46], [-0.85, 0.175, 0.115, 0.415],
  ], !eagle);
  const inlet = eagle ? 0.455 : 0.49;
  fuselage(parts, trim, [[inlet, 0.126, 0.078, 0.229], [0.31, 0.147, 0.074, 0.245],
    [-0.05, 0.166, 0.09, 0.254], [-0.38, 0.135, 0.125, 0.251]], !eagle);
  const scoop = new THREE.Shape();
  if (eagle) {
    scoop.moveTo(0.106, 0.173);
    scoop.quadraticCurveTo(0.101, 0.101, 0, 0.097);
    scoop.quadraticCurveTo(-0.101, 0.101, -0.106, 0.173);
    scoop.quadraticCurveTo(0, 0.199, 0.106, 0.173);
  } else {
    scoop.moveTo(0.105, 0.179);
    scoop.lineTo(0.084, 0.107);
    scoop.lineTo(-0.084, 0.107);
    scoop.lineTo(-0.105, 0.179);
  }
  scoop.closePath();
  parts.add(rubber, new THREE.ShapeGeometry(scoop, 4 * MODEL_DETAIL), [0, 0, inlet + 0.001]);
  jetNozzle(parts, 0, -0.94, eagle ? 0.156 : 0.169);
  const canopy: AirframeSection[] = eagle
    ? [[0.653, 0.013, 0.389, 0.391], [0.54, 0.080, 0.401, 0.472], [0.36, 0.119, 0.42, 0.531],
      [0.18, 0.116, 0.441, 0.534], [0.035, 0.078, 0.454, 0.484], [-0.048, 0.018, 0.455, 0.461]]
    : [[0.598, 0.015, 0.406, 0.411], [0.486, 0.074, 0.414, 0.477], [0.333, 0.102, 0.427, 0.517],
      [0.175, 0.097, 0.445, 0.516], [0.071, 0.055, 0.457, 0.482], [0.028, 0.012, 0.458, 0.462]];
  fuselage(parts, glass, canopy);

  for (const side of [-1, 1]) {
    wingPanel(parts, hull, 0.24, eagle
      ? [[side * 0.13, 0.30], [side * 0.91, -0.26], [side * 0.89, -0.57], [side * 0.14, -0.49]]
      : [[side * 0.12, 0.19], [side * 0.94, -0.55], [side * 0.84, -0.67], [side * 0.12, -0.68]]);
    if (eagle) {
      wingPanel(parts, fin, 0.267, [[side * 0.14, 0.51], [side * 0.36, 0.24], [side * 0.38, -0.24], [side * 0.16, -0.45]]);
      wingPanel(parts, fin, 0.29, [[side * 0.13, -0.61], [side * 0.48, -0.82], [side * 0.45, -1.08], [side * 0.13, -0.98]]);
    } else {
      wingPanel(parts, fin, 0.32, [[side * 0.12, 0.65], [side * 0.46, 0.43], [side * 0.38, 0.27], [side * 0.11, 0.37]]);
    }
    const wingMarkZ = eagle ? -0.37 : -0.56;
    parts.box(accent, [0.15, 0.016, 0.10], [side * 0.58, 0.286, wingMarkZ]);
    parts.tube(fin, 0.005, [side * 0.34, 0.279, eagle ? -0.465 : -0.62],
      [side * (eagle ? 0.87 : 0.82), 0.271, eagle ? -0.50 : -0.622]);
    parts.sphere(side < 0 ? 0x9c4540 : 0x4e8b6a, [0.017, 0.010, 0.027],
      [side * (eagle ? 0.903 : 0.914), 0.265, eagle ? -0.346 : -0.568]);
    if (groundAttack) {
      const x = side * 0.47;
      parts.box(trim, [0.07, 0.09, 0.25], [x, 0.195, -0.41]);
      parts.tube(0x635e40, 0.072, [x, 0.115, -0.72], [x, 0.115, -0.32]);
      parts.tube(0xb2a375, 0.072, [x, 0.115, -0.32], [x, 0.115, -0.22], 0.022);
      parts.tube(0xcaae58, 0.074, [x, 0.115, -0.39], [x, 0.115, -0.35]);
    } else {
      parts.tube(0xd7d9ce, 0.038, [side * 0.64, 0.195, -0.68], [side * 0.64, 0.195, -0.27], 0.018);
    }
  }
  const tail = new THREE.Shape([
    new THREE.Vector2(0.38, -0.37), new THREE.Vector2(0.79, -0.75),
    new THREE.Vector2(0.77, -0.93), new THREE.Vector2(0.37, -0.94),
  ]);
  parts.add(fin, fighterPanel(tail, 0.065).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), [-0.0325, 0, 0]);
  return parts.build(groundAttack ? [0.47, 0.115, -0.22] : [0.64, 0.195, -0.27]);
}

interface FighterAirframe {
  color: number;
  length: number;
  body: number;
  wing: [number, number][];
  finSpacing: number;
  finCant?: number;
  engineSpacing: number;
  intake: 'side' | 'underside' | 'nose';
  tailHeight: number;
  wideEngineDeck?: boolean;
  canards?: boolean;
}

const fighterAirframes: Partial<Record<PieceDesign, FighterAirframe>> = {
  j16Ground: { color: 0x748795, length: 1.23, body: 0.25, wing: [[0.20, 0.30], [1.16, -0.32], [1.12, -0.53], [0.24, -0.80]], finSpacing: 0.35, engineSpacing: 0.23, intake: 'underside', tailHeight: 0.79 },
  j20: { color: 0x667378, length: 1.27, body: 0.28, wing: [[0.19, 0.31], [1.05, -0.57], [0.97, -0.77], [0.22, -0.72]], finSpacing: 0.34, engineSpacing: 0.16, intake: 'side', tailHeight: 0.68, canards: true },
  j35: { color: 0xa1a9a5, length: 1.08, body: 0.255, wing: [[0.17, 0.25], [0.98, -0.17], [0.86, -0.42], [0.31, -0.67], [0.17, -0.58]], finSpacing: 0.32, engineSpacing: 0.135, intake: 'side', tailHeight: 0.72 },
  f15: { color: 0xa0a8aa, length: 1.12, body: 0.29, wing: [[0.21, 0.36], [1.13, -0.22], [1.10, -0.49], [0.23, -0.64]], finSpacing: 0.35, engineSpacing: 0.21, intake: 'side', tailHeight: 0.88 },
  j11: { color: 0x8d9d9c, length: 1.18, body: 0.245, wing: [[0.20, 0.22], [1.18, -0.40], [1.11, -0.63], [0.25, -0.91]], finSpacing: 0.35, engineSpacing: 0.24, intake: 'underside', tailHeight: 0.77 },
  f14: { color: 0xb4b8b4, length: 1.16, body: 0.25, wing: [[0.29, 0.29], [1.27, -0.30], [1.23, -0.53], [0.86, -0.57], [0.32, -0.70]], finSpacing: 0.39, engineSpacing: 0.28, intake: 'side', tailHeight: 0.78, wideEngineDeck: true },
  fa18Ground: {
    color: 0xa2a9aa, length: 1.12, body: 0.25,
    wing: [[0.22, 0.29], [0.92, -0.07], [0.91, -0.31], [0.47, -0.48], [0.23, -0.58]],
    finSpacing: 0.28, finCant: 0.28, engineSpacing: 0.145, intake: 'side', tailHeight: 0.73,
  },
  j8: { color: 0xadbbb2, length: 1.23, body: 0.17, wing: [[0.13, 0.16], [0.90, -0.66], [0.79, -0.74], [0.13, -0.68]], finSpacing: 0, engineSpacing: 0.10, intake: 'side', tailHeight: 0.79 },
  j7: { color: 0xb1b8ae, length: 0.97, body: 0.155, wing: [[0.13, 0.19], [0.77, -0.54], [0.68, -0.58], [0.13, -0.57]], finSpacing: 0, engineSpacing: 0, intake: 'nose', tailHeight: 0.83 },
};

function rosterFighter(accent: number, frame: FighterAirframe, stealth: boolean, groundAttack: boolean): THREE.Group {
  const parts = new Parts();
  const { color, length, body, wing, finSpacing, engineSpacing, canards, intake, tailHeight, wideEngineDeck } = frame;
  const finCant = frame.finCant ?? (stealth ? 0.24 : 0);
  const trim = new THREE.Color(color).multiplyScalar(0.72).getHex();
  const rear = -length * 0.86;
  const front = length * 0.58;
  const noseIntake = intake === 'nose';
  const noseWidth = noseIntake ? body * 0.69 : 0.012;
  const shoulder = stealth ? 1 : 0.81;
  const deck = body > 0.26 ? 0.445 : 0.409;
  fuselage(parts, color, [
    [length, noseWidth, noseIntake ? 0.151 : 0.28, noseIntake ? 0.371 : 0.289],
    [front, body * 0.62, 0.158, 0.382], [length * 0.30, body * shoulder, 0.112, deck],
    [-0.18, body, 0.096, deck], [rear + 0.28, body * (wideEngineDeck ? 0.66 : 0.93), 0.127, deck - 0.018],
    [rear, body * (engineSpacing ? 0.73 : 0.83), 0.159, 0.369],
  ], stealth || wideEngineDeck);
  parts.sphere(glass, [body * (stealth ? 0.37 : 0.59), 0.095, wideEngineDeck ? 0.335 : 0.265], [0, deck - 0.017, front - 0.225]);
  parts.sphere(glassHighlight, [0.015, 0.012, 0.126], [-0.038, deck + 0.073, front - 0.207]);
  if (wideEngineDeck) {
    parts.add(color, new THREE.TorusGeometry(1, 0.055, 6, 20 * MODEL_DETAIL).scale(0.145, 0.091, 0.11), [0, deck - 0.017, front - 0.225]);
  }
  if (noseIntake) {
    parts.tube(steel, body * 0.70, [0, 0.26, length - 0.018], [0, 0.26, length + 0.015]);
    parts.tube(rubber, body * 0.58, [0, 0.26, length + 0.012], [0, 0.26, length + 0.020]);
    parts.tube(trim, body * 0.35, [0, 0.26, length + 0.020], [0, 0.26, length + 0.077], 0.012);
  }

  for (const side of [-1, 1]) {
    wingPanel(parts, color, 0.24, wing.map(([x, z]) => [x * side, z]));
    if (finSpacing > 0) {
      const root = wideEngineDeck ? 0.62 : body + 0.19;
      wingPanel(parts, color, 0.279, [[side * body * 0.47, front], [side * root, wideEngineDeck ? -0.08 : 0.055],
        [side * root * 0.94, -0.42], [side * body * 0.89, rear + 0.15]]);
    }
    if (intake === 'underside') {
      undersideIntake(parts, color, engineSpacing * 0.88 * side);
    } else if (!noseIntake) {
      const intakeX = (wideEngineDeck ? 0.30 : body * 0.92) * side;
      airframeIntake(parts, trim, intakeX, wideEngineDeck ? 0.28 : 0.36, body * 0.71, stealth ? 0.108 : 0.155);
    }
    wingPanel(parts, trim, 0.29, [[side * 0.12, rear + 0.34], [side * 0.57, rear + 0.08], [side * 0.47, rear - 0.17], [side * 0.14, rear - 0.10]]);
    if (canards) wingPanel(parts, trim, 0.30, [[side * 0.13, 0.72], [side * 0.51, 0.47], [side * 0.38, 0.36], [side * 0.14, 0.44]]);
    const [tipX, tipZ] = wing[1];
    parts.box(accent, [0.13, 0.013, 0.073], [side * tipX * 0.67, 0.277, tipZ - (finSpacing ? 0.086 : -0.050)]);
    if (groundAttack) {
      const x = side * 0.55;
      parts.box(trim, [0.047, 0.09, 0.21], [x, 0.193, -0.25]);
      parts.tube(steel, 0.055, [x, 0.135, -0.48], [x, 0.135, -0.21]);
      parts.tube(trim, 0.055, [x, 0.135, -0.21], [x, 0.135, -0.14], 0.039);
    } else if (!stealth) {
      parts.tube(0xd7d9ce, 0.035, [side * 0.56, 0.207, -0.72], [side * 0.56, 0.207, -0.35], 0.014);
    }
  }

  for (const x of engineSpacing ? [-engineSpacing, engineSpacing] : [0]) {
    const radius = body * (engineSpacing ? 0.56 : 0.69);
    if (x !== 0) {
      fuselage(parts, color, [[rear + 0.81, radius * 0.64, 0.13, 0.32], [rear + 0.48, radius, 0.11, deck - 0.012], [rear + 0.03, radius, 0.124, 0.376]], stealth || wideEngineDeck, x);
    }
    jetNozzle(parts, x, rear - 0.065, radius);
  }
  const tail = new THREE.Shape([
    new THREE.Vector2(0.28, rear + 0.47), new THREE.Vector2(tailHeight, rear + 0.065),
    new THREE.Vector2(tailHeight - 0.028, rear - 0.137), new THREE.Vector2(0.28, rear - 0.15),
  ]);
  for (const x of finSpacing ? [-finSpacing, finSpacing] : [0]) {
    const fin = fighterPanel(tail, 0.048).rotateZ(Math.PI / 2).rotateY(Math.PI / 2);
    if (finCant) fin.rotateZ(-Math.sign(x) * finCant);
    parts.add(trim, fin, [x - 0.024, 0, 0]);
  }
  if (groundAttack) return parts.build([0.55, 0.135, -0.14]);
  return parts.build(stealth ? [0.23, 0.145, 0.08] : [0.56, 0.178, -0.35]);
}

function thunderbolt(accent: number): THREE.Group {
  const parts = new Parts();
  const paint = 0x9ba39f;
  const trim = 0x75817b;
  fuselage(parts, paint, [[1.21, 0.043, 0.20, 0.30], [0.99, 0.134, 0.133, 0.383],
    [0.63, 0.186, 0.106, 0.441], [0.10, 0.182, 0.118, 0.431], [-0.56, 0.144, 0.167, 0.403],
    [-1.04, 0.088, 0.252, 0.351], [-1.26, 0.039, 0.271, 0.313]]);
  parts.sphere(glass, [0.126, 0.108, 0.244], [0, 0.419, 0.57]);
  parts.sphere(glassHighlight, [0.018, 0.011, 0.121], [-0.048, 0.516, 0.601]);
  parts.tube(steel, 0.033, [0, 0.214, 1.165], [0, 0.214, 1.233]);
  const finOutline = new THREE.Shape([new THREE.Vector2(0.307, -0.80), new THREE.Vector2(0.695, -0.99),
    new THREE.Vector2(0.669, -1.15), new THREE.Vector2(0.296, -1.21)]);

  for (const side of [-1, 1]) {
    wingPanel(parts, paint, 0.218, [[0.10 * side, 0.32], [1.42 * side, 0.224], [1.45 * side, -0.019],
      [1.12 * side, -0.214], [0.53 * side, -0.33], [0.13 * side, -0.438]]);
    wingPanel(parts, trim, 0.297, [[0.046 * side, -0.787], [0.56 * side, -0.86],
      [0.56 * side, -1.108], [0.056 * side, -1.172]]);
    parts.add(paint, fighterPanel(finOutline, 0.047).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), [side * 0.55 - 0.0235, 0, 0]);
    parts.box(accent, [0.139, 0.014, 0.084], [side * 0.93, 0.248, -0.071]);
    parts.box(trim, [0.143, 0.177, 0.36], [side * 0.224, 0.398, -0.56]);
    const engineX = side * 0.31;
    fuselage(parts, paint, [[-0.31, 0.135, 0.349, 0.616], [-0.444, 0.167, 0.316, 0.648],
      [-0.698, 0.152, 0.324, 0.628], [-0.872, 0.101, 0.38, 0.565]], false, engineX);
    parts.tube(rubber, 0.111, [engineX, 0.482, -0.314], [engineX, 0.482, -0.302]);
    parts.tube(steel, 0.091, [engineX, 0.472, -0.936], [engineX, 0.472, -0.845], 0.107);
    parts.tube(rubber, 0.065, [engineX, 0.472, -0.940], [engineX, 0.472, -0.934]);
    for (const pylon of [0.52, 0.81]) {
      const x = side * pylon;
      parts.box(trim, [0.060, 0.076, 0.204], [x, 0.179, 0.014]);
      parts.tube(0x6e7260, 0.051, [x, 0.126, -0.20], [x, 0.126, 0.133]);
    }
  }

  return parts.build([0.52, 0.126, 0.133]);
}

function harrierAttackAircraft(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0x88959c;
  const trim = 0x69767e;
  fuselage(parts, hull, [[1.18, 0.018, 0.190, 0.220], [0.97, 0.108, 0.143, 0.300],
    [0.69, 0.152, 0.114, 0.382], [0.33, 0.185, 0.084, 0.414], [-0.05, 0.217, 0.076, 0.435],
    [-0.40, 0.184, 0.107, 0.387], [-0.80, 0.098, 0.202, 0.331], [-1.12, 0.042, 0.236, 0.299]]);
  fuselage(parts, glass, [[0.78, 0.025, 0.335, 0.358], [0.65, 0.082, 0.340, 0.468],
    [0.50, 0.106, 0.366, 0.520], [0.33, 0.095, 0.395, 0.487], [0.22, 0.043, 0.409, 0.435]]);
  sweptFin(parts, hull, 0, 0.28, 0, [[0, -0.44], [0.57, -0.81], [0.56, -0.97], [0, -1.11]]);
  parts.sphere(trim, [0.132, 0.062, 0.293], [0, 0.085, 0.02]);

  for (const side of [-1, 1]) {
    const intakeX = side * 0.215;
    fuselage(parts, hull, [[0.33, 0.094, 0.144, 0.391], [0.17, 0.116, 0.108, 0.434],
      [-0.12, 0.108, 0.104, 0.405], [-0.41, 0.059, 0.159, 0.368]], false, intakeX, true);
    parts.sphere(rubber, [0.077, 0.110, 0.017], [intakeX, 0.267, 0.323]);
    wingPanel(parts, hull, 0.363, [[side * 0.18, 0.175], [side * 0.779, -0.20],
      [side * 0.754, -0.39], [side * 0.20, -0.432]]);
    wingPanel(parts, trim, 0.267, [[side * 0.08, -0.66], [side * 0.404, -0.91],
      [side * 0.371, -1.049], [side * 0.052, -1.042]]);
    parts.box(accent, [0.070, 0.009, 0.050], [side * 0.60, 0.399, -0.26]);
    for (const z of [0.009, -0.30]) {
      parts.sphere(trim, [0.059, 0.055, 0.088], [side * 0.217, 0.147, z]);
      parts.tube(steel, 0.045, [side * 0.227, 0.143, z], [side * 0.255, 0.105, z - 0.034], 0.036);
    }
    for (const x of [0.40, 0.60]) {
      parts.box(trim, [0.032, 0.056, 0.127], [side * x, 0.348, -0.18 - x * 0.18]);
      parts.sphere(hull, [0.027, 0.027, 0.139], [side * x, 0.310, -0.18 - x * 0.18]);
    }
  }

  return parts.build([0.40, 0.31, -0.11]);
}

function q5AttackAircraft(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0xb6bdb1;
  const trim = 0x8b948a;
  fuselage(parts, hull, [[1.04, 0.012, 0.246, 0.262], [0.84, 0.070, 0.186, 0.316],
    [0.60, 0.122, 0.146, 0.368], [0.30, 0.152, 0.116, 0.398], [-0.02, 0.146, 0.110, 0.390],
    [-0.40, 0.164, 0.122, 0.384], [-0.76, 0.148, 0.152, 0.360], [-1.00, 0.118, 0.182, 0.330]]);
  fuselage(parts, glass, [[0.70, 0.018, 0.352, 0.372], [0.58, 0.066, 0.360, 0.452],
    [0.44, 0.084, 0.380, 0.492], [0.30, 0.074, 0.400, 0.470], [0.20, 0.034, 0.410, 0.436]]);
  parts.sphere(glassHighlight, [0.013, 0.010, 0.098], [-0.032, 0.468, 0.48]);
  parts.tube(steel, 0.011, [0, 0.254, 1.02], [0, 0.254, 1.15]);
  sweptFin(parts, hull, 0, 0.30, 0, [[0, -0.50], [0.60, -0.84], [0.58, -0.98], [0, -1.00]]);
  for (const side of [-1, 1]) {
    const intakeX = side * 0.158;
    fuselage(parts, hull, [[0.42, 0.048, 0.208, 0.330], [0.28, 0.058, 0.186, 0.352],
      [0.06, 0.052, 0.176, 0.342], [-0.16, 0.038, 0.196, 0.322]], false, intakeX, true);
    parts.sphere(rubber, [0.036, 0.058, 0.013], [intakeX, 0.268, 0.418]);
    wingPanel(parts, hull, 0.243, [[side * 0.13, 0.14], [side * 0.84, -0.30],
      [side * 0.80, -0.46], [side * 0.14, -0.50]]);
    wingPanel(parts, trim, 0.258, [[side * 0.10, -0.70], [side * 0.45, -0.90],
      [side * 0.41, -1.00], [side * 0.10, -0.98]]);
    parts.box(accent, [0.10, 0.012, 0.06], [side * 0.58, 0.270, -0.36]);
    parts.box(trim, [0.034, 0.062, 0.15], [side * 0.38, 0.196, -0.18]);
    parts.tube(hull, 0.052, [side * 0.38, 0.140, -0.40], [side * 0.38, 0.140, 0.06], 0.030);
    parts.box(trim, [0.030, 0.055, 0.12], [side * 0.60, 0.205, -0.30]);
    parts.tube(trim, 0.046, [side * 0.60, 0.158, -0.44], [side * 0.60, 0.158, -0.16]);
    parts.tube(steel, 0.038, [side * 0.60, 0.158, -0.16], [side * 0.60, 0.158, -0.146]);
  }
  for (const x of [-0.072, 0.072]) jetNozzle(parts, x, -1.00, 0.072);
  return parts.build([0.60, 0.158, -0.146]);
}

function reaper(accent: number): THREE.Group {
  const p = new Parts();
  const hull = 0xb0b4b2;
  fuselage(p, hull, [[1.02, 0.02, 0.23, 0.28], [0.78, 0.14, 0.15, 0.38],
    [0.34, 0.17, 0.16, 0.44], [-0.58, 0.11, 0.19, 0.33], [-0.95, 0.06, 0.21, 0.29]]);
  p.sphere(glass, [0.09, 0.095, 0.10], [0, 0.11, 0.68]);
  for (const side of [-1, 1]) {
    wingPanel(p, hull, 0.31, [[side * 0.11, 0.20], [side * 1.67, 0.10], [side * 1.65, -0.08], [side * 0.13, -0.15]]);
    sweptFin(p, hull, side * 0.075, 0.26, side * 0.75, [[0, -0.62], [0.42, -0.85], [0.39, -1.04], [0, -0.95]]);
    p.box(accent, [0.09, 0.015, 0.06], [side * 1.22, 0.35, 0.02]);
  }
  for (let i = 0; i < 3; i++) {
    const angle = i * 2 * Math.PI / 3;
    p.tube(steel, 0.027, [0, 0.25, -0.97], [Math.sin(angle) * 0.29, 0.25 + Math.cos(angle) * 0.29, -0.97], 0.01);
  }
  return p.build([0.38, 0.25, 0.09]);
}

function globalHawk(accent: number): THREE.Group {
  const parts = new Parts();
  const hull = 0xc2c9ca;
  const trim = 0xa0aeb4;
  fuselage(parts, hull, [[0.87, 0.027, 0.203, 0.245], [0.74, 0.131, 0.128, 0.405],
    [0.52, 0.178, 0.119, 0.488], [0.27, 0.181, 0.101, 0.463], [-0.02, 0.175, 0.085, 0.405],
    [-0.27, 0.146, 0.100, 0.354], [-0.62, 0.097, 0.158, 0.320], [-0.85, 0.043, 0.209, 0.285]]);
  fuselage(parts, trim, [[-0.10, 0.070, 0.420, 0.555], [-0.25, 0.090, 0.380, 0.554],
    [-0.52, 0.084, 0.323, 0.493], [-0.70, 0.068, 0.317, 0.449]], false, 0, true);
  parts.tube(rubber, 0.057, [0, 0.485, -0.126], [0, 0.485, -0.115]);
  parts.tube(steel, 0.059, [0, 0.387, -0.747], [0, 0.387, -0.660], 0.067);
  parts.tube(rubber, 0.045, [0, 0.387, -0.752], [0, 0.387, -0.741]);
  parts.sphere(trim, [0.098, 0.054, 0.129], [0, 0.128, 0.34]);
  parts.sphere(steel, [0.027, 0.020, 0.044], [0, 0.078, 0.377]);

  for (const side of [-1, 1]) {
    wingPanel(parts, hull, 0.28, [[side * 0.11, 0.208], [side * 2.28, 0.102],
      [side * 2.26, 0.056], [side * 0.76, -0.125], [side * 0.12, -0.237]]);
    sweptFin(parts, trim, side * 0.067, 0.277, 0.56, [[0, -0.46], [0.46, -0.72],
      [0.46, -0.84], [0, -0.863]]);
    parts.box(accent, [0.121, 0.011, 0.051], [side * 1.03, 0.316, 0.013]);
  }

  return parts.build();
}

function reconnaissanceAircraft(accent: number, highAltitude: boolean): THREE.Group {
  const parts = new Parts();
  const hull = highAltitude ? 0x48515a : 0xb5b9b0;
  const trim = highAltitude ? 0x303943 : 0x7e8b87;
  const length = highAltitude ? 0.94 : 1.02;
  fuselage(parts, hull, [[1.32, 0.018, 0.268, 0.282], [0.80, 0.131, 0.164, 0.388],
    [0.40, highAltitude ? 0.177 : 0.156, 0.112, 0.433], [-0.19, 0.171, 0.109, 0.444],
    [-0.65, 0.138, 0.14, 0.40], [-length, 0.104, 0.204, 0.355]]);
  parts.sphere(glass, [0.088, 0.078, highAltitude ? 0.187 : 0.24], [0, 0.412, 0.49]);
  parts.sphere(trim, [0.115, 0.073, 0.19], [0, 0.12, 0.40]);

  for (const side of [-1, 1]) {
    wingPanel(parts, hull, 0.26, highAltitude
      ? [[side * 0.12, 0.29], [side * 1.54, 0.10], [side * 1.54, -0.07], [side * 0.12, -0.33]]
      : [[side * 0.11, 0.38], [side * 0.91, -0.61], [side * 0.82, -0.76], [side * 0.13, -0.64]]);
    wingPanel(parts, trim, 0.31, [[side * 0.08, -0.72], [side * 0.47, -0.94], [side * 0.39, -1.10], [side * 0.08, -1.02]]);
    parts.box(accent, [0.13, 0.014, 0.095], [side * (highAltitude ? 1.06 : 0.59), 0.297, highAltitude ? 0.018 : -0.46]);
    if (highAltitude) {
      parts.sphere(hull, [0.080, 0.068, 0.237], [side * 0.156, 0.294, 0.03]);
      parts.tube(rubber, 0.050, [side * 0.178, 0.30, 0.216], [side * 0.178, 0.30, 0.224]);
      parts.sphere(trim, [0.041, 0.051, 0.16], [side * 0.80, 0.251, -0.065]);
    } else {
      airframeIntake(parts, trim, side * 0.147, 0.44, 0.114, 0.124);
      jetNozzle(parts, side * 0.092, -1.055, 0.080);
    }
  }

  if (highAltitude) parts.tube(trim, 0.084, [0, 0.28, -1.08], [0, 0.28, -0.89]);
  const fin = new THREE.Shape([
    new THREE.Vector2(0.37, -0.58), new THREE.Vector2(0.78, -0.84),
    new THREE.Vector2(0.74, -0.95), new THREE.Vector2(0.37, -1.03),
  ]);
  parts.add(trim, fighterPanel(fin, 0.046).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), [-0.023, 0, 0]);
  return parts.build();
}

const helicopterProfiles = {
  z9w: {
    hull: 0x65806d, trim: 0x97a985, width: 0.62, length: 1.29, roof: 0.73, tail: -1.39,
    canopy: 'cabin', gear: 'wheels', rotor: 1.03, blades: 4, shrouded: true, mastCap: false,
  },
  z10: {
    hull: 0x566f5d, trim: 0x819478, width: 0.50, length: 1.48, roof: 0.78, tail: -1.58,
    canopy: 'tandem', gear: 'wheels', rotor: 1.18, blades: 5, shrouded: false, mastCap: false,
  },
  z19: {
    hull: 0x727e63, trim: 0xa2ad83, width: 0.44, length: 1.34, roof: 0.76, tail: -1.44,
    canopy: 'tandem', gear: 'wheels', rotor: 1.06, blades: 4, shrouded: true, mastCap: true,
  },
  apache: {
    hull: 0x515c44, trim: 0x81886a, width: 0.66, length: 1.56, roof: 0.81, tail: -1.58,
    canopy: 'tandem', gear: 'wheels', rotor: 1.20, blades: 4, shrouded: false, mastCap: true,
  },
  viper: {
    hull: 0x677986, trim: 0xa0abb1, width: 0.44, length: 1.49, roof: 0.77, tail: -1.54,
    canopy: 'tandem', gear: 'skids', rotor: 1.12, blades: 4, shrouded: false, mastCap: false,
  },
  littleBird: {
    hull: 0x596759, trim: 0x879283, width: 0.47, length: 1.04, roof: 0.70, tail: -1.23,
    canopy: 'bubble', gear: 'skids', rotor: 0.92, blades: 6, shrouded: false, mastCap: false,
  },
} as const;

function buildMainRotor(radius: number, blades: number, mastCap: boolean, trim: number): THREE.Group {
  const p = new Parts();
  p.tube(steel, 0.088, [0, -0.03, 0], [0, 0.04, 0], 0.062);
  p.tube(trim, 0.065, [0, 0.035, 0], [0, 0.054, 0], 0.049);
  for (let blade = 0; blade < blades; blade++) {
    const yaw = blade / blades * Math.PI * 2;
    const planform = new THREE.Shape([
      new THREE.Vector2(-0.027, -0.06), new THREE.Vector2(0.028, -0.06),
      new THREE.Vector2(0.049, -0.19), new THREE.Vector2(0.033, -radius + 0.10),
      new THREE.Vector2(0.012, -radius), new THREE.Vector2(-0.038, -radius),
      new THREE.Vector2(-0.049, -radius + 0.17), new THREE.Vector2(-0.045, -0.19),
    ]);
    const bladeGeometry = fighterPanel(planform, 0.016).rotateX(-Math.PI / 2).translate(0, -0.008, 0);
    p.add(rubber, bladeGeometry.rotateY(yaw), [0, 0, 0]);
    p.add(steel, new THREE.BoxGeometry(0.049, 0.027, 0.112)
      .translate(0, 0.009, 0.119).rotateY(yaw), [0, 0, 0]);
    for (const offset of [-0.014, 0.014]) {
      p.add(trim, new THREE.BoxGeometry(0.012, 0.008, 0.016)
        .translate(offset, 0.023, 0.150).rotateY(yaw), [0, 0, 0]);
    }
    p.add(trim, new THREE.BoxGeometry(0.054, 0.008, 0.046)
      .translate(-0.014, 0.008, radius - 0.052).rotateY(yaw), [0, 0, 0]);
  }
  if (mastCap) p.sphere(trim, [0.126, 0.055, 0.126], [0, 0.064, 0]);
  const rotor = p.build();
  rotor.name = MAIN_ROTOR_NAME;
  rotor.rotation.y = Math.PI / 7;
  return rotor;
}

function buildTailRotor(radius: number, shrouded: boolean): THREE.Group {
  const p = new Parts();
  p.sphere(steel, [0.038, 0.050, 0.050], [0, 0, 0]);
  const blades = shrouded ? 7 : 4;
  for (let blade = 0; blade < blades; blade++) {
    const angle = blade / blades * Math.PI * 2;
    const geometry = new THREE.BoxGeometry(0.025, radius - 0.028, 0.045);
    p.add(steel, geometry.translate(0, (radius + 0.028) / 2, 0).rotateX(angle), [0, 0, 0]);
  }
  const rotor = p.build();
  rotor.name = TAIL_ROTOR_NAME;
  rotor.rotation.x = Math.PI / 8;
  return rotor;
}

function helicopter(design: keyof typeof helicopterProfiles, accent: number): THREE.Group {
  const profile = helicopterProfiles[design];
  const { hull, trim, width, length, roof, tail } = profile;
  const p = new Parts();
  p.paint(hull);
  const front = length * 0.56;
  const rear = -length * 0.45;
  const center = (front + rear) / 2;

  if (profile.canopy === 'tandem') {
    p.armor(steel, [width * 0.68, rear, front - 0.11], [width, rear - 0.04, front], 0.24, 0.40);
    p.armor(hull, [width, rear - 0.04, front], [width * 0.77, rear + 0.12, front - 0.22], 0.39, roof - 0.16);
    p.armor(glass, [width * 0.84, 0.11, front - 0.03], [width * 0.57, 0.16, front - 0.18], roof - 0.23, roof - 0.08);
    p.armor(glass, [width * 0.82, -0.22, 0.33], [width * 0.55, -0.16, 0.17], roof - 0.21, roof + 0.05);
    p.box(trim, [width * 0.58, 0.04, 0.19], [0, roof + 0.05, 0.035]);
    p.box(trim, [width * 0.62, 0.035, 0.036], [0, roof - 0.075, front - 0.22]);
    p.box(hull, [width * 0.74, 0.22, 0.34], [0, roof - 0.077, -0.228]);
    for (const side of [-1, 1]) {
      p.tube(steel, 0.012, [side * width * 0.42, roof - 0.23, front - 0.03],
        [side * width * 0.285, roof - 0.08, front - 0.18]);
      p.tube(steel, 0.011, [side * width * 0.41, roof - 0.21, 0.33],
        [side * width * 0.275, roof + 0.05, 0.17]);
      p.tube(trim, 0.009, [side * width * 0.275, roof + 0.05, 0.17],
        [side * width * 0.275, roof + 0.05, -0.16]);
      p.tube(glassHighlight, 0.006, [side * width * 0.291, roof - 0.09, front - 0.185],
        [side * width * 0.291, roof - 0.09, front - 0.245]);
      p.sphere(hull, [width * 0.22, 0.135, 0.24], [side * width * 0.39, roof - 0.15, -0.29]);
      p.box(steel, [width * 0.28, 0.073, 0.064], [side * width * 0.43, roof - 0.132, -0.515]);
    }
  } else {
    const bubble = profile.canopy === 'bubble';
    p.sphere(hull, [width * 0.56, 0.27, length * 0.53], [0, roof - 0.25, center]);
    p.sphere(glass, [width * 0.51, bubble ? 0.24 : 0.172, length * (bubble ? 0.30 : 0.20)], [0, roof - 0.16, front * 0.64]);
    p.sphere(hull, [width * 0.38, 0.117, length * 0.23], [0, roof - 0.025, -0.18]);
    for (const side of [-1, 1]) {
      if (bubble) {
        p.sphere(steel, [0.022, 0.112, 0.142], [side * width * 0.52, roof - 0.23, -0.14]);
        p.tube(trim, 0.011, [side * width * 0.34, roof + 0.01, front * 0.61],
          [side * width * 0.49, roof - 0.13, front * 0.92]);
      } else {
        p.box(steel, [0.024, 0.171, 0.32], [side * width * 0.548, roof - 0.206, 0.008]);
        p.box(glass, [0.024, 0.136, 0.132], [side * width * 0.571, roof - 0.206, 0.074]);
        p.box(glass, [0.024, 0.136, 0.132], [side * width * 0.571, roof - 0.206, -0.075]);
        p.box(trim, [0.019, 0.016, 0.051], [side * width * 0.549, roof - 0.302, -0.104]);
        for (const z of [-0.127, -0.052, 0.053, 0.127]) {
          p.box(trim, [0.010, 0.012, 0.013], [side * (width * 0.548 + 0.012), roof - 0.282, z]);
        }
      }
      p.box(trim, [0.041, 0.037, bubble ? 0.38 : 0.53], [side * width * 0.531, roof - 0.326, 0.14]);
    }
    p.box(steel, [0.027, 0.30, 0.032], [0, roof - 0.228, front * 0.97], -0.30);
  }

  // Side markings and short winglets keep each aircraft readable at battlefield scale.
  const tandem = profile.canopy === 'tandem';
  const span = tandem ? 0.36 : 0.24;
  const wingRoot = width * (tandem ? 0.5 : 0.555);
  const podX = wingRoot + span * 0.63;
  const podY = 0.325;
  const podFront = 0.124;
  for (const side of [-1, 1]) {
    const outside = side * wingRoot;
    p.box(accent, [0.021, 0.074, 0.151], [outside, 0.477, -0.07]);
    p.box(hull, [span, 0.038, tandem ? 0.31 : 0.23], [outside + side * span / 2, 0.398, -0.10]);
    p.box(trim, [0.064, 0.042, 0.15], [outside + side * (span - 0.044), 0.41, -0.095]);
    p.sphere(lamps, [0.026, 0.023, 0.023], [outside + side * span, 0.411, -0.022]);
    p.tube(hull, 0.067, [side * podX, podY, -0.245], [side * podX, podY, podFront]);
    p.tube(trim, 0.071, [side * podX, podY, podFront - 0.026], [side * podX, podY, podFront]);
    p.tube(steel, 0.050, [side * podX, podY, podFront], [side * podX, podY, podFront + 0.008]);

    // Exterior trim gives every profile a recognizable side view.
    switch (design) {
      case 'z9w':
        p.tube(trim, 0.014, [outside * 0.83, 0.461, -0.44], [outside, 0.461, -0.205]);
        p.box(hull, [0.029, 0.115, 0.057], [outside * 0.99, 0.511, -0.192]);
        break;
      case 'z10':
        p.box(trim, [0.035, 0.079, 0.222], [outside * 0.88, 0.448, 0.44], -0.16);
        p.box(steel, [0.025, 0.064, 0.179], [outside * 0.91, 0.635, -0.303], -0.19);
        p.box(trim, [0.032, 0.020, 0.159], [outside * 0.96, 0.67, -0.31], -0.19);
        break;
      case 'z19':
        p.box(trim, [0.028, 0.042, 0.177], [outside * 0.99, 0.43, 0.279]);
        p.sphere(trim, [0.048, 0.077, 0.102], [outside * 0.98, 0.477, front - 0.125]);
        break;
      case 'apache':
        p.sphere(hull, [0.105, 0.118, 0.278], [outside * 0.94, 0.651, -0.255]);
        p.sphere(trim, [0.088, 0.053, 0.214], [outside * 0.97, 0.704, -0.283]);
        p.box(steel, [0.124, 0.086, 0.035], [outside * 0.94, 0.663, -0.518]);
        p.sphere(steel, [0.072, 0.061, 0.109], [outside * 0.89, 0.487, front - 0.026]);
        break;
      case 'viper':
        p.box(trim, [0.039, 0.103, 0.151], [outside * 0.79, 0.696, -0.335]);
        p.box(steel, [0.020, 0.060, 0.127], [outside * 0.88, 0.709, -0.333]);
        p.box(trim, [0.094, 0.033, 0.16], [outside + side * span * 0.75, 0.42, -0.09]);
        break;
      case 'littleBird':
        p.tube(trim, 0.019, [outside * 1.12, 0.325, -0.35], [outside * 1.12, 0.325, 0.26]);
        break;
    }

    if (profile.gear === 'skids') {
      const skidX = side * (width * 0.55 + 0.046);
      p.tube(steel, 0.026, [skidX, 0.043, rear * 0.97], [skidX, 0.043, front * 0.76]);
      p.tube(steel, 0.026, [skidX, 0.043, front * 0.76], [skidX, 0.126, front * 0.87], 0.02);
      for (const z of [-0.28, 0.28]) p.tube(steel, 0.025, [outside * 0.62, 0.31, z], [skidX, 0.043, z]);
    } else {
      const wheelY = 0.105;
      const wheelZ = design === 'z9w' ? -0.16 : 0.18;
      p.tube(steel, 0.022, [outside * 0.67, 0.33, wheelZ], [outside, wheelY, wheelZ]);
      p.tube(rubber, 0.106, [outside * 0.92, wheelY, wheelZ], [outside + side * 0.078, wheelY, wheelZ]);
      p.tube(trim, 0.052, [outside + side * 0.073, wheelY, wheelZ], [outside + side * 0.087, wheelY, wheelZ]);
    }
  }
  if (profile.gear === 'wheels') {
    const z = design === 'z9w' ? front * 0.66 : tail + 0.31;
    const anchorY = design === 'z9w' ? 0.30 : 0.55;
    p.tube(steel, 0.022, [0, anchorY, z], [0, 0.068, z]);
    p.tube(rubber, 0.067, [-0.038, 0.068, z], [0.038, 0.068, z]);
  }

  const tailY = profile.shrouded ? 0.715 : 0.80;
  p.tube(hull, 0.125, [0, 0.528, rear + 0.10], [0, tailY - 0.115, tail + 0.10], 0.047);
  p.box(trim, [0.43, 0.038, 0.135], [0, tailY - 0.104, tail + 0.18]);
  if (profile.shrouded) {
    p.add(hull, new THREE.TorusGeometry(0.151, 0.045, 8, 24 * MODEL_DETAIL).rotateY(Math.PI / 2), [0, tailY, tail]);
    for (const side of [-1, 1]) {
      p.add(trim, new THREE.TorusGeometry(0.149, 0.010, 6, 24 * MODEL_DETAIL).rotateY(Math.PI / 2), [side * 0.043, tailY, tail]);
    }
    p.armor(hull, [0.075, tail - 0.13, tail + 0.13], [0.055, tail - 0.153, tail - 0.02], tailY + 0.115, tailY + 0.26);
  } else {
    p.armor(hull, [0.098, tail - 0.12, tail + 0.22], [0.053, tail - 0.183, tail - 0.026], tailY - 0.203, tailY + 0.212);
  }
  p.box(accent, [0.084, 0.035, 0.095], [0, tailY + 0.20, tail - 0.078]);
  p.sphere(lamps, [0.020, 0.023, 0.025], [0, tailY + 0.184, tail - 0.149]);

  const rotorY = roof + 0.167;
  p.tube(steel, 0.05, [0, roof - 0.04, -0.106], [0, rotorY, -0.106]);
  p.tube(trim, 0.069, [0, rotorY - 0.091, -0.106], [0, rotorY - 0.064, -0.106], 0.057);
  p.tube(rubber, 0.057, [0, rotorY - 0.058, -0.106], [0, rotorY - 0.049, -0.106]);
  const muzzleZ = front + 0.042;
  if (design === 'apache') {
    p.sphere(hull, [0.153, 0.071, 0.166], [0, 0.371, front - 0.07]);
    p.sphere(steel, [0.116, 0.076, 0.094], [0, 0.484, front - 0.005]);
    p.box(glass, [0.113, 0.065, 0.015], [0.017, 0.481, front + 0.082]);
  } else if (design === 'z10' || design === 'viper' || design === 'z19') {
    const sensorY = design === 'viper' ? 0.425 : 0.393;
    p.sphere(steel, [0.089, 0.083, 0.086], [0, sensorY, front - 0.037]);
    p.box(glass, [0.076, 0.042, 0.014], [0.01, sensorY, front + 0.042]);
  }
  p.tube(steel, 0.031, [0, 0.338, front * 0.77], [0, 0.338, muzzleZ], 0.021);
  const model = p.build([podX, podY, podFront + 0.016]);
  const mainRotor = buildMainRotor(profile.rotor, profile.blades, profile.mastCap, trim);
  mainRotor.position.set(0, rotorY, -0.106);
  const tailRotor = buildTailRotor(profile.shrouded ? 0.122 : 0.162, profile.shrouded);
  tailRotor.position.set(profile.shrouded ? 0.025 : 0.066, tailY, tail);
  model.add(mainRotor, tailRotor);
  return model;
}

function mountAirDefenseTurret(body: Parts, turret: Parts, at: Point, muzzle: Point): THREE.Group {
  const model = body.build();
  const upper = new THREE.Group();
  upper.name = AIR_DEFENSE_TURRET_NAME;
  upper.position.set(...at);
  const aim = turret.build(muzzle);
  aim.name = DEPLOYMENT_WEAPON_NAME;
  upper.add(aim);
  model.add(upper);
  return model;
}

function launcherPod(parts: Parts, x: number, y: number, z: number, color: number, trim: number): void {
  parts.box(color, [0.19, 0.19, 0.49], [x, y, z], -0.19);
  parts.box(trim, [0.175, 0.024, 0.43], [x, y + 0.101, z], -0.19);
  parts.box(steel, [0.142, 0.128, 0.027], [x, y + 0.045, z + 0.233], -0.19);
  parts.box(0x697267, [0.095, 0.079, 0.015], [x, y + 0.045, z + 0.249], -0.19);
}

function combinedAirDefense(accent: number, stout: boolean): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = stout ? 0x76805f : 0x647d63;
  const trim = stout ? 0xa7a179 : 0x9aa383;
  const panel = stout ? 0x525e4d : 0x4b665b;
  body.paint(hull, panel);
  turret.paint(hull, panel);
  const roof = stout ? 0.65 : 0.59;
  body.armor(panel, [0.68, -0.74, 0.65], [0.92, -0.80, 0.81], 0.19, 0.36);
  body.armor(hull, [0.92, -0.80, 0.83], [0.78, -0.75, stout ? 0.42 : 0.55], 0.35, roof);
  body.box(trim, [0.68, 0.047, 0.83], [0, roof - 0.004, -0.20]);
  body.box(panel, [0.49, 0.23, 0.035], [0, 0.47, -0.785], 0.15);
  body.box(steel, [0.64, 0.043, 0.068], [0, 0.32, 0.81]);
  deckDetails(body, -0.44, 0.75, roof, trim);
  hatch(body, -0.23, roof, 0.30, trim, 0.079);
  for (const side of [-1, 1]) {
    for (const z of [-0.60, -0.245, 0.22, 0.58]) truckWheel(body, side * 0.43, z, side, 0.158, trim);
    body.box(panel, [0.11, 0.06, 1.48], [side * 0.444, 0.344, 0.001]);
    body.box(steel, [0.057, 0.172, 0.33], [side * 0.397, 0.485, -0.489]);
    body.box(accent, [0.015, 0.060, 0.166], [side * 0.421, 0.465, 0.21]);
    if (stout) {
      for (const z of [-0.66, 0.27]) {
        body.box(steel, [0.121, 0.096, 0.110], [side * 0.355, roof + 0.032, z]);
        body.box(glass, [0.022, 0.062, 0.082], [side * 0.419, roof + 0.033, z]);
      }
    }
  }

  turret.tube(panel, 0.265, [0, 0, 0], [0, 0.07, 0]);
  turret.armor(hull, [0.54, -0.29, 0.29], [stout ? 0.40 : 0.47, -0.25, 0.16], 0.052, 0.274);
  turret.box(trim, [0.36, 0.038, 0.33], [0, 0.278, -0.061]);
  launcherPod(turret, -0.34, 0.19, -0.042, hull, trim);
  if (stout) {
    turret.box(panel, [0.20, 0.174, 0.37], [0.31, 0.171, -0.092]);
    turret.box(steel, [0.16, 0.14, 0.039], [0.31, 0.17, 0.102]);
    turret.sphere(glass, [0.059, 0.056, 0.046], [0.313, 0.288, 0.093]);
  } else {
    launcherPod(turret, 0.34, 0.19, -0.042, hull, trim);
    turret.box(panel, [0.26, 0.065, 0.12], [0, 0.318, -0.244]);
    turret.box(hull, [0.39, 0.225, 0.057], [0, 0.426, -0.287], -0.12);
    turret.box(glass, [0.308, 0.158, 0.023], [0, 0.425, -0.254], -0.12);
  }
  turret.box(panel, [0.20, 0.13, 0.15], [0, 0.16, 0.232], -0.28);
  const muzzle: Point = [0, 0.33, stout ? 0.69 : 0.84];
  turret.tube(steel, stout ? 0.031 : 0.057, [0, 0.175, 0.268], muzzle, stout ? 0.022 : 0.043);
  turret.box(accent, [0.129, 0.022, 0.074], [0, 0.300, -0.048]);
  return mountAirDefenseTurret(body, turret, [0, roof, -0.11], muzzle);
}

function trackedAirDefense(accent: number, design: 'hq17' | 'pgz09' | 'm163'): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const vulcan = design === 'm163';
  const missile = design === 'hq17';
  const hull = vulcan ? 0x8a835f : missile ? 0x718a6e : 0x5c755c;
  const trim = vulcan ? 0xb9aa7f : missile ? 0x9eac83 : 0x91a077;
  const panel = vulcan ? 0x655e4c : missile ? 0x526f61 : 0x475d51;
  body.paint(hull, panel);
  turret.paint(hull, panel);
  const roof = vulcan ? 0.56 : missile ? 0.62 : 0.49;
  undercarriage(body, vulcan ? 5 : 6, vulcan ? 1.08 : 1.22, hull, trim, accent);
  body.armor(panel, [0.72, -0.72, 0.66], [0.87, -0.76, 0.80], 0.135, 0.33);
  body.armor(hull, [0.85, -0.76, 0.79], [vulcan ? 0.84 : 0.80, -0.73, vulcan ? 0.55 : 0.57], 0.30, roof);
  body.box(trim, [0.75, 0.036, 1.24], [0, roof, -0.084]);
  body.box(panel, [0.51, 0.20, 0.035], [0, 0.427, -0.744]);
  body.box(trim, [0.43, 0.023, 0.038], [0, 0.520, -0.756]);
  deckDetails(body, -0.49, 0.72, roof, trim);
  hatch(body, -0.25, roof, 0.38, trim, 0.093);
  antenna(body, 0.326, roof - 0.024, -0.62);
  for (const side of [-1, 1]) {
    body.box(trim, [0.081, 0.040, 1.28], [side * 0.446, 0.385, 0.02]);
    body.box(steel, [0.046, 0.098, 0.175], [side * 0.397, 0.459, -0.49]);
    body.box(steel, [0.078, 0.056, 0.035], [side * 0.335, 0.384, 0.753]);
    body.box(lamps, [0.060, 0.038, 0.024], [side * 0.335, 0.389, 0.765]);
    body.box(0x94483d, [0.068, 0.038, 0.022], [side * 0.315, 0.357, -0.771]);
    for (const z of [-0.20, 0.19]) {
      body.box(panel, [0.013, 0.083, 0.187], [side * (vulcan ? 0.420 : 0.410), 0.422, z]);
    }
  }

  turret.tube(panel, vulcan ? 0.23 : 0.31, [0, 0, 0], [0, 0.072, 0]);
  if (missile) {
    // A boxy closed module and a broad raised sensor define this miniature.
    turret.armor(hull, [0.68, -0.43, 0.36], [0.61, -0.39, 0.30], 0.058, 0.36);
    turret.box(panel, [0.42, 0.039, 0.39], [0, 0.366, 0.079]);
    for (const x of [-0.105, 0.105]) {
      turret.box(trim, [0.18, 0.032, 0.36], [x, 0.390, 0.079]);
      turret.box(steel, [0.144, 0.009, 0.025], [x, 0.407, 0.101]);
      for (const z of [-0.072, 0.227]) {
        turret.box(panel, [0.157, 0.022, 0.030], [x, 0.401, z]);
      }
    }
    for (const side of [-1, 1]) {
      turret.box(panel, [0.023, 0.140, 0.25], [side * 0.314, 0.191, -0.122]);
      for (const z of [-0.202, -0.162, -0.122, -0.082, -0.042]) {
        turret.box(trim, [0.014, 0.094, 0.018], [side * 0.331, 0.190, z]);
      }
    }
    turret.box(steel, [0.188, 0.138, 0.125], [0, 0.422, -0.292]);
    turret.box(trim, [0.53, 0.219, 0.055], [0, 0.535, -0.326], -0.11);
    turret.box(panel, [0.467, 0.168, 0.029], [0, 0.534, -0.297], -0.11);
    turret.box(glass, [0.32, 0.105, 0.013], [0, 0.529, -0.279], -0.11);
    turret.box(accent, [0.18, 0.060, 0.013], [0, 0.222, 0.333]);
    return mountAirDefenseTurret(body, turret, [0, roof, -0.18], [0, 0.418, 0.13]);
  }

  if (vulcan) {
    turret.sphere(hull, [0.248, 0.191, 0.242], [0, 0.121, -0.023]);
    turret.box(trim, [0.278, 0.073, 0.151], [0, 0.276, -0.069]);
    turret.tube(steel, 0.105, [0, 0.272, -0.079], [0, 0.304, -0.079]);
    turret.tube(panel, 0.087, [0, 0.304, -0.079], [0, 0.321, -0.079]);
    turret.box(glass, [0.099, 0.042, 0.018], [0.113, 0.253, 0.106], -0.25);
    turret.box(steel, [0.056, 0.108, 0.126], [0.207, 0.185, -0.064]);
    turret.box(accent, [0.138, 0.038, 0.018], [0, 0.211, -0.24]);
    turret.tube(steel, 0.082, [0, 0.18, 0.15], [0, 0.275, 0.421], 0.052);
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const x = Math.cos(angle) * 0.034;
      const y = Math.sin(angle) * 0.034;
      turret.tube(steel, 0.014, [x, 0.274 + y, 0.417], [x, 0.351 + y, 0.654]);
    }
    turret.tube(rubber, 0.061, [0, 0.337, 0.607], [0, 0.354, 0.658]);
    turret.box(panel, [0.08, 0.131, 0.127], [-0.205, 0.202, 0.026]);
    return mountAirDefenseTurret(body, turret, [0, roof, -0.16], [0, 0.354, 0.668]);
  }

  // The paired raised barrels distinguish the double-barrel card in the top-down view.
  turret.armor(hull, [0.68, -0.36, 0.28], [0.51, -0.30, 0.20], 0.057, 0.295);
  turret.box(trim, [0.49, 0.044, 0.38], [0, 0.297, -0.060]);
  turret.box(panel, [0.18, 0.13, 0.11], [0, 0.368, -0.241]);
  turret.box(steel, [0.36, 0.205, 0.043], [0, 0.457, -0.268], -0.18);
  turret.box(glass, [0.285, 0.154, 0.029], [0, 0.457, -0.241], -0.18);
  turret.box(trim, [0.36, 0.024, 0.050], [0, 0.568, -0.286], -0.18);
  turret.box(panel, [0.276, 0.096, 0.102], [0, 0.203, -0.321]);
  turret.box(trim, [0.232, 0.034, 0.103], [0, 0.255, -0.321]);
  for (const side of [-1, 1]) {
    const x = side * 0.21;
    turret.box(panel, [0.113, 0.111, 0.16], [x, 0.171, 0.243], -0.31);
    turret.tube(steel, 0.045, [x, 0.19, 0.26], [x, 0.429, 0.94], 0.029);
    turret.tube(trim, 0.04, [x, 0.406, 0.879], [x, 0.434, 0.954]);
    turret.box(accent, [0.089, 0.021, 0.062], [x, 0.319, -0.084]);
  }
  return mountAirDefenseTurret(body, turret, [0, roof, -0.12], [0, 0.434, 0.955]);
}

function avenger(accent: number): THREE.Group {
  const body = new Parts();
  const turret = new Parts();
  const hull = 0xa29772;
  const trim = 0xc2b18c;
  const panel = 0x6d6250;
  body.paint(hull, panel);
  turret.paint(hull, panel);
  body.box(steel, [0.58, 0.109, 1.57], [0, 0.226, 0]);
  body.armor(hull, [0.65, -0.76, 0.75], [0.68, -0.73, 0.74], 0.26, 0.39);
  body.armor(hull, [0.66, -0.21, 0.46], [0.56, -0.17, 0.34], 0.37, 0.67);
  body.box(trim, [0.57, 0.041, 0.53], [0, 0.681, 0.07]);
  body.box(steel, [0.54, 0.181, 0.044], [0, 0.555, 0.398], -0.36);
  body.box(hull, [0.59, 0.099, 0.34], [0, 0.398, 0.55], 0.10);
  body.box(panel, [0.38, 0.105, 0.026], [0, 0.335, 0.75]);
  for (const x of [-0.139, -0.093, -0.047, 0, 0.047, 0.093, 0.139]) {
    body.box(steel, [0.017, 0.076, 0.017], [x, 0.343, 0.769]);
  }
  body.box(trim, [0.57, 0.075, 0.034], [0, 0.417, -0.745], 0.08);
  body.box(steel, [0.65, 0.055, 0.057], [0, 0.239, 0.775]);
  body.box(steel, [0.57, 0.079, 0.54], [0, 0.423, -0.462]);
  body.box(panel, [0.34, 0.081, 0.31], [0, 0.485, -0.445]);
  for (const side of [-1, 1]) {
    for (const z of [-0.55, 0.56]) {
      truckWheel(body, side * 0.318, z, side, 0.164, trim);
      body.box(panel, [0.165, 0.045, 0.32], [side * 0.324, 0.338, z]);
    }
    body.box(glass, [0.23, 0.148, 0.03], [side * 0.127, 0.558, 0.423], -0.36);
    body.box(glass, [0.025, 0.138, 0.24], [side * 0.307, 0.545, 0.163]);
    body.box(panel, [0.015, 0.035, 0.097], [side * 0.332, 0.459, -0.054]);
    body.box(steel, [0.032, 0.093, 0.056], [side * 0.358, 0.574, 0.333]);
    body.box(lamps, [0.083, 0.061, 0.029], [side * 0.239, 0.365, 0.757]);
    body.box(0x94483d, [0.057, 0.036, 0.025], [side * 0.255, 0.362, -0.763]);
    body.box(accent, [0.014, 0.078, 0.118], [side * 0.341, 0.412, 0.097]);
    launcherPod(turret, side * 0.266, 0.318, 0.015, hull, trim);
  }
  turret.tube(panel, 0.185, [0, 0, 0], [0, 0.119, 0]);
  turret.armor(hull, [0.339, -0.208, 0.246], [0.315, -0.174, 0.178], 0.10, 0.397);
  turret.box(steel, [0.25, 0.204, 0.044], [0, 0.267, 0.220], -0.17);
  turret.box(glass, [0.208, 0.153, 0.023], [0, 0.273, 0.247], -0.17);
  turret.box(panel, [0.017, 0.151, 0.017], [0, 0.272, 0.262], -0.17);
  turret.box(trim, [0.31, 0.031, 0.27], [0, 0.413, -0.008]);
  turret.box(accent, [0.126, 0.017, 0.063], [0, 0.431, -0.057]);
  return mountAirDefenseTurret(body, turret, [0, 0.524, -0.445], [-0.266, 0.363, 0.266]);
}

function stationaryAirDefense(accent: number, design: StationaryAirDefenseDesign): THREE.Group {
  const body = new Parts();
  const launcher = new Parts();
  const long = design === 'hq9' || design === 'typhon';
  const round = design === 'hq9' || design === 'hq16f' || design === 'hq22';
  const towed = !round && design !== 'thaad';
  const hull = round ? 0x71816b : 0x8a836f;
  const trim = round ? 0xa6ae86 : 0xafa487;
  body.paint(hull);
  launcher.paint(hull);
  const length = design === 'thaad' ? 1.28 : design === 'hq22' ? 1.03 : long ? 1.12 : 0.84;
  const tip = length / 2;
  artilleryTruck(body, accent, 0, towed ? 1.23 : 0.87, towed);
  body.box(steel, [0.69, 0.091, towed ? 1.00 : 0.92], [0, 0.414, -0.305]);
  if (towed) {
    body.box(hull, [0.40, 0.075, 0.74], [0, 0.294, -0.22]);
    body.box(trim, [0.51, 0.095, 0.175], [0, 0.416, 0.19]);
  }
  for (const side of [-1, 1]) {
    body.box(trim, [0.095, 0.091, 0.29], [side * 0.322, 0.379, -0.59]);
    if (towed) {
      for (const z of [-0.64, -0.32]) truckWheel(body, side * 0.28, z, side, 0.149, trim);
      body.box(hull, [0.131, 0.061, 0.58], [side * 0.316, 0.331, -0.48]);
    }
  }

  launcher.box(steel, [0.42, 0.11, 0.64], [0, 0.065, -0.07]);
  if (round) {
    const radius = design === 'hq22' ? 0.114 : design === 'hq9' ? 0.124 : 0.091;
    const columns = design !== 'hq16f' ? [-0.16, 0.16] : [-0.206, 0, 0.206];
    for (const y of [0.23, 0.49]) {
      for (const x of columns) {
        launcher.tube(hull, radius, [x, y, -tip], [x, y, tip]);
        for (const z of [tip - 0.072, -tip + 0.105]) {
          launcher.tube(trim, radius + 0.009, [x, y, z - 0.022], [x, y, z + 0.022]);
        }
        launcher.tube(steel, radius * 0.86, [x, y, tip], [x, y, tip + 0.018]);
      }
    }
  } else if (design === 'thaad') {
    for (const x of [-0.24, -0.08, 0.08, 0.24]) {
      for (const y of [0.26, 0.44]) {
        launcher.box(hull, [0.15, 0.16, length], [x, y, 0]);
        launcher.box(trim, [0.15, 0.16, 0.025], [x, y, tip]);
      }
    }
    for (const z of [-0.4, 0.4]) launcher.box(trim, [0.65, 0.041, 0.045], [0, 0.535, z]);
  } else if (long) {
    launcher.box(hull, [0.62, 0.50, length], [0, 0.35, 0]);
    launcher.box(trim, [0.56, 0.43, 0.032], [0, 0.35, tip + 0.012]);
    launcher.box(steel, [0.028, 0.403, 0.022], [0, 0.35, tip + 0.035]);
    for (const z of [-0.51, -0.37, -0.23, -0.09, 0.05, 0.19, 0.33, 0.47]) {
      launcher.box(trim, [0.638, 0.015, 0.025], [0, 0.603, z]);
      for (const side of [-1, 1]) launcher.box(trim, [0.019, 0.465, 0.025], [side * 0.314, 0.352, z]);
    }
  } else {
    for (const x of [-0.156, 0.156]) {
      for (const y of [0.23, 0.49]) {
        launcher.box(hull, [0.267, 0.224, length], [x, y, 0]);
        for (const z of [-tip * 0.73, tip * 0.73]) launcher.box(trim, [0.276, 0.235, 0.037], [x, y, z]);
        launcher.box(trim, [0.219, 0.185, 0.030], [x, y, tip + 0.012]);
        launcher.box(steel, [0.156, 0.128, 0.020], [x, y, tip + 0.03]);
      }
    }
  }
  launcher.box(accent, [0.14, 0.022, 0.105], [round && long ? 0.16 : 0, round && !long ? 0.589 : 0.616, -0.21]);
  return mountAirDefenseTurret(body, launcher, [0, 0.447, -0.31], [0.163, 0.49, tip + 0.044]);
}

const templates = new Map<string, THREE.Group>();

/** Each deployed piece owns its transform and shares its immutable model geometry. */
export function buildUnitModel(design: PieceDesign, team: Team): THREE.Group {
  const key = `${design}:${team}`;
  let template = templates.get(key);
  if (!template) {
    const accent = TEAM_COLORS[team];
    const family = pieceFamily(design);
    const airframe = fighterAirframes[design === 'f15e' ? 'f15' : design];
    if (design === 'f22') template = f22Fighter(accent);
    else if (design === 'gj11') template = flyingWingDrone(accent);
    else if (design === 'y20' || design === 'c17') template = heavyTransport(accent, design === 'c17');
    else if (design === 'mq9a') template = reaper(accent);
    else if (design === 'pcl191') template = longRangeRocketTruck(accent);
    else if (design === 'zbd86') template = type86InfantryVehicle(accent);
    else if (design === 'zbd03') template = airborneIFV(accent);
    else if (design === 'f35') template = f35Fighter(accent);
    else if (design === 'jh7') template = flyingLeopard(accent);
    else if (design === 'f117') template = nighthawk(accent);
    else if (design === 'a10') template = thunderbolt(accent);
    else if (design === 'av8b') template = harrierAttackAircraft(accent);
    else if (design === 'q5') template = q5AttackAircraft(accent);
    else if (design === 'rq4') template = globalHawk(accent);
    else if (airframe) template = rosterFighter(accent, airframe, detectionMultiplier(design) < 1, isGroundAttackFighter(design));
    else if (design === 'type100' || design === 'type100Support') template = type100Vehicle(accent, design === 'type100Support');
    else if (design === 'type63a') template = amphibiousTank(accent);
    else if (design === 'type59' || design === 'type15' || design === 'type96' || design === 'booker' || design === 'ptz89') template = variantTank(accent, design);
    else if (family === 'tank') template = tank(accent, design === 'abrams' || (design === 'tank' && team === 'enemy'));
    else if (design === 'm1117') template = armoredSecurityVehicle(accent);
    else if (design === 'matv') template = mineResistantPatrolVehicle(accent);
    else if (design === 'mengshi3') template = mengshiSixWheeler(accent);
    else if (family === 'lightVehicle') template = humveeModel(accent);
    else if (design === 'hj10') template = trackedMissileCarrier(accent);
    else if (design === 'zsl92' || design === 'zbl08' || design === 'lav3') template = wheeledVehicle(accent, design);
    else if (design === 'stryker' || design === 'm1128' || design === 'm1129') template = stryker(accent, design);
    else if (design === 'acv30') template = amphibiousFireSupport(accent);
    else if (family === 'ifv') template = fightingVehicle(accent, design === 'bradley' || (design === 'ifv' && team === 'enemy'));
    else if (design === 'pcl171') template = lightTruckHowitzer(accent);
    else if (design === 'pcl181') template = heavyTruckHowitzer(accent);
    else if (design === 'phz89' || design === 'm142') template = rocketArtillery(accent, design === 'm142');
    else if (design === 'm777') template = towedArtillery(accent);
    else if (family === 'artillery') template = artillery(accent, design === 'm109' || (design === 'artillery' && team === 'enemy'));
    else if (family === 'fighter') template = fighter(accent, design === 'f16' || design === 'f16Ground', isGroundAttackFighter(design));
    else if (family === 'recon') template = reconnaissanceAircraft(accent, design === 'u2');
    else if (design === 'z9w' || design === 'z10' || design === 'z19' || design === 'apache'
      || design === 'viper' || design === 'littleBird') template = helicopter(design, accent);
    else if (design === 'type625' || design === 'mshorad') template = combinedAirDefense(accent, design === 'mshorad');
    else if (design === 'hq17' || design === 'pgz09' || design === 'm163') template = trackedAirDefense(accent, design);
    else if (design === 'avenger') template = avenger(accent);
    else if (isStationaryAirDefenseDesign(design)) template = stationaryAirDefense(accent, design);
    else template = infantry(accent, design === 'm249' || design === 'm252' || design === 'airborneJavelin' || design === 'infantry' || design === 'javelin' || design === 'mk22' || design === 'stinger', design);
    if (family !== 'fighter' && family !== 'recon') {
      const surface = family === 'infantry' ? 'uniform' : family === 'helicopter' ? 'helicopter' : 'vehicle';
      paintCamouflage(template, team, surface);
    }
    templates.set(key, template);
  }
  return template.clone();
}
