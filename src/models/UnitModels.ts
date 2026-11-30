import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TEAM_COLORS, Team } from '../config';
import { PieceDesign, pieceFamily } from './PieceDesign';

type Point = [number, number, number];
type ArmorSection = [width: number, rear: number, front: number];
export const MUZZLE_NAME = 'muzzle';

/** Combine parts by finish so the extra geometry does not add a draw call per detail. */
class Parts {
  private readonly groups = new Map<number, THREE.BufferGeometry[]>();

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
    this.add(color, new THREE.SphereGeometry(1, 16, 10).scale(...size), at);
  }

  tube(color: number, radius: number, from: Point, to: Point, endRadius = radius): void {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const axis = end.clone().sub(start);
    const geometry = new THREE.CylinderGeometry(endRadius, radius, axis.length(), 12);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    geometry.applyQuaternion(rotation);
    this.add(color, geometry, start.lerp(end, 0.5).toArray());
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

  build(muzzlePosition: Point): THREE.Group {
    const model = new THREE.Group();
    for (const [color, geometries] of this.groups) {
      const geometry = mergeGeometries(geometries);
      for (const part of geometries) part.dispose();
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.74 }));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      model.add(mesh);
    }
    const muzzle = new THREE.Object3D();
    muzzle.name = MUZZLE_NAME;
    muzzle.position.set(...muzzlePosition);
    model.add(muzzle);
    return model;
  }
}

const rubber = 0x242c2b;
const steel = 0x414b49;
const glass = 0x395e65;
const skin = 0xd5a17e;
const lamps = 0xffe2a7;

function infantry(accent: number, eagle: boolean): THREE.Group {
  const p = new Parts();
  const cloth = eagle ? 0x928762 : 0x698466;
  const vest = eagle ? 0x615843 : 0x465747;
  const trim = eagle ? 0xb8a87c : 0x9bad78;

  for (const side of [-1, 1]) {
    const x = side * 0.095;
    const z = side * 0.055;
    p.box(rubber, [0.135, 0.095, 0.24], [x, 0.057, z + 0.04]);
    p.box(steel, [0.146, 0.028, 0.25], [x, 0.022, z + 0.04]);
    p.tube(cloth, 0.068, [x, 0.095, z], [x, 0.40, 0], 0.087);
    p.box(vest, [0.12, 0.105, 0.063], [x, 0.22, z + 0.052]);
    p.box(trim, [0.103, 0.04, 0.035], [x, 0.255, z + 0.075]);
    p.sphere(cloth, [0.095, 0.105, 0.095], [side * 0.208, 0.622, 0]);
    p.box(accent, [0.025, 0.069, 0.091], [side * 0.284, 0.644, 0.008]);
  }

  p.armor(cloth, [0.29, -0.105, 0.105], [0.38, -0.125, 0.125], 0.34, 0.66);
  p.box(vest, [0.31, 0.225, 0.084], [0, 0.525, 0.12]);
  p.box(rubber, [0.315, 0.045, 0.24], [0, 0.365, 0]);
  p.box(steel, [0.066, 0.045, 0.026], [0, 0.369, 0.128]);
  for (const x of [-0.10, 0, 0.10]) {
    p.box(trim, [0.074, 0.113, 0.055], [x, 0.471, 0.167]);
    p.box(vest, [0.078, 0.028, 0.062], [x, 0.514, 0.175]);
  }
  p.box(vest, [0.255, 0.27, 0.17], [0, 0.522, -0.172]);
  p.box(trim, [0.22, 0.075, 0.05], [0, 0.601, -0.258]);
  p.box(accent, [0.097, 0.045, 0.019], [0, 0.59, -0.285]);
  p.sphere(skin, [0.157, 0.167, 0.139], [0, 0.787, 0.012]);
  p.sphere(vest, [0.181, 0.119, 0.17], [0, 0.891, -0.008]);
  p.sphere(cloth, [0.174, 0.097, 0.171], [0, 0.924, -0.01]);
  p.box(vest, [0.29, 0.041, 0.18], [0, 0.849, 0.082]);
  p.box(eagle ? glass : trim, [0.20, 0.064, 0.042], [0, 0.871, 0.153]);
  for (const side of [-1, 1]) {
    p.box(rubber, [0.032, 0.086, 0.092], [side * 0.154, 0.809, -0.021]);
    p.sphere(steel, [0.019, 0.024, 0.012], [side * 0.06, 0.794, 0.142]);
  }
  p.sphere(skin, [0.042, 0.038, 0.039], [0, 0.752, 0.14]);

  p.tube(cloth, 0.063, [0.22, 0.602, 0.02], [0.24, 0.47, 0.134]);
  p.tube(cloth, 0.055, [0.24, 0.47, 0.134], [0.135, 0.535, 0.239]);
  p.tube(cloth, 0.062, [-0.21, 0.60, 0.025], [-0.22, 0.479, 0.15]);
  p.tube(cloth, 0.053, [-0.22, 0.479, 0.15], [0.096, 0.544, 0.32]);
  p.sphere(skin, [0.051, 0.047, 0.056], [0.135, 0.54, 0.234]);
  p.sphere(skin, [0.052, 0.041, 0.06], [0.102, 0.544, 0.323]);

  // The two infantry silhouettes use different grips, fore-ends and sights.
  p.box(steel, [0.073, 0.082, 0.29], [0.151, 0.586, 0.21]);
  p.box(rubber, [0.081, 0.063, eagle ? 0.18 : 0.12], [0.151, 0.584, 0.05]);
  p.box(eagle ? steel : vest, [0.073, 0.063, 0.136], [0.151, 0.579, 0.355]);
  p.box(rubber, [0.052, 0.109, 0.045], [0.151, 0.507, eagle ? 0.243 : 0.164], -0.18);
  p.tube(steel, 0.020, [0.151, 0.585, 0.39], [0.151, 0.585, eagle ? 0.56 : 0.51]);
  p.tube(rubber, 0.029, [0.151, 0.585, eagle ? 0.528 : 0.478], [0.151, 0.585, eagle ? 0.57 : 0.52]);
  p.box(rubber, [0.049, 0.034, 0.18], [0.151, 0.642, 0.212]);
  p.box(eagle ? glass : steel, [0.047, 0.046, eagle ? 0.09 : 0.051], [0.151, 0.663, 0.238]);
  return p.build([0.151, 0.585, eagle ? 0.57 : 0.52]);
}

