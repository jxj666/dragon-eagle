import * as THREE from 'three';
import type { ArenaMap } from '../config';
import { overlaps, type Footprint, type GroundPoint } from '../core/Arena';
import type { ArenaTerrain } from '../core/ArenaTerrain';
import { LandmarkParts } from './LandmarkParts';
import { MODEL_DETAIL } from './ModelDetail';

function buildBroadleaf(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  parts.cylinder(0.05, 0.093, 0.78, 0, 0.39, 0, 0x625746, 7);
  for (const side of [-1, 1]) {
    parts.beam(new THREE.Vector3(0, 0.49, 0), new THREE.Vector3(side * 0.18, 0.82, 0.07), 0.028, 0x625746);
  }
  for (const [color, x, y, z, w, h, d] of [
    [0x647c4d, -0.04, 0.93, -0.04, 0.34, 0.32, 0.33],
    [0x778b55, 0.23, 0.79, 0.10, 0.24, 0.22, 0.25],
    [0x53684a, -0.20, 0.74, 0.11, 0.27, 0.24, 0.27],
    [0x80925c, 0.08, 1.12, -0.09, 0.18, 0.19, 0.22],
    [0x5b7449, 0.16, 0.88, -0.24, 0.21, 0.19, 0.20],
    [0x70854f, -0.25, 0.96, -0.15, 0.20, 0.18, 0.19],
  ]) {
    const crown = new THREE.IcosahedronGeometry(1, Math.min(3, MODEL_DETAIL / 2));
    const position = crown.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const px = position.getX(i);
      const py = position.getY(i);
      const pz = position.getZ(i);
      const spread = 1 + 0.09 * Math.sin(7 * px + 4 * py) * Math.cos(6 * pz - x * 10);
      position.setXYZ(i, px * spread, py * spread, pz * spread);
    }
    parts.add(crown.scale(w, h, d).translate(x, y, z), color);
  }
  return parts.merge();
}

function buildPine(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  parts.cylinder(0.042, 0.071, 0.76, 0, 0.38, 0, 0x665949, 7);
  const layers = [
    { radius: 0.32, height: 0.65, y: 0.73, color: 0x4b6249 },
    { radius: 0.25, height: 0.59, y: 0.98, color: 0x56704c },
    { radius: 0.17, height: 0.52, y: 1.21, color: 0x637b54 },
  ];
  for (const { radius, height, y, color } of layers) {
    parts.lathe([[radius * 0.42, -height / 2], [radius, -height * 0.39],
      [radius * 0.63, -height * 0.03], [0, height / 2]], y, color, 9);
  }
  return parts.merge();
}

function buildRock(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  const rock = new THREE.IcosahedronGeometry(0.22, 1);
  const position = rock.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const roughness = 0.96 + Math.sin(x * 21 + z * 12) * Math.cos(y * 16) * 0.12;
    position.setXYZ(i, x * roughness, Math.max(-0.146, y * roughness), z * roughness);
  }
  rock.computeVertexNormals();
  parts.add(rock.scale(1.3, 0.9, 1.1).translate(0, 0.12, 0), 0x8b8a7b);
  return parts.merge();
}

function buildBush(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  parts.add(new THREE.IcosahedronGeometry(0.20, 1).scale(1, 0.76, 1).translate(-0.12, 0.11, 0), 0x65744b);
  parts.add(new THREE.IcosahedronGeometry(0.16, 1).translate(0.12, 0.11, 0.04), 0x7a8654);
  parts.add(new THREE.IcosahedronGeometry(0.11, 1).translate(0.02, 0.19, -0.055), 0x71834e);
  return parts.merge();
}

function buildFarmhouse(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  parts.box(1.14, 0.49, 0.77, 0, 0.245, 0, 0xc3b08d);
  parts.add(new THREE.CylinderGeometry(0.53, 0.53, 1.31, 3)
    .rotateY(Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 0.57, 1).translate(0, 0.64, 0), 0x9b6951);
  parts.box(0.13, 0.30, 0.13, -0.34, 0.77, -0.18, 0x7d6657);
  parts.box(0.20, 0.30, 0.025, 0.14, 0.15, 0.386, 0x615044);
  parts.box(0.19, 0.125, 0.025, -0.28, 0.31, 0.386, 0x55696a);
  parts.box(0.22, 0.035, 0.048, -0.28, 0.23, 0.391, 0xcbb89c);
  parts.box(0.018, 0.13, 0.025, -0.28, 0.31, 0.397, 0xd1c0a5);
  parts.box(0.21, 0.033, 0.082, 0.14, 0.016, 0.410, 0xa89479);
  for (const x of [-0.43, -0.26, -0.09, 0.08, 0.25, 0.42]) {
    parts.box(0.10, 0.022, 0.06, x, 0.936, 0, 0x82533f);
  }
  return parts.merge();
}

