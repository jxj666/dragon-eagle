import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Team } from '../config';
import { LandmarkParts } from './LandmarkParts';
import { MODEL_DETAIL } from './ModelDetail';
import { LARGE_TOWN_PLOTS, SITE_PLOTS, SiteModel } from './SiteModel';
import { createTownLandmark, TOWN_LANDMARK_NAMES, TOWN_LANDMARK_NAMES_EN, type TownLandmark } from './TownLandmarks';

const floorCounts = [1, 2, 3] as const;
type FloorCount = (typeof floorCounts)[number];
const plotContents = ['garden', ...floorCounts] as const;
const floorHeight = 0.46;
const houseScale = 0.4;
const housePlotOffset = 0.47; // 比等分格稍靠里，为屋檐留出余量。
const width = 0.99;
const depth = 0.73;
const front = depth / 2;
const side = width / 2;
const houseFinishes = { walls: 0xe2e2de, concrete: 0xefefeb, roof: 0x787a77, frame: 0x414647, glass: 0x507783, reflection: 0xa1bdc5, trim: 0x858683 };
const houseTints = [0xc5a469, 0xa4a3a1, 0xb16b57]; // 土黄、灰、红砖。
const houseMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
const houseGeometries = new Map<string, THREE.BufferGeometry>();
const flowerbedMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 });
type FlowerbedShape = 'square' | 'round';
const flowerbedTemplates = new Map<FlowerbedShape, THREE.Group>();
const gardenGroundGeometry = new THREE.PlaneGeometry(0.56, 0.46).rotateX(-Math.PI / 2).translate(0, 0.008, 0);
const gardenGroundMaterial = new THREE.MeshStandardMaterial({
  map: plantingGroundTexture('garden'), roughness: 1, transparent: true, depthWrite: false,
});
let gardenGeometry: THREE.BufferGeometry | undefined;

function plantingGroundTexture(shape: FlowerbedShape | 'garden'): THREE.DataTexture {
  const isGarden = shape === 'garden';
  const size = 64 * MODEL_DETAIL;
  const pixels = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
    const x = 2 * col / (size - 1) - 1;
    const z = 2 * row / (size - 1) - 1;
    const edge = shape === 'square' ? Math.max(Math.abs(x), Math.abs(z)) : Math.hypot(x, z);
    const grit = Math.sin(col * 1.49 + row * 2.13) * Math.cos(row * 1.71 - col * 0.42);
    const fade = 1 - THREE.MathUtils.smoothstep(edge + grit * 0.035, isGarden ? 0.26 : 0.65, isGarden ? 0.95 : 0.99);
    const soil = (Math.sin(x * 10 + z * 5) + Math.cos(z * 13 - x * 6)) * 0.25 + 0.5;
    const offset = (row * size + col) * 4;
    const color = isGarden
      ? [104 + 9 * soil + grit * 4, 121 + 6 * soil + grit * 5, 84 + 7 * soil + grit * 4, 255 * fade * 0.7]
      : [97 + 23 * soil + grit * 7, 113 - 7 * soil + grit * 6, 72 + 14 * soil + grit * 5, 255 * fade * 0.9];
    pixels.set(color, offset);
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function buildFlagFlowerbed(shape: FlowerbedShape): THREE.Group {
  const cached = flowerbedTemplates.get(shape);
  if (cached) return cached.clone();

  const bed = new THREE.Group();
  bed.name = 'town-flag-flowerbed';
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.90).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
    map: plantingGroundTexture(shape), roughness: 1, transparent: true, depthWrite: false,
  }));
  ground.position.y = 0.006;
  ground.receiveShadow = true;
  bed.add(ground);

  const parts = new LandmarkParts();
  parts.cylinder(0.073, 0.087, 0.026, 0, 0.018, 0, 0xa8a490, 8);
  for (const z of [0.124, 0.212, 0.300]) parts.box(0.082, 0.012, 0.068, 0, 0.012, z, 0xa7a18a);
  const petals = [0xebb66f, 0xd99886, 0xe9dbc0];
  const plantings = shape === 'square'
    ? [[-0.26, 0.25], [-0.26, 0], [-0.26, -0.25], [0, -0.25], [0.26, -0.25], [0.26, 0], [0.26, 0.25]]
    : Array.from({ length: 7 }, (_, index) => {
      const angle = 0.68 + index * 0.82;
      return [Math.sin(angle) * 0.268, Math.cos(angle) * 0.268];
    });
  for (const [index, [x, z]] of plantings.entries()) {
    parts.add(new THREE.IcosahedronGeometry(0.080, 1).scale(1, 0.52, 0.79).translate(x, 0.035, z), 0x6a8252);
    for (let flower = 0; flower < 2 * MODEL_DETAIL; flower++) {
      const angle = flower * Math.PI / MODEL_DETAIL + index;
      parts.add(new THREE.IcosahedronGeometry(0.024).scale(1, 0.68, 1)
        .translate(x + 0.035 * Math.cos(angle), 0.066 + (flower % 2) * 0.014, z + 0.035 * Math.sin(angle)), petals[(index + flower) % petals.length]);
    }
  }
  const flowers = new THREE.Mesh(parts.merge(), flowerbedMaterial);
  flowers.receiveShadow = true;
  bed.add(flowers);
  flowerbedTemplates.set(shape, bed);
  return bed.clone();
}

