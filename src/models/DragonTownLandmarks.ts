import * as THREE from 'three';
import { gold, type LandmarkParts, limestone, plazaHeight, shade, stone, vermilion } from './LandmarkParts';
import { MODEL_DETAIL } from './ModelDetail';

function tiananmen(parts: LandmarkParts): void {
  const roof = 0xd89437;
  const wall = 0xa43e34;
  parts.box(0.99, 0.043, 0.62, 0, 0.13, 0, limestone);
  parts.box(0.97, 0.25, 0.58, 0, 0.275, 0, wall);
  parts.box(1, 0.044, 0.61, 0, 0.41, 0, 0xce6551);
  for (const facing of [-1, 1]) {
    for (const x of [-0.34, -0.18, 0, 0.18, 0.34]) {
      const radius = x === 0 ? 0.071 : 0.043;
      const arch = new THREE.Shape();
      arch.moveTo(-radius, 0);
      arch.lineTo(radius, 0);
      arch.lineTo(radius, 0.115);
      arch.absarc(0, 0.115, radius, 0, Math.PI);
      arch.closePath();
      parts.add(new THREE.ShapeGeometry(arch, 12 * MODEL_DETAIL).rotateY(facing < 0 ? Math.PI : 0)
        .translate(x, 0.151, facing * 0.292), 0x513239);
    }
  }
  parts.box(0.78, 0.21, 0.39, 0, 0.53, 0, 0x653c31);
  parts.box(0.89, 0.03, 0.53, 0, 0.632, 0, gold);
  for (const x of [-0.38, -0.25, -0.125, 0, 0.125, 0.25, 0.38]) {
    for (const z of [-0.217, 0.217]) parts.cylinder(0.016, 0.020, 0.18, x, 0.526, z, vermilion, 8);
  }
  parts.tiledRoof(0.96, 0.58, 0.644, 0.115, roof);
  parts.box(0.61, 0.14, 0.29, 0, 0.767, 0, vermilion);
  for (const facing of [-1, 1]) {
    for (const x of [-0.24, -0.12, 0, 0.12, 0.24]) {
      parts.box(0.079, 0.073, 0.014, x, 0.781, facing * 0.152, 0x57352d);
      parts.box(0.010, 0.073, 0.015, x, 0.781, facing * 0.158, 0xcf9761);
      parts.box(0.095, 0.012, 0.016, x, 0.819, facing * 0.160, gold);
    }
  }
  parts.box(0.78, 0.024, 0.45, 0, 0.832, 0, gold);
  parts.tiledRoof(0.80, 0.47, 0.844, 0.13, roof);
  parts.box(0.39, 0.027, 0.055, 0, 0.979, 0, gold);
}

function potalaPalace(parts: LandmarkParts): void {
  const white = 0xf2e3c8;
  const red = 0x963d36;
  parts.add(new THREE.CylinderGeometry(0.54, Math.SQRT1_2, 0.18, 4)
    .rotateY(Math.PI / 4).scale(1.01, 1, 0.91).translate(0, 0.20, 0), 0x8b7b69);
  parts.box(0.91, 0.22, 0.62, 0, 0.34, 0, white);
  parts.box(0.80, 0.24, 0.53, 0, 0.56, -0.04, white);
  parts.box(0.49, 0.22, 0.43, 0, 0.77, -0.07, red);
  parts.box(0.53, 0.041, 0.46, 0, 0.88, -0.07, 0x61332f);
  parts.box(0.38, 0.18, 0.32, 0, 0.948, -0.08, red);
  for (const x of [-0.335, -0.20, -0.067, 0.067, 0.20, 0.335]) {
    parts.box(0.041, 0.071, 0.012, x, 0.358, 0.313, shade);
    parts.box(0.038, 0.076, 0.012, x, 0.572, 0.227, shade);
    parts.box(0.056, 0.012, 0.017, x, 0.399, 0.317, 0x8d6e57);
    parts.box(0.048, 0.012, 0.018, x, 0.616, 0.231, 0x947761);
  }
  for (const x of [-0.177, -0.06, 0.06, 0.177]) {
    parts.box(0.042, 0.073, 0.012, x, 0.795, 0.147, 0x4b3434);
  }
  for (const x of [-0.125, 0.125]) {
    parts.box(0.193, 0.045, 0.33, x, 1.04, -0.08, gold);
    parts.box(0.119, 0.046, 0.22, x, 1.077, -0.08, 0xd3943b);
  }
  for (let step = 0; step < 5; step++) {
    const height = 0.031 * (step + 1);
    parts.box(0.20, height, 0.06, 0, plazaHeight + height / 2, 0.48 - step * 0.05, stone);
  }
}

