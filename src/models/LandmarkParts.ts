import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MODEL_DETAIL } from './ModelDetail';

export const plazaHeight = 0.11;
export const stone = 0xd8ccae;
export const limestone = 0xf2e7cd;
export const shade = 0x374650;
export const vermilion = 0xae3931;
export const gold = 0xe9b553;

export class LandmarkParts {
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
    this.add(new THREE.CylinderGeometry(top, bottom, height, sides * MODEL_DETAIL).translate(x, y, z), color);
  }

  sphere(radius: number, x: number, y: number, z: number, color: number, heightScale = 1): void {
    this.add(new THREE.SphereGeometry(radius, 12 * MODEL_DETAIL, 8).scale(1, heightScale, 1).translate(x, y, z), color);
  }

  flutedColumn(top: number, bottom: number, height: number, x: number, y: number, z: number, color: number): void {
    const geometry = new THREE.CylinderGeometry(top, bottom, height, 24 * MODEL_DETAIL);
    const pos = geometry.getAttribute('position');
    for (let vertex = 0; vertex < pos.count; vertex++) {
      const px = pos.getX(vertex);
      const pz = pos.getZ(vertex);
      const flute = 0.96 + 0.04 * Math.cos(Math.atan2(px, pz) * 12);
      pos.setXYZ(vertex, px * flute, pos.getY(vertex), pz * flute);
    }
    geometry.computeVertexNormals();
    this.add(geometry.translate(x, y, z), color);
  }

  beam(start: THREE.Vector3, end: THREE.Vector3, radius: number, color: number): void {
    const axis = new THREE.Vector3().subVectors(end, start);
    const geometry = new THREE.CylinderGeometry(radius, radius, axis.length(), 6 * MODEL_DETAIL);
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

  tiledRoof(w: number, d: number, y: number, height: number, color: number): void {
    const profile = [[1, 0], [0.91, 0.14], [0.77, 0.29], [0.60, 0.52], [0.43, 0.75], [0.29, 1]];
    const samplesPerCourse = 4;
    const rows = (profile.length - 1) * samplesPerCourse;
    const columns = 12 * MODEL_DETAIL;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let row = 0; row <= rows; row++) {
      const course = Math.min(Math.floor(row / samplesPerCourse), profile.length - 2);
      const t = row / samplesPerCourse - course;
      const width = THREE.MathUtils.lerp(profile[course][0], profile[course + 1][0], t);
      const rise = THREE.MathUtils.lerp(profile[course][1], profile[course + 1][1], t);
      for (let col = 0; col <= columns; col++) {
        const u = col / columns;
        const lateral = u * 2 - 1;
        const upturn = 0.28 * (1 - rise) ** 2 * lateral ** 6;
        const rib = (col % 4 === 2 ? 0.033 : 0) * width;
        positions.push(lateral * width / 2, y + height * (rise + upturn + rib), width / 2);
        uvs.push(u, row / rows);
        if (col === columns || row === rows) continue;
        const start = row * (columns + 1) + col;
        const next = start + columns + 1;
        indices.push(start, start + 1, next, start + 1, next + 1, next);
      }
    }
    const shell = new THREE.BufferGeometry();
    shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    shell.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    shell.setIndex(indices);
    shell.computeVertexNormals();
    for (let face = 0; face < 4; face++) {
      this.add(shell.clone().rotateY(face * Math.PI / 2).scale(w, 1, d), color);
    }
    shell.dispose();
    this.box(w * 0.30, 0.013, d * 0.30, 0, y + height, 0, color);
  }

  squareFrustum(top: number, bottom: number, height: number, y: number, color: number): void {
    this.add(new THREE.CylinderGeometry(top * Math.SQRT1_2, bottom * Math.SQRT1_2, height, 4)
      .rotateY(Math.PI / 4).translate(0, y, 0), color);
  }

  lathe(profile: ReadonlyArray<readonly [number, number]>, y: number, color: number, sides = 16): void {
    this.add(new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), sides * MODEL_DETAIL)
      .translate(0, y, 0), color);
  }

  merge(): THREE.BufferGeometry {
    const geometry = mergeGeometries(this.geometries)!;
    for (const part of this.geometries) part.dispose();
    return geometry;
  }
}