function buildSheep(): THREE.BufferGeometry {
  const parts = new LandmarkParts();
  parts.add(new THREE.IcosahedronGeometry(0.24, Math.min(6, MODEL_DETAIL)).scale(0.77, 0.69, 1.18).translate(0, 0.25, 0), 0xdcd5bc);
  parts.add(new THREE.IcosahedronGeometry(0.091, Math.min(6, MODEL_DETAIL)).scale(0.90, 1, 1.24).translate(0, 0.23, 0.24), 0x6b665b);
  parts.add(new THREE.IcosahedronGeometry(0.065, 1).scale(1.10, 0.67, 1).translate(0, 0.293, 0.228), 0xe7dfca);
  for (const side of [-1, 1]) {
    parts.box(0.06, 0.03, 0.043, side * 0.08, 0.263, 0.23, 0x796e60);
    for (const z of [-0.13, 0.13]) {
      parts.cylinder(0.032, 0.021, 0.14, side * 0.092, 0.074, z, 0x716957, 5);
      parts.box(0.045, 0.029, 0.052, side * 0.092, 0.014, z + 0.005, 0x53493d);
    }
  }
  return parts.merge();
}

const decorGeometries = {
  broadleaf: buildBroadleaf(), pine: buildPine(), rock: buildRock(),
  bush: buildBush(), farmhouse: buildFarmhouse(), sheep: buildSheep(),
};
type DecorKind = keyof typeof decorGeometries;
const decorMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.91, flatShading: true });

/** Place scenery independently of collision, targeting and vision. */
export function buildArenaDecor({ width, depth }: ArenaMap, sites: readonly Footprint[], terrain: ArenaTerrain): THREE.Group {
  const placements: Record<DecorKind, THREE.Matrix4[]> = { broadleaf: [], pine: [], rock: [], bush: [], farmhouse: [], sheep: [] };
  const clearings: Footprint[] = [];
  const random = seededRandom(Math.floor(Math.random() * 0x100000000));
  const transform = new THREE.Object3D();
  const occupied = [...sites, ...terrain.waterObstacles];
  const place = (kind: DecorKind, x: number, z: number) => {
    if (Math.abs(x) > width / 2 - 0.75 || Math.abs(z) > depth / 2 - 0.75) return;
    if (occupied.some((site) => overlaps({ x, z }, 2.2, site))) return;
    const size = THREE.MathUtils.lerp(0.8, 1.24, random()) * 0.25;
    transform.position.set(x, terrain.heightAt(x, z), z);
    transform.rotation.y = random() * Math.PI * 2;
    transform.scale.set(size, size * THREE.MathUtils.lerp(0.91, 1.12, random()), size);
    transform.updateMatrix();
    placements[kind].push(transform.matrix.clone());
  };

  const findClearing = (side: number, radius: number): GroundPoint | undefined => {
    const sideInset = 4 + radius;
    for (let attempt = 0; attempt < 36; attempt++) {
      const pos = {
        x: (random() - 0.5) * (width - 2 * sideInset),
        z: side * THREE.MathUtils.lerp(radius + 0.75, depth / 2 - sideInset, random()),
      };
      if (occupied.some((site) => overlaps(pos, radius + 2.2, site))) continue;
      if (clearings.some((clearing) => overlaps(pos, radius + 1.4, clearing))) continue;
      clearings.push({ pos, radius });
      return pos;
    }
  };

  const groveCount = Math.max(4, Math.round(depth / 12));
  const groveSpacing = depth / groveCount;
  for (const side of [-1, 1]) {
    for (let grove = 0; grove < groveCount; grove++) {
      const center = -depth / 2 + (grove + 0.5 + (random() - 0.5) * 0.36) * groveSpacing;
      const trees = 2 + Math.floor(random() * 4);
      const pineChance = random() < 0.5 ? 0.24 : 0.74;
      for (let index = 0; index < trees; index++) {
        const x = side * (width / 2 - THREE.MathUtils.lerp(0.90, 3.8, random()));
        const z = center + (index - (trees - 1) / 2) * 1.32 + (random() - 0.5) * 0.66;
        place(random() < pineChance ? 'pine' : 'broadleaf', x, z);
      }
      place('bush', side * (width / 2 - 3.1), center + 3.3);
      if (random() < 0.68) place('rock', side * (width / 2 - 1.19), center - 3.7);
    }
  }

  const ruralSites = Math.round(Math.sqrt(width * depth) / 53);
  for (const side of [-1, 1]) {
    for (let index = 0; index < ruralSites; index++) {
      const farm = findClearing(side, 2.2);
      if (farm) {
        place('farmhouse', farm.x, farm.z);
        place('bush', farm.x - 1.1, farm.z + 0.55);
        place('broadleaf', farm.x + 1.45, farm.z - 0.90);
      }
      const pasture = findClearing(side, 2.5);
      if (pasture) {
        const count = 3 + Math.floor(random() * 3);
        const start = random() * Math.PI * 2;
        for (let sheep = 0; sheep < count; sheep++) {
          const angle = start + sheep / count * Math.PI * 2;
          const offset = THREE.MathUtils.lerp(0.62, 1.75, random());
          place('sheep', pasture.x + Math.cos(angle) * offset, pasture.z + Math.sin(angle) * offset);
        }
      }
    }
    for (let index = 0; index < ruralSites * 2; index++) {
      const grove = findClearing(side, 2.8);
      if (!grove) continue;
      const count = 3 + Math.floor(random() * 4);
      const start = random() * Math.PI * 2;
      for (let tree = 0; tree < count; tree++) {
        const angle = start + tree / count * Math.PI * 2;
        const offset = THREE.MathUtils.lerp(0.9, 2.15, random());
        place(random() < 0.4 ? 'pine' : 'broadleaf', grove.x + Math.cos(angle) * offset, grove.z + Math.sin(angle) * offset);
      }
      place('bush', grove.x + 0.12, grove.z);
    }
  }

  const decor = new THREE.Group();
  const tone = new THREE.Color();
  for (const kind of Object.keys(decorGeometries) as DecorKind[]) {
    const matrices = placements[kind];
    if (matrices.length === 0) continue;
    const batch = new THREE.InstancedMesh(decorGeometries[kind], decorMaterial, matrices.length);
    batch.name = `arena-${kind}`;
    for (const [index, matrix] of matrices.entries()) {
      batch.setMatrixAt(index, matrix);
      batch.setColorAt(index, tone.setScalar(THREE.MathUtils.lerp(0.85, 1.13, random())));
    }
    batch.castShadow = kind === 'broadleaf' || kind === 'pine' || kind === 'farmhouse';
    batch.receiveShadow = true;
    decor.add(batch);
  }
  return decor;
}