function getGardenGeometry(): THREE.BufferGeometry {
  if (gardenGeometry) return gardenGeometry;

  const parts = new LandmarkParts();
  parts.cylinder(0.014, 0.021, 0.10, 0.135, 0.055, -0.077, 0x6b5840, 6);
  parts.add(new THREE.IcosahedronGeometry(0.074, 1).scale(1, 1.16, 1).translate(0.135, 0.138, -0.077), 0x527441);
  parts.add(new THREE.IcosahedronGeometry(0.047, 1).translate(0.097, 0.118, -0.046), 0x63844e);
  for (const [x, z] of [[-0.14, -0.12], [-0.13, 0.015], [0.13, 0.075]]) {
    parts.add(new THREE.IcosahedronGeometry(0.052, 1).scale(1, 0.68, 0.92).translate(x, 0.035, z), 0x5c8049);
    parts.add(new THREE.IcosahedronGeometry(0.019).translate(x, 0.064, z), 0xe5b97d);
  }
  gardenGeometry = parts.merge();
  return gardenGeometry;
}

function gableEnds(base: number, ridge: number): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -side, base, front, side, base, front, 0, ridge, front,
    side, base, -front, -side, base, -front, 0, ridge, -front,
  ], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
  geometry.setIndex([0, 1, 2, 3, 4, 5]);
  geometry.computeVertexNormals();
  return geometry;
}