function templeOfHeaven(parts: LandmarkParts): void {
  const blue = 0x2f5b98;
  const shadowBlue = 0x26477b;
  for (let tier = 0; tier < 3; tier++) {
    const radius = 0.47 - tier * 0.065;
    const level = plazaHeight + 0.067 * tier;
    parts.cylinder(radius, radius, 0.071, 0, level + 0.034, 0, limestone, 16);
    parts.cylinder(radius + 0.012, radius + 0.012, 0.018, 0, level + 0.069, 0, stone, 16);
    const posts = 6 * MODEL_DETAIL;
    const railRadius = radius - 0.014;
    for (let index = 1; index < posts; index++) {
      const angle = index * Math.PI * 2 / posts;
      parts.box(0.018, 0.047, 0.018, Math.sin(angle) * railRadius, level + 0.090, Math.cos(angle) * railRadius, limestone);
      if (index === posts - 1) continue;
      const chord = 2 * railRadius * Math.sin(Math.PI / posts);
      parts.add(new THREE.BoxGeometry(chord, 0.012, 0.010)
        .translate(0, level + 0.107, railRadius * Math.cos(Math.PI / posts))
        .rotateY(angle + Math.PI / posts), stone);
    }
    parts.box(0.11, 0.054, 0.061, 0, level + 0.027, radius + 0.021, limestone);
  }
  parts.cylinder(0.237, 0.237, 0.35, 0, 0.465, 0, 0x6e3631, 16);
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    parts.cylinder(0.024, 0.025, 0.31, Math.sin(angle) * 0.255, 0.47, Math.cos(angle) * 0.255, vermilion, 8);
    parts.add(new THREE.BoxGeometry(0.084, 0.044, 0.030).translate(0, 0.601, 0.251).rotateY(angle), shadowBlue);
    parts.add(new THREE.BoxGeometry(0.043, 0.028, 0.034).translate(0, 0.626, 0.267).rotateY(angle), gold);
  }
  for (const [radius, y] of [[0.43, 0.625], [0.345, 0.80], [0.255, 0.953]]) {
    parts.cylinder(radius * 0.95, radius * 0.95, 0.033, 0, y + 0.016, 0, gold, 16);
    parts.lathe([[radius * 0.57, 0], [radius, 0], [radius * 0.87, 0.013], [radius * 0.71, 0.042],
      [radius * 0.55, 0.076], [radius * 0.42, 0.107], [radius * 0.34, 0.14], [radius * 0.29, 0.172]], y + 0.025, blue);
    parts.cylinder(radius * 0.30, radius * 0.38, 0.05, 0, y + 0.181, 0, shadowBlue);
  }
  parts.sphere(0.049, 0, 1.17, 0, gold, 1.3);
}

