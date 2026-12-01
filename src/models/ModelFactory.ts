import * as THREE from 'three';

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
  const trunk = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.6, 6), 0x675141, 0, 0.3, 0);
  const crown = mesh(new THREE.SphereGeometry(0.32, 8, 6), 0x697654, 0, 0.75, 0);
  crown.scale.set(1, 0.9, 1);
  const crown2 = crown.clone();
  crown2.position.set(0.18, 0.62, 0.1);
  crown2.scale.setScalar(0.7);
  g.add(trunk, crown, crown2);
  return g;
}

export function buildRock(): THREE.Group {
  const g = new THREE.Group();
  const rock = mesh(new THREE.DodecahedronGeometry(0.22, 0), 0x8b8a7b, 0, 0.12, 0);
  rock.scale.set(1.3, 0.9, 1.1);
  g.add(rock);
  return g;
}

export function buildBush(): THREE.Group {
  const g = new THREE.Group();
  g.add(
    mesh(new THREE.SphereGeometry(0.16, 8, 6), 0x606c48, -0.1, 0.12, 0),
    mesh(new THREE.SphereGeometry(0.13, 8, 6), 0x78805a, 0.12, 0.1, 0.04),
  );
  return g;
}

/** 烘焙可平铺的草地与裸土颜色，渲染时只需采样一张纹理。 */
function buildGroundTexture(worldSize: number): THREE.DataTexture {
  const resolution = 256;
  const gridSize = 24;
  let seed = 0x47368d2b;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const patches = Float32Array.from({ length: gridSize ** 2 }, random);
  const sample = (x: number, y: number) => patches[(y % gridSize) * gridSize + x % gridSize];
  const smooth = (value: number) => value * value * (3 - 2 * value);
  const pixels = new Uint8Array(resolution ** 2 * 4);

  for (let y = 0; y < resolution; y++) {
    const gridY = y * gridSize / resolution;
    const row = Math.floor(gridY);
    const blendY = smooth(gridY - row);
    for (let x = 0; x < resolution; x++) {
      const gridX = x * gridSize / resolution;
      const col = Math.floor(gridX);
      const blendX = smooth(gridX - col);
      const north = THREE.MathUtils.lerp(sample(col, row), sample(col + 1, row), blendX);
      const south = THREE.MathUtils.lerp(sample(col, row + 1), sample(col + 1, row + 1), blendX);
      const dry = THREE.MathUtils.lerp(north, south, blendY);
      const grain = (random() - 0.5) * 10;
      const pixel = (y * resolution + x) * 4;
      pixels[pixel] = 100 + dry * 37 + grain;
      pixels[pixel + 1] = 109 + dry * 22 + grain;
      pixels[pixel + 2] = 81 + dry * 19 + grain;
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