function houseGeometry(team: Team, floors: FloorCount): THREE.BufferGeometry {
  const key = `${team}:${floors}`;
  const cached = houseGeometries.get(key);
  if (cached) return cached;

  const { walls, concrete, roof, frame, glass, reflection, trim } = houseFinishes;
  const height = floors * floorHeight;
  const parts: THREE.BufferGeometry[] = [];
  const addPart = (part: THREE.BufferGeometry, hex: number) => {
    const color = new THREE.Color(hex);
    const vertexCount = part.getAttribute('position').count;
    const colors = new THREE.Float32BufferAttribute(new Float32Array(vertexCount * 3), 3);
    for (let vertex = 0; vertex < vertexCount; vertex++) colors.setXYZ(vertex, color.r, color.g, color.b);
    part.setAttribute('color', colors);
    parts.push(part);
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, hex: number, roll = 0) => {
    const part = new THREE.BoxGeometry(w, h, d);
    if (roll !== 0) part.rotateZ(roll);
    addPart(part.translate(x, y, z), hex);
  };

  box(width, height, depth, 0, height / 2, 0, walls);
  box(width + 0.020, 0.036, depth + 0.020, 0, 0.018, 0, trim);
  box(1.055, 0.065, 0.795, 0, height + 0.015, 0, concrete);

  // 玻璃门和金属雨棚。
  box(0.27, 0.35, 0.024, 0, 0.175, front + 0.008, frame);
  box(0.21, 0.29, 0.012, 0, 0.168, front + 0.025, glass);
  box(0.02, 0.29, 0.015, 0, 0.168, front + 0.031, frame);
  box(0.054, 0.018, 0.018, 0.059, 0.156, front + 0.034, concrete);
  box(0.042, 0.031, 0.027, -0.181, 0.332, front + 0.014, frame);
  box(0.034, 0.017, 0.012, -0.181, 0.323, front + 0.029, 0xffdfa0);
  box(0.314, 0.022, 0.15, 0, 0.37, front + 0.035, frame);
  box(0.34, 0.048, 0.19, 0, 0.388, front + 0.042, trim);
  box(0.29, 0.03, 0.10, 0, 0.015, front + 0.026, concrete);

  for (let floor = 0; floor < floors; floor++) {
    const y = floor * floorHeight + 0.245;
    if (floor > 0) box(1.02, 0.045, 0.77, 0, y - 0.245, 0, concrete);

    for (const sign of [-1, 1]) {
      box(0.018, 0.215, 0.44, sign * (side + 0.003), y, 0, frame);
      box(0.012, 0.174, 0.40, sign * (side + 0.012), y, 0, glass);
      box(0.013, 0.174, 0.019, sign * (side + 0.018), y, 0, frame);
      box(0.016, 0.012, 0.412, sign * (side + 0.016), y - 0.008, 0, frame);
      box(0.041, 0.022, 0.46, sign * side, y - 0.108, 0, concrete);
      box(0.013, 0.024, 0.40, sign * (side + 0.017), y + 0.067, 0, reflection);

      for (const x of [-0.31, 0.31]) {
        const paneHeight = team === 'ally' ? 0.23 : 0.19;
        box(0.25, paneHeight + 0.04, 0.025, x, y, sign * (front + 0.004), frame);
        box(0.212, paneHeight, 0.012, x, y, sign * (front + 0.016), glass);
        box(0.019, paneHeight, 0.015, x, y, sign * (front + 0.021), frame);
        box(0.217, 0.012, 0.014, x, y - 0.013, sign * (front + 0.020), frame);
        box(0.21, 0.022, 0.014, x, y + paneHeight / 2 - 0.021, sign * (front + 0.021), reflection);
        box(0.28, 0.023, 0.06, x, y - paneHeight / 2 - 0.012, sign * (front + 0.021), concrete);
      }
    }
    if (team === 'ally' && floor > 0) {
      // 高窗和细长的立面分缝。
      box(0.19, 0.29, 0.021, 0, y, front + 0.006, frame);
      box(0.14, 0.245, 0.017, 0, y, front + 0.018, glass);
      box(0.023, 0.39, 0.030, 0.141, y, front + 0.015, trim);
    } else if (team === 'enemy') {
      box(0.42, 0.04, 0.013, 0, y - 0.143, -front - 0.008, trim);
      for (const sign of [-1, 1]) {
        for (const offset of [-0.155, 0.14]) {
          box(0.013, 0.011, 0.69, sign * (side + 0.005), y + offset, 0, concrete);
        }
      }
    }
  }

  if (team === 'ally') {
    box(0.98, 0.022, 0.72, 0, height + 0.055, 0, roof);
    for (const sign of [-1, 1]) {
      box(1.035, 0.071, 0.043, 0, height + 0.075, sign * 0.367, roof);
      box(0.038, 0.071, 0.70, sign * 0.491, height + 0.075, 0, roof);
    }
    box(0.36, 0.05, 0.23, -0.22, height + 0.083, 0.075, frame);
    box(0.325, 0.015, 0.20, -0.22, height + 0.113, 0.075, glass);
    for (const x of [-0.30, -0.22, -0.14]) box(0.01, 0.01, 0.20, x, height + 0.124, 0.075, reflection);
    box(0.325, 0.01, 0.01, -0.22, height + 0.124, 0.075, reflection);
    box(0.15, 0.045, 0.185, 0.28, height + 0.087, -0.174, concrete);
    box(0.102, 0.015, 0.137, 0.28, height + 0.113, -0.174, frame);
    for (const z of [-0.213, -0.174, -0.135]) box(0.085, 0.009, 0.013, 0.28, height + 0.126, z, roof);
  } else {
    const run = 0.55;
    const rise = 0.32;
    const eave = height + 0.027;
    const ridge = eave + rise;
    const slope = Math.hypot(run, rise);
    const pitch = Math.atan2(rise, run);
    addPart(gableEnds(height + 0.025, ridge), walls);
    for (const sign of [-1, 1]) {
      const roll = -sign * pitch;
      box(slope + 0.018, 0.041, 0.847, sign * run / 2, eave + rise / 2, 0, sign < 0 ? roof : 0x8a8b87, roll);
      for (const z of [-0.432, 0.432]) {
        box(slope + 0.021, 0.052, 0.019, sign * run / 2, eave + rise / 2, z, concrete, roll);
      }
      for (let course = 1; course <= 4 * MODEL_DETAIL; course++) {
        const fraction = course / (4 * MODEL_DETAIL + 1);
        const x = sign * (run * fraction + 0.011);
        const y = eave + rise * (1 - fraction) + 0.021;
        box(0.013, 0.009, 0.838, x, y, 0, frame, roll);
      }
      box(0.032, 0.022, 0.872, sign * 0.549, eave - 0.021, 0, trim);
      box(0.018, height - 0.048, 0.028, sign * 0.509, height / 2 + 0.009, -0.344, trim);

      // 山墙上的小窗和分隔线在斜俯视时仍能辨认。
      const gableFront = sign * (front + 0.005);
      box(0.19, 0.115, 0.017, 0, height + 0.135, gableFront, concrete);
      box(0.144, 0.081, 0.012, 0, height + 0.135, gableFront + sign * 0.011, glass);
      box(0.015, 0.08, 0.017, 0, height + 0.135, gableFront + sign * 0.016, frame);
    }
    box(0.068, 0.035, 0.879, 0, ridge + 0.017, 0, trim);
    box(0.122, 0.244, 0.118, 0.268, height + 0.23, -0.196, concrete);
    box(0.153, 0.036, 0.143, 0.268, height + 0.365, -0.196, frame);
    box(0.072, 0.015, 0.068, 0.268, height + 0.388, -0.196, roof);
  }

  const geometry = mergeGeometries(parts)!.scale(houseScale, houseScale, houseScale);
  for (const part of parts) part.dispose();
  houseGeometries.set(key, geometry);
  return geometry;
}