function undercarriage(p: Parts, wheels: number, span: number, hull: number, trim: number, accent: number): void {
  for (const side of [-1, 1]) {
    const x = side * 0.365;
    p.box(rubber, [0.22, 0.229, span], [x, 0.169, 0]);
    for (const z of [-span / 2, span / 2]) {
      p.tube(rubber, 0.123, [x - 0.11, 0.166, z], [x + 0.11, 0.166, z]);
    }
    for (let i = 0; i < wheels; i++) {
      const z = span * (i / (wheels - 1) - 0.5);
      p.tube(steel, 0.093, [x, 0.148, z], [side * 0.488, 0.148, z]);
      p.tube(trim, 0.062, [side * 0.487, 0.148, z], [side * 0.501, 0.148, z]);
      p.tube(rubber, 0.027, [side * 0.501, 0.148, z], [side * 0.509, 0.148, z]);
    }
    for (let i = 0; i < 16; i++) {
      const z = span * (i / 15 - 0.5);
      p.box(steel, [0.06, 0.025, 0.027], [side * 0.456, 0.058, z]);
      p.box(steel, [0.226, 0.018, 0.024], [x, 0.287, z]);
    }
    for (let i = 0; i < 4; i++) {
      const z = span * ((i + 0.5) / 4 - 0.5);
      p.box(i % 2 === 0 ? hull : trim, [0.08, 0.103, span / 4 - 0.015], [side * 0.466, 0.305, z]);
    }
    p.box(accent, [0.016, 0.052, 0.13], [side * 0.508, 0.312, 0.12]);
  }
}

