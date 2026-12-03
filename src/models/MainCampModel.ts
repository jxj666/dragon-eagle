import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BASE_PROGRESSION, type Team } from '../config';
import { SITE_PLOTS, SiteModel } from './SiteModel';
import { drawTeamEmblem, TEAM_EMBLEM_SIZE } from './TeamEmblem';
import { MODEL_DETAIL } from './ModelDetail';
import { createEffectSprite } from '../entities/WeaponEffects';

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
export const BASE_FIRE_HEALTH = 0.6;
export const BASE_COLLAPSE_HEALTH = 0.3;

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
  const cord = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const rotation = new THREE.Quaternion();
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
      const anchor = new THREE.Vector3(x * 1.13, 0.018, side * (halfDepth + 0.117));
      const tie = new THREE.Vector3(x, eaveHeight + 0.018, side * (halfDepth - 0.008));
      cord.subVectors(anchor, tie);
      const line = new THREE.CylinderGeometry(0.006, 0.006, cord.length(), 6 * MODEL_DETAIL);
      line.applyQuaternion(rotation.setFromUnitVectors(up, cord.normalize()));
      add(line.translate(...tie.lerp(anchor, 0.5).toArray()), seam);
      add(new THREE.BoxGeometry(0.023, 0.035, 0.020).rotateX(side * 0.27)
        .translate(...anchor.toArray()), eyelet);
    }
    add(new THREE.BoxGeometry(halfLength * 2 + 0.008, 0.028, 0.024)
      .translate(0, eaveHeight, side * halfDepth), seam);
    for (let stitch = 0; stitch < 6 * MODEL_DETAIL; stitch++) {
      const x = ((stitch + 0.5) / (6 * MODEL_DETAIL) * 2 - 1) * halfLength;
      add(new THREE.BoxGeometry(0.011, 0.007, 0.006)
        .translate(x, eaveHeight + 0.003, side * (halfDepth + 0.012)), flap);
    }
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

  const tentParts = tentScales.map(() => new Map<number, THREE.BufferGeometry[]>());
  const addPart = (geometry: THREE.BufferGeometry, color: number, firstTent = 0) => {
    for (let index = firstTent; index < tentScales.length; index++) {
      const size = tentScales[index];
      const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      part.scale(size, size, size);
      const batchByColor = tentParts[index];
      const batch = batchByColor.get(color) ?? [];
      batch.push(part);
      batchByColor.set(color, batch);
    }
    geometry.dispose();
  };
  buildTent(team, addPart);
  for (const side of [-1, 1]) addPart(projectToRoof(starGeometry(), side), 0xffedc6, 1);

  const plot = new THREE.Group();
  for (const [index, batches] of tentParts.entries()) {
    const group = new THREE.Group();
    const [x, z] = SITE_PLOTS[index];
    group.position.set(x, 0, z);
    for (const [color, batch] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(batch), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      for (const geometry of batch) geometry.dispose();
    }
    plot.add(group);
  }
  const material = tentRoofMaterial(team, BASE_PROGRESSION.startLevel);
  for (const side of [-1, 1]) {
    const geometry = projectToRoof(new THREE.PlaneGeometry(0.98, 0.8), side);
    const emblem = new THREE.Mesh(geometry, material);
    emblem.name = 'camp-emblem';
    emblem.receiveShadow = true;
    plot.children[0].add(emblem);
  }
  campTents.set(team, plot);
  return plot.clone();
}

export class MainCampModel extends SiteModel {
  private readonly roofDecals: THREE.Mesh[];
  private readonly tents: readonly THREE.Object3D[];
  private fire: THREE.Group | undefined;
  private damageStage: 0 | 1 | 2 | 3 = 0;

  constructor(private readonly owner: Team) {
    super(owner, true, 3);
    const tents = tentsFor(owner);
    tents.rotation.y = owner === 'ally' ? Math.PI : 0;
    this.tents = tents.children;
    this.roofDecals = this.tents[0].children.filter((child): child is THREE.Mesh =>
      child instanceof THREE.Mesh && child.name === 'camp-emblem');
    this.add(tents);
  }

  setLevel(level: number): void {
    const material = tentRoofMaterial(this.owner, level);
    for (const decal of this.roofDecals) decal.material = material;
  }

  setHealth(fraction: number): void {
    const stage = fraction <= 0 ? 3 : fraction <= BASE_COLLAPSE_HEALTH ? 2 : fraction <= BASE_FIRE_HEALTH ? 1 : 0;
    if (stage === this.damageStage) return;
    this.damageStage = stage;
    for (const [index, tent] of this.tents.entries()) {
      const collapsed = stage === 3 || (stage === 2 && index > 0);
      tent.scale.set(collapsed ? 1.12 : 1, collapsed ? 0.12 : 1, collapsed ? 1.08 : 1);
      tent.rotation.y = collapsed ? (index === 1 ? -0.29 : 0.26) : 0;
      tent.rotation.z = collapsed ? (index === 1 ? -0.11 : 0.09) : 0;
      tent.position.y = collapsed ? 0.04 : 0;
    }
    this.flag.visible = stage !== 3;
    for (const decal of this.roofDecals) decal.visible = stage !== 3;
    if (stage && !this.fire) {
      const fire = new THREE.Group();
      fire.name = 'camp-fire';
      const side = this.owner === 'ally' ? -1 : 1;
      fire.position.set(SITE_PLOTS[2][0] * side, 0, SITE_PLOTS[2][1] * side);
      fire.add(createEffectSprite(0xff6c24, 'flame'), createEffectSprite(0xffb73c, 'flame'), createEffectSprite(0xff8e26, 'flame'),
        createEffectSprite(0x4a4640, 'smoke'), createEffectSprite(0x61594c, 'smoke'), createEffectSprite(0x6b6459, 'smoke'));
      this.fire = fire;
      this.add(fire);
    }
    if (this.fire) this.fire.visible = stage > 0;
  }

  override wave(time: number): void {
    super.wave(time);
    if (!this.fire?.visible) return;
    const intensity = this.damageStage === 3 ? 0.72 : this.damageStage === 2 ? 1.24 : 1;
    for (const [index, child] of this.fire.children.entries()) {
      const sprite = child as THREE.Sprite;
      if (index < 3) {
        const flicker = Math.sin(time * 17 + index * 2.3);
        sprite.position.set((index - 1) * 0.19, (this.damageStage >= 2 ? 0.27 : 0.72) + flicker * 0.12, 0.22);
        sprite.scale.set(0.55 * intensity, (0.90 + flicker * 0.21) * intensity, 1);
        sprite.material.opacity = 0.80 + flicker * 0.16;
      } else {
        const phase = (time * 0.67 + index / 3) % 1;
        sprite.position.set(phase * 0.68, 0.66 + phase * 1.84, phase * 0.31);
        sprite.scale.setScalar((0.65 + phase * 1.2) * intensity);
        sprite.material.opacity = 0.48 * Math.sin(Math.PI * phase);
      }
    }
  }

  override dispose(): void {
    super.dispose();
    for (const child of this.fire?.children ?? []) (child as THREE.Sprite).material.dispose();
  }
}
