import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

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

  squareFrustum(top: number, bottom: number, height: number, y: number, color: number): void {
    this.add(new THREE.CylinderGeometry(top * Math.SQRT1_2, bottom * Math.SQRT1_2, height, 4)
      .rotateY(Math.PI / 4).translate(0, y, 0), color);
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
