import * as THREE from 'three';

function mesh(geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });
  const result = new THREE.Mesh(geo, material);
  result.position.set(x, y, z);
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

function buildBroadleaf(): THREE.Group {
  const g = new THREE.Group();
  const leaves = new THREE.IcosahedronGeometry(1, 1);
  const crown = mesh(leaves, 0x627553, -0.04, 0.94, -0.04);
  const shoulder = mesh(leaves, 0x74825b, 0.23, 0.79, 0.10);
  const lower = mesh(leaves, 0x59694b, -0.20, 0.74, 0.11);
  crown.scale.set(0.38, 0.37, 0.35);
  shoulder.scale.set(0.25, 0.25, 0.27);
  lower.scale.set(0.28, 0.24, 0.29);
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.093, 0.78, 7), 0x625746, 0, 0.39, 0), crown, shoulder, lower);
  return g;
}

function buildPine(): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.042, 0.071, 0.76, 7), 0x665949, 0, 0.38, 0));
  const layers = [
    { radius: 0.32, height: 0.65, y: 0.73, color: 0x4b6249 },
    { radius: 0.25, height: 0.59, y: 0.98, color: 0x56704c },
    { radius: 0.17, height: 0.52, y: 1.21, color: 0x637b54 },
  ];
  for (const { radius, height, y, color } of layers) {
    g.add(mesh(new THREE.ConeGeometry(radius, height, 9), color, 0, y, 0));
  }
  return g;
}

function buildRock(): THREE.Group {
  const g = new THREE.Group();
  const rock = mesh(new THREE.DodecahedronGeometry(0.22, 0), 0x8b8a7b, 0, 0.12, 0);
  rock.scale.set(1.3, 0.9, 1.1);
  g.add(rock);
  return g;
}

function buildBush(): THREE.Group {
  const g = new THREE.Group();
  g.add(
    mesh(new THREE.SphereGeometry(0.16, 8, 6), 0x606c48, -0.1, 0.12, 0),
    mesh(new THREE.SphereGeometry(0.13, 8, 6), 0x78805a, 0.12, 0.1, 0.04),
  );
  return g;
}

const decorTemplates = {
  broadleaf: buildBroadleaf(), pine: buildPine(), rock: buildRock(), bush: buildBush(),
};
type DecorKind = keyof typeof decorTemplates;

/** Groves follow the side margins. Tree count grows with the length of the arena. */
export function buildArenaDecor(width: number, depth: number): THREE.Group {
  const placements: Record<DecorKind, THREE.Matrix4[]> = { broadleaf: [], pine: [], rock: [], bush: [] };
  const transform = new THREE.Object3D();
  const place = (kind: DecorKind, x: number, z: number) => {
    const size = THREE.MathUtils.lerp(0.84, 1.43, Math.random());
    transform.position.set(x, 0, z);
    transform.rotation.y = Math.random() * Math.PI * 2;
    transform.scale.set(size, size * THREE.MathUtils.lerp(0.91, 1.12, Math.random()), size);
    transform.updateMatrix();
    placements[kind].push(transform.matrix.clone());
  };
  const groveCount = Math.max(4, Math.round(depth / 12));
  const groveSpacing = depth / groveCount;
  for (const side of [-1, 1]) {
    for (let grove = 0; grove < groveCount; grove++) {
      const center = -depth / 2 + (grove + 0.5 + (Math.random() - 0.5) * 0.26) * groveSpacing;
      const trees = 3 + Math.floor(Math.random() * 3);
      const pineChance = Math.random() < 0.5 ? 0.24 : 0.74;
      for (let index = 0; index < trees; index++) {
        const x = side * (width / 2 - THREE.MathUtils.lerp(0.80, 2.68, Math.random()));
        const z = center + (index - (trees - 1) / 2) * 1.32 + (Math.random() - 0.5) * 0.66;
        place(Math.random() < pineChance ? 'pine' : 'broadleaf', x, z);
      }
      place('bush', side * (width / 2 - 2.86), center + 3.3);
      if (Math.random() < 0.68) place('rock', side * (width / 2 - 1.19), center - 3.7);
    }
  }

  const decor = new THREE.Group();
  const instance = new THREE.Matrix4();
  for (const kind of ['broadleaf', 'pine', 'rock', 'bush'] as const) {
    const matrices = placements[kind];
    if (matrices.length === 0) continue;
    for (const child of decorTemplates[kind].children) {
      if (!(child instanceof THREE.Mesh)) continue;
      child.updateMatrix();
      const batch = new THREE.InstancedMesh(child.geometry, child.material, matrices.length);
      batch.name = `arena-${kind}`;
      matrices.forEach((matrix, index) => batch.setMatrixAt(index, instance.multiplyMatrices(matrix, child.matrix)));
      batch.instanceMatrix.needsUpdate = true;
      batch.castShadow = child.castShadow;
      batch.receiveShadow = child.receiveShadow;
      decor.add(batch);
    }
  }
  return decor;
}

function tiledNoise(gridSize: number, resolution: number, random: () => number) {
  const grid = Float32Array.from({ length: gridSize ** 2 }, random);
  const smooth = (value: number) => value * value * (3 - 2 * value);
  const step = gridSize / resolution;
  return (x: number, y: number): number => {
    const gx = x * step;
    const gy = y * step;
    const left = Math.floor(gx);
    const right = (left + 1) % gridSize;
    const top = Math.floor(gy);
    const bottom = (top + 1) % gridSize;
    const tx = smooth(gx - left);
    const north = THREE.MathUtils.lerp(grid[top * gridSize + left], grid[top * gridSize + right], tx);
    const south = THREE.MathUtils.lerp(grid[bottom * gridSize + left], grid[bottom * gridSize + right], tx);
    return THREE.MathUtils.lerp(north, south, smooth(gy - top));
  };
}

/** 烘焙可平铺的草地与裸土颜色，渲染时只需采样一张纹理。 */
function buildGroundTexture(worldSize: number): THREE.DataTexture {
  const resolution = 1024;
  let seed = 0x47368d2b;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const grassland = tiledNoise(8, resolution, random);
  const soil = tiledNoise(33, resolution, random);
  const grass = tiledNoise(157, resolution, random);
  const pixels = new Uint8Array(resolution ** 2 * 4);

  for (let y = 0; y < resolution; y++) {
    for (let x = 0; x < resolution; x++) {
      const patch = soil(x, y);
      const dry = THREE.MathUtils.smoothstep(grassland(x, y) * 0.63 + patch * 0.37, 0.31, 0.77);
      const flecks = (grass(x, y) - 0.5) * 12 + (patch - 0.5) * 9 + (random() - 0.5) * 5;
      const pixel = (y * resolution + x) * 4;
      pixels[pixel] = 99 + dry * 40 + flecks;
      pixels[pixel + 1] = 114 + dry * 16 + flecks;
      pixels[pixel + 2] = 86 + dry * 17 + flecks;
      pixels[pixel + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(pixels, resolution, resolution);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.setScalar(worldSize / 96);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function buildGround(size: number): THREE.Mesh {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ map: buildGroundTexture(size), roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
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
