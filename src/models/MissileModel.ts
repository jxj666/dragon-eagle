import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MissileVariant } from '../data/EffectCards';
import { MODEL_DETAIL } from './ModelDetail';

type Outline = readonly (readonly [number, number])[];

const profiles = {
  mgm140: {
    body: 0x676d55, nose: 0x7a806b, trim: 0x494e40, band: 0xa9a491,
    radius: 0.163, length: 1.09, join: 0.12,
    shell: [[0, -0.5], [0.83, -0.5], [1, -0.44], [1, 0.12]],
    cap: [[1, 0.12], [0.91, 0.22], [0.63, 0.35], [0.26, 0.46], [0, 0.50]],
    tail: [[0.91, -0.47], [1.68, -0.48], [1.38, -0.35], [0.95, -0.28]],
  },
  df11: {
    body: 0x78846b, nose: 0xc4c5ba, trim: 0x535f51, band: 0x9a9d83,
    radius: 0.157, length: 1.23, join: 0.13,
    shell: [[0, -0.5], [0.77, -0.5], [0.94, -0.48], [1, -0.437], [1, 0.13]],
    cap: [[1, 0.13], [0.95, 0.19], [0.81, 0.26], [0.62, 0.34], [0.42, 0.416], [0.21, 0.478], [0.08, 0.496], [0, 0.50]],
    tail: [[0.87, -0.474], [1.64, -0.474], [1.63, -0.415], [1.23, -0.328], [0.93, -0.297]],
  },
  cj1000: {
    body: 0x747d68, nose: 0x929b86, trim: 0x52594f, band: 0xa5ae94,
    radius: 0.095, length: 1.40, join: 0.18,
    shell: [[0, -0.5], [0.8, -0.5], [1, -0.43], [1, 0.18]],
    cap: [[1, 0.18], [0.8, 0.31], [0.4, 0.43], [0, 0.5]],
    tail: [[0.9, -0.48], [2.1, -0.46], [1.7, -0.37], [0.95, -0.31]],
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
  return new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(radius * r, length * y)), 24 * MODEL_DETAIL);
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

  const seams: THREE.BufferGeometry[] = [join - 0.013, join - 0.032, -0.380, -0.399].map((y) =>
    new THREE.CylinderGeometry(radius * 1.008, radius * 1.008, length * 0.008, 24 * MODEL_DETAIL).translate(0, y * length, 0));
  for (const angle of [Math.PI / 4, Math.PI * 5 / 4]) {
    const plate = new THREE.BoxGeometry(radius * 0.51, length * 0.105, radius * 0.048);
    seams.push(plate.translate(0, -0.14 * length, radius * 0.984).rotateY(angle));
    for (const corner of [-1, 1]) {
      const fastener = new THREE.BoxGeometry(radius * 0.084, length * 0.014, radius * 0.034);
      seams.push(fastener.translate(corner * radius * 0.16, (-0.14 + corner * 0.033) * length, radius * 1.01).rotateY(angle));
    }
  }
  model.add(new THREE.Mesh(mergeGeometries(seams), stripe));
  for (const seam of seams) seam.dispose();
  if (variant === 'tomahawk' || variant === 'cj1000') {
    const sweptWing = [[0.89, -0.09], [3.16, -0.132], [3.21, -0.068], [2.14, 0.077], [0.92, 0.143]] as const;
    const intake = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.89, length * 0.183, radius * 0.45), fairing);
    intake.position.set(0, length * -0.284, radius * 0.92);
    const opening = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.60, length * 0.012, radius * 0.26), dark);
    opening.position.set(0, length * -0.188, radius * 0.974);
    model.add(new THREE.Mesh(finGeometry(sweptWing, radius, length, [0, Math.PI]), paint), intake, opening);
  }

  templates.set(variant, model);
  return model.clone();
}