function orientalPearl(parts: LandmarkParts): void {
  const silver = 0xd3e0ea;
  parts.cylinder(0.39, 0.43, 0.12, 0, 0.17, 0, 0xa9b9c9, 16);
  for (let index = 0; index < 3; index++) {
    const angle = index * Math.PI * 2 / 3;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    parts.beam(new THREE.Vector3(x * 0.365, 0.222, z * 0.365),
      new THREE.Vector3(x * 0.12, 0.728, z * 0.12), 0.046, silver);
  }
  parts.cylinder(0.069, 0.105, 1.25, 0, 0.83, 0, silver);
  const bands = [
    [0, 0.35, 4, 0xdce4eb],
    [0.35, 0.485, 2, 0xb54759],
    [0.485, 0.525, 1, 0x873947],
    [0.525, 1, 5, 0xb4c0cc],
  ] as const;
  for (const [radius, y] of [[0.248, 0.63], [0.182, 1.16], [0.082, 1.50]]) {
    for (const [start, end, segments, color] of bands) {
      const surface = new THREE.SphereGeometry(radius, 12 * MODEL_DETAIL, segments * MODEL_DETAIL / 2, 0, 2 * Math.PI,
        start * Math.PI, (end - start) * Math.PI);
      parts.add(surface.scale(1, 0.88, 1).translate(0, y, 0), color);
    }
    parts.add(new THREE.TorusGeometry(radius * 0.989, 0.004, 6, 12 * MODEL_DETAIL)
      .rotateX(Math.PI / 2).translate(0, y + radius * 0.107, 0), 0xc0c9d0);
  }
  parts.cylinder(0.011, 0.029, 0.24, 0, 1.69, 0, silver, 8);
  parts.cylinder(0.004, 0.011, 0.09, 0, 1.85, 0, 0xe4ebf0, 6);
}

function taipei101(parts: LandmarkParts): void {
  const glass = 0x418b83;
  const lightGlass = 0x64a49b;
  const mullion = 0x9ac4b2;
  const darkGlass = 0x285b62;
  parts.box(0.78, 0.052, 0.72, 0, 0.135, 0, stone);
  parts.box(0.63, 0.15, 0.62, 0, 0.227, 0, darkGlass);
  parts.squareFrustum(0.44, 0.59, 0.10, 0.350, glass);
  parts.box(0.55, 0.025, 0.55, 0, 0.305, 0, mullion);

  // 一层裙楼和四节上宽下窄的竹节形塔身。
  const sectionHeight = 0.196;
  for (let section = 0; section < 4; section++) {
    const size = 0.51 - section * 0.048;
    const y = 0.40 + section * sectionHeight;
    parts.squareFrustum(size, size * 0.79, sectionHeight, y + sectionHeight / 2, section % 2 === 0 ? glass : lightGlass);
    parts.box(size + 0.028, 0.022, size + 0.028, 0, y + sectionHeight - 0.008, 0, mullion);
    parts.box(size + 0.017, 0.013, size + 0.017, 0, y + sectionHeight + 0.005, 0, darkGlass);
    for (const side of [-1, 1]) {
      const edge = side * size * 0.45;
      parts.box(0.018, 0.052, 0.043, edge, y + 0.151, 0, darkGlass);
      parts.box(0.043, 0.052, 0.018, 0, y + 0.151, edge, darkGlass);
    }
    const lean = Math.atan2(size * 0.086, sectionHeight * 0.81);
    const length = Math.hypot(size * 0.086, sectionHeight * 0.81);
    for (let face = 0; face < 4; face++) {
      for (const offset of [-0.28, -0.14, 0.14, 0.28]) {
        parts.add(new THREE.PlaneGeometry(0.008, length).rotateX(lean)
          .translate(offset * size, y + sectionHeight * 0.535, size * 0.455).rotateY(face * Math.PI / 2), mullion);
      }
    }
  }

  parts.squareFrustum(0.19, 0.35, 0.099, 1.232, glass);
  parts.box(0.216, 0.026, 0.216, 0, 1.283, 0, mullion);
  parts.cylinder(0.010, 0.036, 0.172, 0, 1.370, 0, stone, 8);
}