function deckDetails(p: Parts, rear: number, front: number, top: number, trim: number): void {
  for (const side of [-1, 1]) {
    p.box(steel, [0.135, 0.087, 0.089], [side * 0.347, 0.37, front]);
    p.box(lamps, [0.08, 0.035, 0.02], [side * 0.347, 0.38, front + 0.051]);
    p.box(rubber, [0.11, 0.022, 0.27], [side * 0.243, top + 0.012, rear]);
    p.box(trim, [0.12, 0.02, 0.024], [side * 0.243, top + 0.026, rear]);
  }
  for (let i = 1; i <= 4; i++) {
    for (const side of [-1, 1]) {
      p.box(trim, [0.115, 0.018, 0.014], [side * 0.243, top + 0.026, rear - i * 0.043]);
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

function tank(accent: number, abrams: boolean): THREE.Group {
  const p = new Parts();
  const hull = abrams ? 0x9f9065 : 0x648063;
  const trim = abrams ? 0xc4ad79 : 0x84956f;
  const panel = abrams ? 0x7e7254 : 0x526b59;

  undercarriage(p, abrams ? 7 : 6, 1.14, hull, trim, accent);
  p.armor(panel, [0.75, -0.71, 0.65], [0.85, -0.73, 0.79], 0.13, 0.29);
  p.armor(hull, [0.92, -0.74, 0.81], [0.85, -0.69, 0.53], 0.285, 0.49);
  p.box(trim, [0.78, 0.032, 0.25], [0, 0.477, 0.56], -0.43);
  deckDetails(p, -0.52, 0.662, 0.49, trim);
  p.tube(steel, 0.287, [0, 0.479, -0.038], [0, 0.54, -0.038]);
  if (abrams) {
    p.armor(panel, [0.69, -0.53, 0.34], [0.84, -0.58, 0.325], 0.52, 0.625);
    p.armor(hull, [0.86, -0.58, 0.37], [0.73, -0.52, 0.17], 0.62, 0.79);
    p.box(trim, [0.71, 0.046, 0.30], [0, 0.724, -0.57]);
    p.box(steel, [0.58, 0.022, 0.105], [0, 0.76, -0.68]);
    for (const x of [-0.22, -0.09, 0.04, 0.17]) p.box(trim, [0.023, 0.02, 0.105], [x, 0.777, -0.68]);
  } else {
    p.armor(panel, [0.65, -0.40, 0.36], [0.77, -0.42, 0.43], 0.52, 0.64);
    p.armor(hull, [0.76, -0.42, 0.43], [0.59, -0.36, 0.23], 0.63, 0.79);
    for (const x of [-0.29, -0.19, 0.19, 0.29]) {
      p.box(trim, [0.088, 0.065, 0.128], [x, 0.709, 0.325], -0.47);
    }
    p.box(panel, [0.43, 0.08, 0.116], [0, 0.65, -0.455]);
  }

  hatch(p, -0.185, 0.79, -0.12, trim, 0.098);
  hatch(p, 0.167, 0.79, -0.13, hull, 0.087);
  p.box(steel, [0.089, 0.106, 0.105], [0.21, 0.821, 0.085]);
  p.box(glass, [0.06, 0.048, 0.025], [0.21, 0.827, 0.145]);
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
  return p.build([0, 0.68, 1.296]);
}

function fightingVehicle(accent: number, bradley: boolean): THREE.Group {
  const p = new Parts();
  const hull = bradley ? 0xa89873 : 0x688470;
  const trim = bradley ? 0xc3b187 : 0x8fa784;
  const panel = bradley ? 0x81745c : 0x4d655c;

  undercarriage(p, 6, 1.03, hull, trim, accent);
  p.armor(panel, [0.75, -0.61, 0.6], [0.85, -0.68, 0.73], 0.13, 0.29);
  p.armor(hull, [0.90, -0.67, 0.75], [0.79, -0.63, bradley ? 0.35 : 0.46], 0.28, bradley ? 0.62 : 0.54);
  const roof = bradley ? 0.62 : 0.54;
  deckDetails(p, -0.42, 0.61, roof, trim);
  p.box(panel, [0.49, 0.24, 0.035], [0, 0.38, -0.663]);
  p.box(trim, [0.38, 0.16, 0.036], [0, 0.388, -0.679]);
  for (const side of [-1, 1]) {
    p.box(steel, [0.045, 0.12, 0.028], [side * 0.26, 0.39, -0.676]);
    p.box(accent, [0.042, 0.033, 0.028], [side * 0.32, 0.41, -0.666]);
  }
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
  p.box(accent, [0.15, 0.018, 0.068], [0.011, roof + 0.257, -0.168]);
  antenna(p, 0.29, roof + 0.14, -0.20);
  return p.build([0, y, bradley ? 1.11 : 1.035]);
}

const templates = new Map<string, THREE.Group>();

/** Each deployed piece owns its transform and shares its immutable model geometry. */
export function buildUnitModel(design: PieceDesign, team: Team): THREE.Group {
  const key = `${design}:${team}`;
  let template = templates.get(key);
  if (!template) {
    const accent = TEAM_COLORS[team];
    const family = pieceFamily(design);
    if (family === 'tank') template = tank(accent, design === 'abrams' || (design === 'tank' && team === 'enemy'));
    else if (family === 'ifv') template = fightingVehicle(accent, design === 'bradley' || (design === 'ifv' && team === 'enemy'));
    else template = infantry(accent, design === 'infantry');
    templates.set(key, template);
  }
  return template.clone();
}