function seededRandom(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

function tiledNoise(gridSize: number, resolution: number, random: () => number) {
  const grid = Float32Array.from({ length: gridSize ** 2 }, random);
  // Both axes share the same sample coordinates across the texture.
  const lower = new Uint16Array(resolution);
  const upper = new Uint16Array(resolution);
  const weight = new Float32Array(resolution);
  const step = gridSize / resolution;
  for (let pixel = 0; pixel < resolution; pixel++) {
    const coord = pixel * step;
    const cell = Math.floor(coord);
    const t = coord - cell;
    lower[pixel] = cell;
    upper[pixel] = (cell + 1) % gridSize;
    weight[pixel] = t * t * (3 - 2 * t);
  }
  return (x: number, y: number): number => {
    const top = lower[y] * gridSize;
    const bottom = upper[y] * gridSize;
    const left = lower[x];
    const right = upper[x];
    const north = THREE.MathUtils.lerp(grid[top + left], grid[top + right], weight[x]);
    const south = THREE.MathUtils.lerp(grid[bottom + left], grid[bottom + right], weight[x]);
    return THREE.MathUtils.lerp(north, south, weight[y]);
  };
}

/** 两种天气共用地块轮廓，分别烘焙干湿地表颜色。 */
function buildGroundTextures(worldSize: number): [THREE.DataTexture, THREE.DataTexture] {
  const resolution = 2048;
  const random = seededRandom(0x47368d2b);
  const moisture = tiledNoise(5, resolution, random);
  const meadow = tiledNoise(13, resolution, random);
  const soil = tiledNoise(41, resolution, random);
  const turf = tiledNoise(107, resolution, random);
  const grit = tiledNoise(526, resolution, random);
  const fineGrit = tiledNoise(1052, resolution, random);
  const pixels = new Uint8Array(resolution ** 2 * 4);
  const rainy = new Uint8Array(pixels.length);

  for (let y = 0; y < resolution; y++) {
    for (let x = 0; x < resolution; x++) {
      const wet = moisture(x, y);
      const patch = meadow(x, y);
      const ground = soil(x, y);
      const canopy = turf(x, y);
      const grain = grit(x, y);
      const dry = THREE.MathUtils.smoothstep(0.56 * patch + 0.24 * ground + 0.20 * (1 - wet), 0.38, 0.73);
      const green = THREE.MathUtils.smoothstep(wet * 0.75 + canopy * 0.25, 0.33, 0.78) * (1 - dry);
      const flecks = (grain - 0.5) * 8 + (canopy - 0.5) * 15 + (fineGrit(x, y) - 0.5) * 7 + (random() - 0.5) * 3;
      const pixel = (y * resolution + x) * 4;
      // 晴天用淡草绿与浅土黄混合，压低大块干土的红棕反差。
      const paleSoil = dry * 0.78 + (1 - green) * 0.18;
      const dryDetail = flecks * 0.52;
      pixels[pixel] = 145 + paleSoil * 54 + dryDetail;
      pixels[pixel + 1] = 174 + paleSoil * 22 + dryDetail;
      pixels[pixel + 2] = 113 + paleSoil * 42 + dryDetail;
      pixels[pixel + 3] = 255;
      rainy[pixel] = 86 - green * 37 + dry * 40 + flecks * 0.8;
      rainy[pixel + 1] = 89 + green * 14 - dry * 17 + flecks * 0.8;
      rainy[pixel + 2] = 49 - green * 7 - dry * 5 + flecks * 0.8;
      rainy[pixel + 3] = 255;
    }
  }

  const createTexture = (data: Uint8Array<ArrayBuffer>) => {
    const texture = new THREE.DataTexture(data, resolution, resolution);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.setScalar(worldSize / 78);
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  };
  return [createTexture(pixels), createTexture(rainy)];
}

export function buildGroundGeometry(size: number, terrain: ArenaTerrain): THREE.PlaneGeometry {
  const columns = terrain.columns + 2;
  const rows = terrain.rows + 2;
  const geometry = new THREE.PlaneGeometry(size, size, columns, rows);
  const positions = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  const colors = new Float32Array(positions.count * 3);
  // Keep the distant backdrop flat. Concentrate the subdivisions inside the arena.
  const coord = (index: number, segments: number, span: number) => {
    if (index === 0) return -size / 2;
    if (index === segments) return size / 2;
    return ((index - 1) / (segments - 2) - 0.5) * span;
  };
  for (let row = 0; row <= rows; row++) {
    const z = coord(row, rows, terrain.depth);
    for (let col = 0; col <= columns; col++) {
      const x = coord(col, columns, terrain.width);
      const vertex = row * (columns + 1) + col;
      positions.setXYZ(vertex, x, terrain.heightAt(x, z), z);
      uv.setXY(vertex, 0.5 + x / size, 0.5 - z / size);
      const shade = 0.97 + 0.055 * Math.sin(x * 0.039 + z * 0.023) + 0.035 * Math.sin(x * 0.018 - z * 0.041);
      colors.set([shade, shade, shade], vertex * 3);
    }
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function buildGround(size: number, terrain: ArenaTerrain) {
  const [dry, rainy] = buildGroundTextures(size);
  const wetness = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ map: dry, vertexColors: true, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wetGroundMap = { value: rainy };
    shader.uniforms.groundWetness = wetness;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <map_pars_fragment>', `
        #include <map_pars_fragment>
        uniform sampler2D wetGroundMap;
        uniform float groundWetness;
      `)
      .replace('#include <map_fragment>', `
        if (groundWetness <= 0.0) {
          diffuseColor *= texture2D(map, vMapUv);
        } else if (groundWetness >= 1.0) {
          diffuseColor *= texture2D(wetGroundMap, vMapUv);
        } else {
          diffuseColor *= mix(texture2D(map, vMapUv), texture2D(wetGroundMap, vMapUv), groundWetness);
        }
      `);
  };
  const mesh = new THREE.Mesh(buildGroundGeometry(size, terrain), material);
  mesh.receiveShadow = true;
  return {
    mesh,
    setWetness: (intensity: number) => { wetness.value = intensity; },
  };
}

export function buildArenaOutline(width: number, depth: number): THREE.LineLoop {
  const x = width / 2;
  const z = depth / 2;
  const y = 0.035;
  const geometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-x, y, -z), new THREE.Vector3(x, y, -z),
    new THREE.Vector3(x, y, z), new THREE.Vector3(-x, y, z),
  ]);
  const outline = new THREE.LineLoop(
    geometry, new THREE.LineBasicMaterial({ color: 0xa6a593, transparent: true, opacity: 0.10, depthWrite: false }),
  );
  outline.renderOrder = 101;
  return outline;
}
