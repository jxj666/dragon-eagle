import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Team } from '../config';
import { SITE_PLOTS, SiteModel } from './SiteModel';

const roofHalfWidth = 0.64;
const roofHalfDepth = 0.44;
const eaveHeight = 0.64;
const houseSizes = { hall: 0.88, house: 0.83, cottage: 0.77 } as const;
type TownElement = keyof typeof houseSizes | 'flag';
const townBuildings = new Map<string, THREE.Group>();

function roofPoint(x: number, z: number, curved: boolean, lift = 0): THREE.Vector3 {
  const slope = Math.abs(z / roofHalfDepth);
  const rise = 0.36 * (1 - slope) ** (curved ? 1.6 : 1);
  const corner = curved ? 0.13 * (x / roofHalfWidth) ** 4 * (0.3 + slope * 0.7) : 0;
  return new THREE.Vector3(x, eaveHeight + rise + corner + lift, z);
}

function roofGeometry(curved: boolean): THREE.BufferGeometry {
  const spanSegments = 8;
  const slopeSegments = curved ? 8 : 2;
  const vertices: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= slopeSegments; row++) {
    const z = (row / slopeSegments * 2 - 1) * roofHalfDepth;
    for (let column = 0; column <= spanSegments; column++) {
      const x = (column / spanSegments * 2 - 1) * roofHalfWidth;
      vertices.push(...roofPoint(x, z, curved).toArray());
      uv.push(column / spanSegments, row / slopeSegments);
      if (row < slopeSegments && column < spanSegments) {
        const a = row * (spanSegments + 1) + column;
        const b = a + spanSegments + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }

  const roof = new THREE.BufferGeometry();
  roof.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  roof.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  roof.setIndex(indices);
  roof.computeVertexNormals();
  return roof;
}

function buildHouse(curved: boolean, twoStories: boolean, add: (geometry: THREE.BufferGeometry, color: number) => void): void {
  const wall = curved ? 0xe7d9b9 : 0xd2d9d2;
  const timber = curved ? 0x65473a : 0x705848;
  const roof = curved ? 0x344d54 : 0x934d3b;
  const roofTrim = curved ? 0x789196 : 0xc38362;
  const upperFloor = twoStories ? 0.49 : 0;
  const wallHeight = eaveHeight + upperFloor;
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: number) =>
    add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color);

  box(1.01, wallHeight, 0.71, 0, wallHeight / 2, 0, wall);
  box(0.22, 0.34, 0.037, 0, 0.20, 0.364, timber);
  box(0.29, 0.06, 0.16, 0, 0.03, 0.415, 0xb6a38b);
  const windowHeights = twoStories ? [0.34, 0.34 + upperFloor] : [0.34];
  for (const y of windowHeights) {
    for (const x of [-0.33, 0.33]) {
      box(0.22, 0.21, 0.035, x, y, 0.366, timber);
      box(0.15, 0.14, 0.03, x, y, 0.387, 0x789da6);
      box(0.022, 0.14, 0.034, x, y, 0.407, wall);
    }
    for (const side of [-1, 1]) {
      box(0.04, 0.18, 0.23, side * 0.508, y, 0, timber);
      box(0.042, 0.12, 0.16, side * 0.518, y, 0, 0x789da6);
    }
  }
  if (twoStories) {
    box(1.06, 0.055, 0.76, 0, 0.57, 0, curved ? timber : 0xf0e4d0);
    if (curved) {
      box(0.83, 0.10, 0.035, 0, 0.65, 0.435, timber);
      box(0.87, 0.055, 0.16, 0, 0.57, 0.38, timber);
    }
  }

  const gable = new THREE.Shape();
  gable.moveTo(-0.36, eaveHeight - 0.03);
  for (const z of [-0.36, -0.18, 0, 0.18, 0.36]) {
    gable.lineTo(z, roofPoint(0.501, z, curved).y - 0.015);
  }
  gable.lineTo(0.36, eaveHeight - 0.03);
  gable.closePath();
  for (const side of [-1, 1]) {
    add(new THREE.ShapeGeometry(gable).rotateY(side * Math.PI / 2).translate(side * 0.501, upperFloor, 0), wall);
  }

  add(roofGeometry(curved).translate(0, upperFloor, 0), roof);
  const trim = (points: THREE.Vector3[], thickness: number) => {
    const curve = new THREE.CatmullRomCurve3(points);
    add(new THREE.TubeGeometry(curve, 8, thickness, 4, false).translate(0, upperFloor, 0), roofTrim);
  };
  for (const z of [-roofHalfDepth, 0, roofHalfDepth]) {
    trim([-1, -0.5, 0, 0.5, 1].map((t) => roofPoint(t * roofHalfWidth, z, curved, 0.006)), 0.026);
  }

  if (curved) {
    for (const x of [-0.56, -0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42, 0.56]) {
      trim([-1, -0.5, 0, 0.5, 1].map((t) => roofPoint(x, t * roofHalfDepth, true, 0.01)), 0.011);
    }
    for (const x of [-0.46, 0.46]) box(0.055, wallHeight, 0.038, x, wallHeight / 2, 0.366, timber);
    box(1.05, 0.055, 0.04, 0, wallHeight - 0.04, 0.365, timber);
  } else {
    for (let y = 0.09; y < wallHeight - 0.045; y += 0.09) {
      box(1.01, 0.014, 0.013, 0, y, -0.359, 0xb2bdb2);
      for (const x of [-0.507, 0.507]) box(0.014, 0.014, 0.70, x, y, 0, 0xb2bdb2);
    }
    box(0.14, 0.37, 0.14, 0.33, 0.94 + upperFloor, -0.16, 0x81594b);
    box(0.18, 0.045, 0.18, 0.33, 1.135 + upperFloor, -0.16, 0xaca18b);
    box(0.44, 0.06, 0.25, 0, 0.49, 0.423, roofTrim);
  }
}

function buildingsFor(team: Team, layout: readonly TownElement[]): THREE.Group {
  const key = `${team}:${layout.join(',')}`;
  const cached = townBuildings.get(key);
  if (cached) return cached.clone();

  const parts = new Map<number, THREE.BufferGeometry[]>();
  const addPart = (geometry: THREE.BufferGeometry, color: number) => {
    const batch = parts.get(color) ?? [];
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    if (part !== geometry) geometry.dispose();
    batch.push(part);
    parts.set(color, batch);
  };

  for (const [index, piece] of layout.entries()) {
    if (piece === 'flag') continue;
    const [x, z] = SITE_PLOTS[index];
    const size = houseSizes[piece];
    buildHouse(team === 'ally', piece === 'hall', (geometry, color) => {
      geometry.scale(size, size, size).translate(x, 0, z);
      addPart(geometry, color);
    });
  }

  const buildings = new THREE.Group();
  buildings.rotation.y = team === 'ally' ? Math.PI : 0;
  for (const [color, batch] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(batch), new THREE.MeshStandardMaterial({ color, roughness: 0.87 }));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    buildings.add(mesh);
    for (const geometry of batch) geometry.dispose();
  }
  townBuildings.set(key, buildings);
  return buildings.clone();
}

export class TownModel extends SiteModel {
  constructor(team: Team) {
    const layout: TownElement[] = ['hall', 'house', 'cottage', 'flag'];
    for (let i = layout.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [layout[i], layout[j]] = [layout[j], layout[i]];
    }

    super(team, false, layout.indexOf('flag'));
    this.add(buildingsFor(team, layout));
  }
}
