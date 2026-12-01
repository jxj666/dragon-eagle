import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Team } from '../config';
import { SITE_PLOTS, SiteModel } from './SiteModel';
import { createTownLandmark, type TownLandmark } from './TownLandmarks';

const floorCounts = [1, 2, 3] as const;
type FloorCount = (typeof floorCounts)[number];
const floorHeight = 0.46;
const width = 0.99;
const depth = 0.73;
const front = depth / 2;
const side = width / 2;
const palettes = {
  ally: { walls: 0xd8d3bd, concrete: 0xf1e7cf, roof: 0x897568, frame: 0x474e4c, glass: 0x507b88, reflection: 0x93b9ba, trim: 0xa6443d },
  enemy: { walls: 0x9baaaf, concrete: 0xcbd8de, roof: 0x536783, frame: 0x31394c, glass: 0x497a98, reflection: 0xa3c8dd, trim: 0x42658c },
} as const;
const houseMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
const houseGeometries = new Map<string, THREE.BufferGeometry>();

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

  const { walls, concrete, roof, frame, glass, reflection, trim } = palettes[team];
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
  box(1.055, 0.065, 0.795, 0, height + 0.015, 0, concrete);

  // 玻璃门和带阵营配色的金属雨棚。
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
      box(0.013, 0.024, 0.40, sign * (side + 0.017), y + 0.067, 0, reflection);

      for (const x of [-0.31, 0.31]) {
        const paneHeight = team === 'ally' ? 0.23 : 0.19;
        box(0.25, paneHeight + 0.04, 0.025, x, y, sign * (front + 0.004), frame);
        box(0.212, paneHeight, 0.012, x, y, sign * (front + 0.016), glass);
        box(0.019, paneHeight, 0.015, x, y, sign * (front + 0.021), frame);
        box(0.21, 0.022, 0.014, x, y + paneHeight / 2 - 0.021, sign * (front + 0.021), reflection);
        box(0.28, 0.023, 0.06, x, y - paneHeight / 2 - 0.012, sign * (front + 0.021), concrete);
      }
    }
    if (team === 'ally' && floor > 0) {
      // 高窗和细长的红色立面分缝。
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
      box(slope + 0.018, 0.041, 0.847, sign * run / 2, eave + rise / 2, 0, sign < 0 ? roof : 0x627897, roll);
      for (const z of [-0.432, 0.432]) {
        box(slope + 0.021, 0.052, 0.019, sign * run / 2, eave + rise / 2, z, concrete, roll);
      }
      for (const fraction of [0.2, 0.4, 0.6, 0.8]) {
        const x = sign * (run * fraction + 0.011);
        const y = eave + rise * (1 - fraction) + 0.021;
        box(0.013, 0.009, 0.838, x, y, 0, 0x40536e, roll);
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

  const geometry = mergeGeometries(parts)!;
  for (const part of parts) part.dispose();
  houseGeometries.set(key, geometry);
  return geometry;
}

export class TownModel extends SiteModel {
  constructor(team: Team, landmark?: TownLandmark) {
    const flagPlot = Math.floor(Math.random() * SITE_PLOTS.length);
    super(team, false, flagPlot);
    this.setCloth(team, true);
    const facing = team === 'ally' ? -1 : 1;
    // 旗杆同列的相邻格离旗杆最近，并避开横向飘动的旗面。
    const landmarkPlot = (flagPlot + 2) % SITE_PLOTS.length;
    for (const [index, [x, z]] of SITE_PLOTS.entries()) {
      if (index === flagPlot) continue;
      const building = index === landmarkPlot && landmark ? createTownLandmark(landmark) : createHouse(team);
      building.position.set(x * facing, 0, z * facing);
      building.rotation.y = team === 'ally' ? Math.PI : 0;
      this.add(building);
    }
  }
}

function createHouse(team: Team): THREE.Mesh {
  const floors = floorCounts[Math.floor(Math.random() * floorCounts.length)];
  const mesh = new THREE.Mesh(houseGeometry(team, floors), houseMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
