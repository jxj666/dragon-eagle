import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Team } from '../config';
import { SITE_PLOTS, SiteModel } from './SiteModel';

const halfLength = 0.58;
const halfDepth = 0.46;
const eaveHeight = 0.16;
const ridgeHeight = 0.99;
const campColors: Record<Team, number> = { ally: 0xb93645, enemy: 0x316cba };
const campTents = new Map<Team, THREE.Group>();

function starGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? 0.25 : 0.11;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function buildTent(team: Team, add: (geometry: THREE.BufferGeometry, color: number) => void): void {
  const profile = new THREE.Shape();
  profile.moveTo(-halfDepth, 0);
  profile.lineTo(halfDepth, 0);
  profile.lineTo(halfDepth, eaveHeight);
  profile.lineTo(0, ridgeHeight);
  profile.lineTo(-halfDepth, eaveHeight);
  profile.closePath();
  const canvas = new THREE.ExtrudeGeometry(profile, { depth: halfLength * 2, bevelEnabled: false })
    .rotateY(Math.PI / 2).translate(-halfLength, 0, 0);
  const fabric = new THREE.Color(campColors[team]);
  const flap = fabric.clone().multiplyScalar(0.68).getHex();
  const seam = fabric.clone().lerp(new THREE.Color(0xf8dec4), 0.34).getHex();
  const eyelet = 0x8c7657;
  add(canvas, campColors[team]);
  add(new THREE.BoxGeometry(halfLength * 2 + 0.035, 0.027, 0.032).translate(0, ridgeHeight, 0), seam);

  const door = new THREE.Shape();
  door.moveTo(-0.21, 0.01);
  door.lineTo(0.21, 0.01);
  door.lineTo(0, 0.71);
  door.closePath();
  const rise = ridgeHeight - eaveHeight;
  const angle = Math.atan(halfDepth / rise);
  const slopeLength = Math.hypot(halfDepth, rise);
  for (const side of [-1, 1]) {
    const tilt = side > 0 ? -angle : -Math.PI + angle;
    const starZ = halfDepth * 0.48;
    add(starGeometry().rotateX(tilt).translate(0, ridgeHeight - rise * 0.48 + 0.011, side * starZ), 0xffedc6);
    for (const x of [-0.47, 0.47]) {
      add(new THREE.PlaneGeometry(0.035, slopeLength - 0.06).rotateX(tilt)
        .translate(x, (ridgeHeight + eaveHeight) / 2 + 0.011, side * halfDepth / 2), seam);
      add(new THREE.BoxGeometry(0.045, 0.19, 0.043).rotateX(side * 0.22)
        .translate(x, 0.086, side * (halfDepth + 0.014)), eyelet);
    }
    add(new THREE.BoxGeometry(halfLength * 2 + 0.008, 0.028, 0.024)
      .translate(0, eaveHeight, side * halfDepth), seam);

    const endAngle = side * Math.PI / 2;
    add(new THREE.ShapeGeometry(profile).rotateY(endAngle).translate(side * (halfLength + 0.003), 0, 0), flap);
    add(new THREE.ShapeGeometry(door).rotateY(endAngle).translate(side * (halfLength + 0.005), 0, 0), 0x302934);
    for (const panel of [-1, 1]) {
      const curtain = new THREE.Shape();
      curtain.moveTo(panel * 0.25, 0.012);
      curtain.lineTo(panel * 0.16, 0.012);
      curtain.lineTo(panel * 0.02, 0.64);
      curtain.lineTo(0, 0.72);
      curtain.closePath();
      add(new THREE.ShapeGeometry(curtain).rotateY(endAngle).translate(side * (halfLength + 0.009), 0, 0), seam);
    }
  }
}

function tentsFor(team: Team): THREE.Group {
  const cached = campTents.get(team);
  if (cached) return cached.clone();

  const parts = new Map<number, THREE.BufferGeometry[]>();
  buildTent(team, (geometry, color) => {
    const batch = parts.get(color) ?? [];
    for (const [index, size] of [1, 0.85, 0.9].entries()) {
      const [x, z] = SITE_PLOTS[index];
      const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      batch.push(part.scale(size, size, size).translate(x, 0, z));
    }
    parts.set(color, batch);
    geometry.dispose();
  });

  const plot = new THREE.Group();
  for (const [color, batch] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(batch), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    plot.add(mesh);
    for (const geometry of batch) geometry.dispose();
  }
  campTents.set(team, plot);
  return plot.clone();
}

export class MainCampModel extends SiteModel {
  constructor(owner: Team) {
    super(owner, true, 3);
    const tents = tentsFor(owner);
    tents.rotation.y = owner === 'ally' ? Math.PI : 0;
    this.add(tents);
  }
}
