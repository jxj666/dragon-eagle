import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BASE_PROGRESSION, type Team } from '../config';
import { SITE_PLOTS, SiteModel } from './SiteModel';
import { drawTeamEmblem, TEAM_EMBLEM_SIZE } from './TeamEmblem';
import { MODEL_DETAIL } from './ModelDetail';

const halfLength = 0.58;
const halfDepth = 0.46;
const eaveHeight = 0.16;
const ridgeHeight = 0.99;
const roofRise = ridgeHeight - eaveHeight;
const roofPitch = Math.atan(halfDepth / roofRise);
const tentScales = [1, 0.85, 0.9];
const campColors: Record<Team, number> = { ally: 0x607c52, enemy: 0xc7a45a };
const emblemColors: Record<Team, string> = { ally: '#a3342d', enemy: '#20557e' };
const campTents = new Map<Team, THREE.Group>();
const campRoofMaterials = new Map<string, THREE.MeshStandardMaterial>();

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

function roofTilt(side: number): number {
  return side > 0 ? -roofPitch : -Math.PI + roofPitch;
}

function projectToRoof(geometry: THREE.BufferGeometry, side: number): THREE.BufferGeometry {
  return geometry.rotateZ(side < 0 ? Math.PI : 0).rotateX(roofTilt(side))
    .translate(0, ridgeHeight - roofRise * 0.48 + 0.011, side * halfDepth * 0.48);
}

function tentRoofMaterial(team: Team, level: number): THREE.MeshStandardMaterial {
  const key = `${team}:${level}`;
  const cached = campRoofMaterials.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = TEAM_EMBLEM_SIZE * 3;
  canvas.height = TEAM_EMBLEM_SIZE * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.translate(16, 48);
  ctx.scale(1.25, 1.25);
  drawTeamEmblem(ctx, team, emblemColors[team], '#f8e5b8');
  ctx.restore();
  ctx.font = '900 168px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#212820';
  ctx.fillStyle = '#fff2ce';
  const levelLabel = String(level);
  ctx.strokeText(levelLabel, 276, 130, 176);
  ctx.fillText(levelLabel, 276, 130, 176);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.95, transparent: true, depthWrite: false });
  campRoofMaterials.set(key, material);
  return material;
}

function buildTent(team: Team, add: (geometry: THREE.BufferGeometry, color: number) => void): void {
  const profile = new THREE.Shape();
  profile.moveTo(-halfDepth, 0);
  profile.lineTo(halfDepth, 0);
  profile.lineTo(halfDepth, eaveHeight);
  profile.lineTo(0, ridgeHeight);
  profile.lineTo(-halfDepth, eaveHeight);
  profile.closePath();
  const canvas = new THREE.ExtrudeGeometry(profile, { depth: halfLength * 2, steps: MODEL_DETAIL, bevelEnabled: true,
    bevelSegments: MODEL_DETAIL, bevelThickness: 0.004, bevelSize: 0.003 })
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
  const slopeLength = Math.hypot(halfDepth, roofRise);
  for (const side of [-1, 1]) {
    const tilt = roofTilt(side);
    for (const x of [-0.47, 0.47]) {
      add(new THREE.PlaneGeometry(0.035, slopeLength - 0.06).rotateX(tilt)
        .translate(x, (ridgeHeight + eaveHeight) / 2 + 0.011, side * halfDepth / 2), seam);
      add(new THREE.BoxGeometry(0.045, 0.19, 0.043).rotateX(side * 0.22)
        .translate(x, 0.086, side * (halfDepth + 0.014)), eyelet);
    }
    add(new THREE.BoxGeometry(halfLength * 2 + 0.008, 0.028, 0.024)
      .translate(0, eaveHeight, side * halfDepth), seam);
    for (const x of [-0.29, -0.10, 0.10, 0.29]) {
      add(new THREE.PlaneGeometry(0.008, slopeLength - 0.04).rotateX(tilt)
        .translate(x, (ridgeHeight + eaveHeight) / 2 + 0.010, side * halfDepth / 2), flap);
    }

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
  const addPart = (geometry: THREE.BufferGeometry, color: number, firstTent = 0) => {
    const batch = parts.get(color) ?? [];
    for (let index = firstTent; index < tentScales.length; index++) {
      const size = tentScales[index];
      const [x, z] = SITE_PLOTS[index];
      const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      batch.push(part.scale(size, size, size).translate(x, 0, z));
    }
    parts.set(color, batch);
    geometry.dispose();
  };
  buildTent(team, addPart);
  for (const side of [-1, 1]) addPart(projectToRoof(starGeometry(), side), 0xffedc6, 1);

  const plot = new THREE.Group();
  for (const [color, batch] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(batch), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    plot.add(mesh);
    for (const geometry of batch) geometry.dispose();
  }
  const [x, z] = SITE_PLOTS[0];
  const material = tentRoofMaterial(team, BASE_PROGRESSION.startLevel);
  for (const side of [-1, 1]) {
    const geometry = projectToRoof(new THREE.PlaneGeometry(0.98, 0.8), side).translate(x, 0, z);
    const emblem = new THREE.Mesh(geometry, material);
    emblem.name = 'camp-emblem';
    emblem.receiveShadow = true;
    plot.add(emblem);
  }
  campTents.set(team, plot);
  return plot.clone();
}

export class MainCampModel extends SiteModel {
  private readonly roofDecals: THREE.Mesh[];

  constructor(private readonly owner: Team) {
    super(owner, true, 3);
    const tents = tentsFor(owner);
    tents.rotation.y = owner === 'ally' ? Math.PI : 0;
    this.roofDecals = tents.children.filter((child): child is THREE.Mesh =>
      child instanceof THREE.Mesh && child.name === 'camp-emblem');
    this.add(tents);
  }

  setLevel(level: number): void {
    const material = tentRoofMaterial(this.owner, level);
    for (const decal of this.roofDecals) decal.material = material;
  }
}