export class TownModel extends SiteModel {
  readonly landmark?: { readonly mesh: THREE.Mesh; readonly name: string; readonly englishName: string };

  constructor(team: Team, landmark?: TownLandmark, large = false) {
    const plots = large ? LARGE_TOWN_PLOTS : SITE_PLOTS;
    const flagPlot = large ? 4 : Math.floor(Math.random() * plots.length);
    super(team, false, flagPlot, plots);
    this.setCloth(team, true);
    if (landmark) this.landmark = {
      mesh: createTownLandmark(landmark), name: TOWN_LANDMARK_NAMES[landmark], englishName: TOWN_LANDMARK_NAMES_EN[landmark],
    };
    const facing = team === 'ally' ? -1 : 1;
    const rotation = team === 'ally' ? Math.PI : 0;
    const [flagX, flagZ] = plots[flagPlot];
    const flowerbed = buildFlagFlowerbed(Math.random() < 0.5 ? 'square' : 'round');
    flowerbed.position.set(flagX * facing, 0, flagZ * facing);
    flowerbed.rotation.y = rotation;
    this.add(flowerbed);
    // 旗杆同列的相邻格离旗杆最近，并避开横向飘动的旗面。
    const landmarkPlot = large ? 1 : (flagPlot + 2) % plots.length;
    const housePlots: Record<FloorCount, { x: number; z: number; tint: number }[]> = { 1: [], 2: [], 3: [] };
    const gardenPlots: [number, number][] = [];
    for (const [index, [x, z]] of plots.entries()) {
      if (index === flagPlot) continue;
      if (index === landmarkPlot && this.landmark) {
        const mesh = this.landmark.mesh;
        mesh.position.set(x * facing, 0, z * facing);
        mesh.rotation.y = rotation;
        this.add(mesh);
        continue;
      }
      const tint = houseTints[Math.floor(Math.random() * houseTints.length)];
      for (const [offsetX, offsetZ] of SITE_PLOTS) {
        const plotX = (x + offsetX * housePlotOffset) * facing;
        const plotZ = (z + offsetZ * housePlotOffset) * facing;
        const content = plotContents[Math.floor(Math.random() * plotContents.length)];
        if (content === 'garden') gardenPlots.push([plotX, plotZ]);
        else housePlots[content].push({ x: plotX, z: plotZ, tint });
      }
    }

    const transform = new THREE.Matrix4().makeRotationY(rotation);
    const color = new THREE.Color();
    for (const floors of floorCounts) {
      const plots = housePlots[floors];
      if (plots.length === 0) continue;
      const houses = new THREE.InstancedMesh(houseGeometry(team, floors), houseMaterial, plots.length);
      for (const [index, { x, z, tint }] of plots.entries()) {
        houses.setMatrixAt(index, transform.setPosition(x, 0, z));
        houses.setColorAt(index, color.setHex(tint));
      }
      houses.instanceMatrix.needsUpdate = true;
      if (houses.instanceColor) houses.instanceColor.needsUpdate = true;
      houses.castShadow = true;
      houses.receiveShadow = true;
      this.add(houses);
    }
    if (gardenPlots.length > 0) {
      const gardens = new THREE.InstancedMesh(getGardenGeometry(), flowerbedMaterial, gardenPlots.length);
      gardens.name = 'town-gardens';
      const ground = new THREE.InstancedMesh(gardenGroundGeometry, gardenGroundMaterial, gardenPlots.length);
      ground.name = 'town-garden-ground';
      for (const [index, [x, z]] of gardenPlots.entries()) {
        transform.setPosition(x, 0, z);
        gardens.setMatrixAt(index, transform);
        ground.setMatrixAt(index, transform);
      }
      gardens.instanceMatrix.needsUpdate = true;
      ground.instanceMatrix.needsUpdate = true;
      gardens.receiveShadow = true;
      ground.receiveShadow = true;
      this.add(ground, gardens);
    }
  }

  override faceViewer(team: Team): void {
    super.faceViewer(team);
    if (this.landmark) this.landmark.mesh.rotation.y = team === 'ally' ? Math.PI : 0;
  }

  override dispose(): void {
    super.dispose();
    for (const child of this.children) {
      if (child instanceof THREE.InstancedMesh) child.dispose();
    }
  }
}
