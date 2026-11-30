import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MissileVariant } from '../data/EffectCards';

type Outline = readonly (readonly [number, number])[];

const profiles = {
  df11: {
    body: 0x697956, nose: 0xc9c7b8, trim: 0x454f3f, band: 0xb8aa76,
    radius: 0.183, length: 1.23, join: 0.15,
    shell: [[0, -0.5], [0.77, -0.5], [0.94, -0.48], [1, -0.437], [1, 0.15]],
    cap: [[1, 0.15], [0.93, 0.21], [0.81, 0.28], [0.63, 0.36], [0.39, 0.44], [0.16, 0.49], [0.04, 0.50], [0, 0.50]],
    tail: [[0.86, -0.468], [1.59, -0.468], [1.66, -0.41], [1.22, -0.31], [0.94, -0.28]],
  },
  tomahawk: {
    body: 0xb8c1c5, nose: 0xa1adb2, trim: 0x54616a, band: 0x859b9f,
    radius: 0.114, length: 1.05, join: 0.25,
    shell: [[0, -0.5], [0.67, -0.5], [0.88, -0.476], [1, -0.406], [1, 0.25]],
    cap: [[1, 0.25], [0.985, 0.29], [0.93, 0.35], [0.79, 0.409], [0.56, 0.46], [0.30, 0.49], [0, 0.50]],
    tail: [[0.86, -0.47], [1.67, -0.47], [1.78, -0.433], [1.29, -0.36], [0.93, -0.342]],
  },
} as const;

const templates = new Map<MissileVariant, THREE.Group>();

function shellGeometry(outline: Outline, radius: number, length: number): THREE.LatheGeometry {
  return new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(radius * r, length * y)), 24);
}

function finGeometry(outline: Outline, radius: number, length: number, rotations: readonly number[]): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  for (const [index, [x, y]] of outline.entries()) {
    if (index === 0) shape.moveTo(x * radius, y * length);
    else shape.lineTo(x * radius, y * length);
  }
  shape.closePath();
  const thickness = radius * 0.10;
  const fin = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }).translate(0, 0, -thickness / 2);
  const parts = rotations.map((yaw) => fin.clone().rotateY(yaw));
  const merged = mergeGeometries(parts);
  fin.dispose();
  for (const part of parts) part.dispose();
  return merged;
}

/** Stylized exterior for battle and card art. The nose points along +Y. */
export function buildMissileModel(variant: MissileVariant): THREE.Group {
  const cached = templates.get(variant);
  if (cached) return cached.clone();

  const { body, nose, trim, band, radius, length, join, shell, cap, tail } = profiles[variant];
  const model = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: body, roughness: 0.70 });
  const fairing = new THREE.MeshStandardMaterial({ color: nose, roughness: 0.66 });
  const dark = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.80 });
  const stripe = new THREE.MeshStandardMaterial({ color: band, roughness: 0.64 });
  model.add(
    new THREE.Mesh(shellGeometry(shell, radius, length), paint),
    new THREE.Mesh(shellGeometry(cap, radius, length), fairing),
    new THREE.Mesh(finGeometry(tail, radius, length, [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]), dark),
  );

  for (const y of [join - 0.018, -0.396]) {
    const seam = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.008, radius * 1.008, length * 0.019, 24), stripe);
    seam.position.y = y * length;
    model.add(seam);
  }
  if (variant === 'tomahawk') {
    const sweptWing = [[0.89, -0.151], [2.86, -0.193], [3.09, -0.146], [1.72, 0.015], [0.92, 0.037]] as const;
    model.add(new THREE.Mesh(finGeometry(sweptWing, radius, length, [0, Math.PI]), paint));
  }

  templates.set(variant, model);
  return model.clone();
}
