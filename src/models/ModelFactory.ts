import * as THREE from 'three';
import { cellCenter } from '../core/Grid';

function mesh(geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });
  const result = new THREE.Mesh(geo, material);
  result.position.set(x, y, z);
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

export function buildTree(): THREE.Group {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.6, 6), 0x8b5e3c, 0, 0.3, 0);
  const crown = mesh(new THREE.SphereGeometry(0.32, 8, 6), 0x58c46c, 0, 0.75, 0);
  crown.scale.set(1, 0.9, 1);
  const crown2 = crown.clone();
  crown2.position.set(0.18, 0.62, 0.1);
  crown2.scale.setScalar(0.7);
  g.add(trunk, crown, crown2);
  return g;
}

export function buildRock(): THREE.Group {
  const g = new THREE.Group();
  const rock = mesh(new THREE.DodecahedronGeometry(0.22, 0), 0x9aa5b1, 0, 0.12, 0);
  rock.scale.set(1.3, 0.9, 1.1);
  g.add(rock);
  return g;
}

export function buildBush(): THREE.Group {
  const g = new THREE.Group();
  g.add(
    mesh(new THREE.SphereGeometry(0.16, 8, 6), 0x2b9348, -0.1, 0.12, 0),
    mesh(new THREE.SphereGeometry(0.13, 8, 6), 0x38b000, 0.12, 0.1, 0.04),
  );
  return g;
}

export function buildGround(size: number): THREE.Mesh {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ color: 0x8ba087, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}

/** 交错格子线框可视化（奇数行右移半格） */
export function buildGridOverlay(cols: number, rows: number): THREE.LineSegments {
  const pts: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const { x, z } = cellCenter(c, r);
      const h = 0.5;
      pts.push(x - h, 0.035, z - h, x + h, 0.035, z - h);
      pts.push(x + h, 0.035, z - h, x + h, 0.035, z + h);
      pts.push(x + h, 0.035, z + h, x - h, 0.035, z + h);
      pts.push(x - h, 0.035, z + h, x - h, 0.035, z - h);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(
    geometry,
    new THREE.LineBasicMaterial({ color: 0xe3f0d8, transparent: true, opacity: 0.26 }),
  );
}