function giantWildGoosePagoda(parts: LandmarkParts): void {
  const brick = 0xaf8662;
  const paleBrick = 0xc59f75;
  const cornice = 0x8b684e;
  parts.box(0.86, 0.061, 0.82, 0, 0.141, 0, stone);
  parts.box(0.74, 0.045, 0.72, 0, 0.19, 0, paleBrick);
  parts.box(0.22, 0.036, 0.099, 0, 0.128, 0.432, stone);
  let y = 0.2125;
  for (let floor = 0; floor < 5; floor++) {
    const size = 0.65 - floor * 0.073;
    const height = floor === 0 ? 0.235 : 0.152;
    parts.squareFrustum(size - 0.030, size, height, y + height / 2, brick);
    parts.box(size + 0.023, 0.021, size + 0.023, 0, y + height - 0.011, 0, cornice);
    parts.box(size + 0.034, 0.012, size + 0.034, 0, y + height - 0.003, 0, paleBrick);

    const opening = new THREE.Shape();
    const radius = floor === 0 ? 0.054 : 0.032;
    const archBase = floor === 0 ? 0.075 : 0.046;
    opening.moveTo(-radius, 0);
    opening.lineTo(radius, 0);
    opening.lineTo(radius, archBase);
    opening.absarc(0, archBase, radius, 0, Math.PI);
    opening.closePath();
    for (let side = 0; side < 4; side++) {
      parts.add(new THREE.ShapeGeometry(opening, 6 * MODEL_DETAIL)
        .translate(0, y + 0.020, size / 2 + 0.001)
        .rotateY(side * Math.PI / 2), 0x493a36);
      parts.add(new THREE.BoxGeometry(size * 0.79, 0.010, 0.012)
        .translate(0, y + height - 0.045, size / 2 - 0.006).rotateY(side * Math.PI / 2), paleBrick);
    }
    y += height;
  }
  parts.squareFrustum(0.095, 0.36, 0.082, y + 0.04, cornice);
  parts.sphere(0.030, 0, y + 0.088, 0, 0x725a48, 1.25);
}

function bankOfChinaTower(parts: LandmarkParts): void {
  const half = 0.272;
  const footing = 0.156;
  const brace = 0xc6dcdf;
  const vertical = new THREE.Vector3(0, 1, 0);
  parts.box(0.82, 0.049, 0.73, 0, 0.135, 0, 0xb2b8b2);
  parts.box(0.60, 0.040, 0.59, 0, 0.162, 0, shade);

  const shape = new THREE.Shape();
  shape.moveTo(-half, -half);
  shape.lineTo(half, -half);
  shape.lineTo(0, 0);
  shape.closePath();
  const shafts = [
    { left: 0.86, right: 0.98, peak: 1.17, glass: 0x558a9f },
    { left: 1.00, right: 1.13, peak: 1.30, glass: 0x3f748a },
    { left: 1.10, right: 1.22, peak: 1.36, glass: 0x528498 },
    { left: 1.26, right: 1.38, peak: 1.45, glass: 0x44798e },
  ];
  for (const [side, { left, right, peak, glass }] of shafts.entries()) {
    const angle = side * Math.PI / 2;
    const shaft = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const vertices = shaft.getAttribute('position');
    for (let index = 0; index < vertices.count; index++) {
      const x = vertices.getX(index);
      const outerFace = vertices.getZ(index) > half / 2;
      const roof = outerFace ? (x < 0 ? left : right) : peak;
      vertices.setY(index, vertices.getY(index) > 0.5 ? roof : footing);
    }
    shaft.computeVertexNormals();
    parts.add(shaft.rotateY(angle), glass);

    const vertex = (x: number, y: number, z = half + 0.006) =>
      new THREE.Vector3(x, y, z).applyAxisAngle(vertical, angle);
    for (const [x, top] of [[-half, left], [half, right]]) {
      parts.beam(vertex(x, footing), vertex(x, top), 0.011, brace);
      parts.beam(vertex(x, top), vertex(0, peak, 0), 0.010, brace);
    }
    parts.beam(vertex(-half, left), vertex(half, right), 0.011, brace);
    for (let y = 0.192; y + 0.26 < left; y += 0.26) {
      parts.beam(vertex(-half, y), vertex(half, y + 0.26), 0.011, brace);
      parts.beam(vertex(half, y), vertex(-half, y + 0.26), 0.011, brace);
      parts.add(new THREE.PlaneGeometry(half * 1.88, 0.005).translate(0, y + 0.13, half + 0.003).rotateY(angle), 0x709aa3);
    }
  }
  parts.cylinder(0.008, 0.010, 0.116, 0, 1.493, 0, brace, 6);
  parts.cylinder(0.007, 0.009, 0.100, -0.084, 1.449, 0.024, brace, 6);
}

