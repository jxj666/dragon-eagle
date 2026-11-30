import * as THREE from 'three';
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

function buildTent(team: Team): THREE.Group {
  const tent = new THREE.Group();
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
  const shell = new THREE.Mesh(canvas, [
    new THREE.MeshStandardMaterial({ color: fabric.clone().multiplyScalar(0.76), roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ color: fabric, roughness: 0.95 }),
  ]);
  shell.castShadow = true;
  shell.receiveShadow = true;
  tent.add(shell);

  const star = starGeometry();
  const starPaint = new THREE.MeshStandardMaterial({ color: 0xffedc6, roughness: 0.87 });
  const seam = new THREE.MeshStandardMaterial({ color: fabric.clone().lerp(new THREE.Color(0xf8dec4), 0.3), roughness: 0.97 });
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(halfLength * 2 + 0.035, 0.025, 0.028), seam);
  ridge.position.y = ridgeHeight;
  tent.add(ridge);

  const door = new THREE.Shape();
  door.moveTo(-0.21, 0.01);
  door.lineTo(0.21, 0.01);
  door.lineTo(0, 0.71);
  door.closePath();
  const doorGeometry = new THREE.ShapeGeometry(door);
  const interior = new THREE.MeshStandardMaterial({ color: 0x302934, roughness: 1 });
  const rise = ridgeHeight - eaveHeight;
  const angle = Math.atan(halfDepth / rise);
  for (const side of [-1, 1]) {
    const badge = new THREE.Mesh(star, starPaint);
    const starZ = halfDepth * 0.48;
    badge.position.set(0, ridgeHeight - rise * 0.48 + 0.007, side * starZ);
    badge.rotation.x = side > 0 ? -angle : -Math.PI + angle;
    tent.add(badge);

    const entrance = new THREE.Mesh(doorGeometry, interior);
    entrance.position.x = side * (halfLength + 0.002);
    entrance.rotation.y = side * Math.PI / 2;
    tent.add(entrance);
  }
  return tent;
}

function tentsFor(team: Team): THREE.Group {
  const cached = campTents.get(team);
  if (cached) return cached.clone();

  const plot = new THREE.Group();
  plot.rotation.y = team === 'ally' ? Math.PI : 0;
  const tent = buildTent(team);
  for (const [index, size] of [1, 0.85, 0.9].entries()) {
    const [x, z] = SITE_PLOTS[index];
    const model = tent.clone();
    model.position.set(x, 0, z);
    model.scale.setScalar(size);
    plot.add(model);
  }
  campTents.set(team, plot);
  return plot.clone();
}

export class MainCampModel extends SiteModel {
  private tents: THREE.Group;

  constructor(private owner: Team) {
    super(owner, true, 3);
    this.tents = tentsFor(owner);
    this.add(this.tents);
  }

  override setCloth(team: Team, gray: boolean): void {
    super.setCloth(team, gray);
    if (team === this.owner) return;
    this.remove(this.tents);
    this.owner = team;
    this.tents = tentsFor(team);
    this.add(this.tents);
  }
}