function yanjiaoPhoenixInternational(parts: LandmarkParts): void {
  const cream = 0xded0b9;
  const brick = 0x9c5645;
  const frame = 0xe4ded2;
  const glass = 0x6e939e;
  const glassShadow = 0x47606d;
  const towerZ = -0.114;
  const front = towerZ + 0.196;
  const wingX = 0.230;
  const ground = 0.144;
  const floorHeight = 0.214;
  const floorCount = 5;
  const towerHeight = floorHeight * floorCount;
  const roof = ground + towerHeight;

  parts.box(0.98, 0.022, 0.98, 0, 0.12, 0, 0x738665);
  parts.box(0.34, 0.016, 0.418, 0, 0.135, 0.293, 0xc7baaa);
  parts.box(0.625, towerHeight, 0.392, 0, ground + towerHeight / 2, towerZ, cream);
  parts.box(0.629, 0.271, 0.397, 0, ground + 0.136, towerZ, brick);
  parts.box(0.629, 0.156, 0.397, 0, roof - 0.156, towerZ, brick);
  parts.box(0.638, 0.030, 0.409, 0, roof + 0.007, towerZ, frame);
  parts.box(0.275, 0.045, 0.17, -0.085, roof + 0.036, towerZ, 0xbdb8ac);

  // 浅色飘窗竖向成列，红褐色外墙分段从窗列之间露出。
  for (const x of [-0.225, -0.075, 0.121]) {
    parts.box(0.104, towerHeight - 0.048, 0.050, x, ground + towerHeight / 2, front + 0.019, frame);
  }
  parts.box(0.076, towerHeight - 0.048, 0.027, wingX, ground + towerHeight / 2, front + 0.007, 0xa2aaa3);
  for (let floor = 0; floor < floorCount; floor++) {
    const y = ground + (floor + 0.5) * floorHeight;
    for (const x of [-0.225, -0.075, 0.121]) {
      parts.box(0.084, 0.122, 0.032, x, y, front + 0.040, floor % 3 === 0 ? glassShadow : glass);
      parts.box(0.011, 0.122, 0.008, x, y, front + 0.059, frame);
      parts.box(0.083, 0.008, 0.010, x, y - 0.035, front + 0.060, frame);
      parts.box(0.111, 0.024, 0.074, x, y - 0.073, front + 0.029, frame);
    }
    for (const x of [-0.151, 0.024, wingX]) {
      parts.box(0.057, 0.096, 0.018, x, y, front + 0.015, glassShadow);
    }
    parts.box(0.089, 0.016, 0.045, wingX, y - 0.067, front + 0.025, frame);
    parts.box(0.079, 0.010, 0.009, wingX, y - 0.040, front + 0.049, shade);
    for (const post of [-0.034, 0, 0.034]) {
      parts.box(0.007, 0.032, 0.008, wingX + post, y - 0.054, front + 0.049, shade);
    }
    for (const side of [-1, 1]) {
      parts.box(0.009, 0.102, 0.085, side * 0.317, y, towerZ - 0.065, glassShadow);
      parts.box(0.080, 0.102, 0.014, side * 0.16, y, towerZ - 0.200, glass);
    }
  }

  for (const x of [-0.384, 0.384]) {
    for (const z of [0.058, 0.254, 0.412]) parts.sphere(0.049, x, 0.179, z, 0x678452, 1.12);
  }
}

export const dragonTownLandmarks = {
  tiananmen, potalaPalace, templeOfHeaven, orientalPearl,
  taipei101, giantWildGoosePagoda, bankOfChinaTower, yanjiaoPhoenixInternational,
};
