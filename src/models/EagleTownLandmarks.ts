import * as THREE from 'three';
import { gold, type LandmarkParts, limestone, plazaHeight, shade, stone } from './LandmarkParts';
import { MODEL_DETAIL } from './ModelDetail';

function empireStateBuilding(parts: LandmarkParts): void {
  const facade = 0xbcae96;
  const windows = 0x566774;
  parts.box(0.83, 0.17, 0.71, 0, 0.195, 0, stone);
  parts.box(0.64, 0.72, 0.56, 0, 0.61, 0, facade);
  parts.box(0.49, 0.50, 0.45, 0, 1.11, 0, facade);
  parts.box(0.34, 0.17, 0.31, 0, 1.445, 0, stone);
  parts.box(0.22, 0.14, 0.22, 0, 1.60, 0, limestone);
  parts.cylinder(0.005, 0.036, 0.29, 0, 1.80, 0, 0xb1b2aa, 8);
  for (const sign of [-1, 1]) {
    for (const x of [-0.234, -0.12, 0, 0.12, 0.234]) {
      parts.box(0.04, 0.64, 0.014, x, 0.614, sign * 0.282, windows);
    }
    for (const offset of [-0.145, 0, 0.145]) {
      parts.box(0.041, 0.38, 0.014, offset, 1.136, sign * 0.230, windows);
      parts.box(0.014, 0.64, 0.039, sign * 0.322, 0.614, offset, windows);
      parts.box(0.014, 0.38, 0.039, sign * 0.249, 1.136, offset, windows);
    }
    for (let row = 0; row < 12; row++) {
      const y = 0.385 + 0.094 * row;
      parts.box(0.59, 0.014, 0.027, 0, y, sign * 0.283, stone);
      parts.box(0.027, 0.014, 0.51, sign * 0.324, y, 0, stone);
      if (row < 7) {
        parts.box(0.56, 0.008, 0.019, 0, y + 0.027, sign * 0.282, limestone);
        parts.box(0.019, 0.008, 0.48, sign * 0.322, y + 0.027, 0, limestone);
      }
    }
  }
  parts.box(0.53, 0.037, 0.49, 0, 1.346, 0, limestone);
  parts.box(0.38, 0.032, 0.36, 0, 1.503, 0, limestone);
}

function statueOfLiberty(parts: LandmarkParts): void {
  const copper = 0x589c83;
  const brightCopper = 0x78b6a0;
  parts.box(0.72, 0.084, 0.72, 0, 0.153, 0, stone);
  parts.box(0.60, 0.076, 0.60, 0, 0.23, 0, limestone);
  parts.box(0.44, 0.38, 0.43, 0, 0.453, 0, 0xb4a188);
  parts.box(0.52, 0.063, 0.50, 0, 0.66, 0, limestone);
  parts.box(0.468, 0.024, 0.455, 0, 0.617, 0, stone);
  parts.box(0.124, 0.147, 0.014, 0, 0.434, 0.219, shade);
  parts.cylinder(0.108, 0.183, 0.42, 0, 0.899, 0, copper, 9);
  parts.cylinder(0.116, 0.103, 0.16, 0, 1.12, 0, copper, 9);
  parts.beam(new THREE.Vector3(0.05, 1.16, 0.08), new THREE.Vector3(-0.11, 0.75, 0.13), 0.027, brightCopper);
  for (const x of [-0.12, -0.065, 0.035, 0.105]) {
    parts.beam(new THREE.Vector3(x * 0.53, 1.078, 0.095),
      new THREE.Vector3(x, 0.701, Math.sqrt(0.179 ** 2 - x ** 2)), 0.01, x < 0 ? brightCopper : 0x4b8773);
  }
  parts.sphere(0.081, 0, 1.276, 0.022, copper, 1.17);
  parts.box(0.052, 0.042, 0.045, 0, 1.272, 0.095, brightCopper);
  parts.cylinder(0.093, 0.093, 0.038, 0, 1.322, 0.019, brightCopper);
  for (let ray = -3; ray <= 3; ray++) {
    const angle = ray * Math.PI / 7;
    const x = Math.sin(angle);
    const y = Math.cos(angle);
    parts.beam(new THREE.Vector3(x * 0.072, 1.31 + y * 0.044, 0.019),
      new THREE.Vector3(x * 0.184, 1.31 + y * 0.146, 0.011), 0.012, brightCopper);
  }
  parts.beam(new THREE.Vector3(-0.08, 1.13, 0), new THREE.Vector3(-0.216, 1.49, 0.037), 0.041, copper);
  parts.cylinder(0.050, 0.024, 0.12, -0.216, 1.54, 0.037, brightCopper, 8);
  parts.sphere(0.046, -0.216, 1.633, 0.037, gold, 1.41);
  parts.beam(new THREE.Vector3(0.083, 1.136, 0.012), new THREE.Vector3(0.151, 1.011, 0.117), 0.047, copper);
  parts.add(new THREE.BoxGeometry(0.125, 0.22, 0.045).rotateZ(-0.23).translate(0.125, 1.052, 0.135), brightCopper);
}

function capitol(parts: LandmarkParts): void {
  const dome = 0xc0cdd1;
  parts.box(0.98, 0.055, 0.68, 0, 0.14, 0, stone);
  parts.box(0.94, 0.29, 0.50, 0, 0.305, 0, limestone);
  parts.box(0.99, 0.042, 0.56, 0, 0.463, 0, 0xf5eddb);
  parts.box(0.51, 0.34, 0.35, 0, 0.337, 0.15, limestone);
  parts.box(0.51, 0.068, 0.25, 0, 0.17, 0.359, 0xf5eddb);
  parts.box(0.43, 0.18, 0.017, 0, 0.30, 0.329, shade);
  for (const x of [-0.213, -0.106, 0, 0.106, 0.213]) {
    parts.flutedColumn(0.020, 0.022, 0.275, x, 0.328, 0.36, 0xf8eed9);
  }
  for (const x of [-0.43, -0.33, 0.33, 0.43]) {
    parts.box(0.043, 0.111, 0.016, x, 0.31, 0.253, shade);
  }
  parts.cylinder(0.242, 0.271, 0.08, 0, 0.503, 0, stone, 16);
  parts.cylinder(0.219, 0.232, 0.19, 0, 0.615, 0, limestone, 16);
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    parts.add(new THREE.BoxGeometry(0.037, 0.09, 0.016).rotateY(angle)
      .translate(Math.sin(angle) * 0.226, 0.62, Math.cos(angle) * 0.226), shade);
  }
  parts.cylinder(0.245, 0.245, 0.038, 0, 0.71, 0, 0xf5eddb, 16);
  parts.lathe([[0.242, 0], [0.240, 0.035], [0.234, 0.072], [0.221, 0.113], [0.203, 0.147],
    [0.178, 0.180], [0.148, 0.208], [0.116, 0.229], [0.083, 0.244], [0.055, 0.252], [0.04, 0.253]], 0.73, dome);
  parts.cylinder(0.047, 0.052, 0.094, 0, 1.022, 0, limestone);
  parts.sphere(0.031, 0, 1.092, 0, stone, 1.3);
}

function whiteHouse(parts: LandmarkParts): void {
  const white = 0xf4ecdb;
  const slate = 0x546671;
  parts.box(0.98, 0.025, 0.97, 0, 0.119, 0, 0x7c9667);
  parts.box(0.94, 0.052, 0.56, 0, 0.15, 0, stone);
  parts.box(0.88, 0.38, 0.47, 0, 0.36, 0, white);
  parts.box(0.94, 0.037, 0.52, 0, 0.548, 0, white);
  parts.hipRoof(0.91, 0.50, 0.564, 0.096, slate);
  for (const x of [-0.30, 0.30]) parts.box(0.09, 0.11, 0.083, x, 0.64, -0.086, white);
  for (const x of [-0.358, -0.243, -0.112, 0, 0.112, 0.243, 0.358]) {
    parts.box(0.049, 0.076, 0.015, x, 0.43, 0.237, shade);
    parts.box(0.049, 0.089, 0.015, x, 0.284, 0.237, shade);
  }
  parts.box(0.46, 0.04, 0.32, 0, 0.174, 0.30, white);
  for (const x of [-0.182, -0.06, 0.06, 0.182]) {
    parts.flutedColumn(0.020, 0.023, 0.337, x, 0.353, 0.386, white);
    parts.box(0.052, 0.018, 0.052, x, 0.191, 0.386, stone);
    parts.box(0.047, 0.018, 0.049, x, 0.512, 0.386, white);
  }
  parts.box(0.46, 0.036, 0.26, 0, 0.527, 0.312, white);
  const pediment = new THREE.Shape();
  pediment.moveTo(-0.236, 0);
  pediment.lineTo(0.236, 0);
  pediment.lineTo(0, 0.13);
  pediment.closePath();
  parts.add(new THREE.ExtrudeGeometry(pediment, { depth: 0.25, bevelEnabled: false })
    .translate(0, 0.544, 0.193), white);
  parts.box(0.18, 0.025, 0.074, 0, 0.143, 0.477, stone);
}

function pentagon(parts: LandmarkParts): void {
  const heightScale = 3.375;
  const windowsPerSide = 6;
  const pentagonalPath = (path: THREE.Path, radius: number) => {
    for (let corner = 0; corner < 5; corner++) {
      const angle = corner * Math.PI * 2 / 5 + Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (corner === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
  };

  for (let ring = 0; ring < 5; ring++) {
    const radius = 0.504 - ring * 0.076;
    const outline = new THREE.Shape();
    pentagonalPath(outline, radius);
    const courtyard = new THREE.Path();
    pentagonalPath(courtyard, radius - 0.054);
    outline.holes.push(courtyard);
    const height = (0.113 - ring * 0.007) * heightScale;
    parts.add(new THREE.ExtrudeGeometry(outline, { depth: height, bevelEnabled: false })
      .rotateX(-Math.PI / 2), ring % 2 === 0 ? 0xc4c4b4 : 0xaaa998);
    // The five straight facades stay legible as the roof rings step inward.
    for (let side = 0; side < 5; side++) {
      const yaw = side * Math.PI * 2 / 5;
      const apothem = radius * Math.cos(Math.PI / 5);
      const length = radius * 2 * Math.sin(Math.PI / 5);
      parts.add(new THREE.BoxGeometry(length * 0.89, 0.006 * heightScale, 0.010)
        .translate(0, height * 0.78, apothem + 0.001).rotateY(yaw), 0x8a8f85);
      if (ring !== 0) continue;
      const windowSpacing = length / (windowsPerSide + 2);
      for (let column = 0; column < windowsPerSide; column++) {
        const x = (column - (windowsPerSide - 1) / 2) * windowSpacing;
        for (const level of [0.27, 0.55]) {
          parts.add(new THREE.BoxGeometry(windowSpacing * 0.63, height * 0.15, 0.010)
            .translate(x, height * level, apothem + 0.003).rotateY(yaw), shade);
        }
      }
    }
  }
  parts.add(new THREE.CylinderGeometry(0.123, 0.123, 0.023, 5).translate(0, 0.0115, 0), 0x758964);
  for (let corner = 0; corner < 5; corner++) {
    const angle = corner * Math.PI * 2 / 5;
    parts.sphere(0.024, Math.cos(angle) * 0.073, 0.0385, Math.sin(angle) * 0.073, 0x536c4e);
  }
}

function washingtonMonument(parts: LandmarkParts): void {
  const marble = 0xede8dd;
  const lowerMarble = 0xcec1aa;
  parts.box(0.98, 0.022, 0.98, 0, 0.12, 0, 0x818d70);
  parts.cylinder(0.375, 0.375, 0.033, 0, 0.147, 0, stone, 20);
  parts.cylinder(0.303, 0.303, 0.021, 0, 0.172, 0, marble, 20);
  parts.squareFrustum(0.177, 0.206, 0.421, 0.391, lowerMarble);
  parts.squareFrustum(0.127, 0.177, 0.943, 1.073, marble);
  parts.squareFrustum(0, 0.127, 0.169, 1.629, 0xf6efe0);
  parts.box(0.033, 0.067, 0.012, 0, 0.218, 0.100, 0x665d53);
  for (const direction of [-1, 1]) {
    parts.box(0.028, 0.011, 0.002, 0, 1.521, direction * 0.065, 0x827c70);
    parts.box(0.002, 0.011, 0.028, direction * 0.065, 1.521, 0, 0x827c70);
  }
  for (let index = 0; index < 10; index++) {
    const angle = index * Math.PI * 2 / 10;
    const x = Math.sin(angle) * 0.324;
    const z = Math.cos(angle) * 0.324;
    parts.cylinder(0.006, 0.006, 0.118, x, 0.220, z, marble, 5);
    parts.box(0.037, 0.024, 0.010, x + 0.014, 0.268, z, 0x985951);
  }
}

function lincolnMemorial(parts: LandmarkParts): void {
  const marble = 0xeee7d8;
  const frieze = 0xd5cbbb;
  const back = -0.096;
  parts.box(0.98, 0.035, 0.72, 0, 0.128, -0.009, stone);
  parts.box(0.94, 0.055, 0.575, 0, 0.164, back, frieze);
  parts.box(0.90, 0.043, 0.54, 0, 0.207, back, marble);
  for (let step = 0; step < 4; step++) {
    const height = 0.022 * (step + 1);
    parts.box(0.715, height, 0.074, 0, plazaHeight + height / 2, 0.467 - step * 0.066, frieze);
  }

  // 内室与门廊保持明暗反差，入口处露出坐像。
  parts.box(0.70, 0.25, 0.33, 0, 0.351, back - 0.035, 0x999183);
  parts.box(0.22, 0.172, 0.013, 0, 0.329, back + 0.132, 0x4c4d49);
  parts.box(0.112, 0.043, 0.054, 0, 0.253, back + 0.151, frieze);
  parts.box(0.059, 0.085, 0.047, 0, 0.305, back + 0.154, marble);
  parts.box(0.076, 0.027, 0.055, 0, 0.283, back + 0.177, marble);
  parts.sphere(0.022, 0, 0.36, back + 0.155, marble, 1.2);

  const addColumn = (x: number, z: number) => {
    parts.flutedColumn(0.010, 0.014, 0.246, x, 0.348, z, marble);
    parts.cylinder(0.018, 0.012, 0.014, x, 0.467, z, marble, 7);
    parts.box(0.034, 0.015, 0.034, x, 0.474, z, frieze);
    parts.box(0.034, 0.010, 0.034, x, 0.225, z, frieze);
  };
  for (const z of [back + 0.232, back - 0.232]) {
    for (let column = 0; column < 8; column++) addColumn(-0.394 + column * 0.1126, z);
  }
  for (const x of [-0.394, 0.394]) {
    for (let column = 1; column < 11; column++) addColumn(x, back - 0.232 + 0.464 * column / 11);
  }

  parts.box(0.927, 0.061, 0.557, 0, 0.512, back, marble);
  for (const side of [-1, 1]) {
    for (let index = 0; index < 4 * MODEL_DETAIL; index++) {
      const u = (index + 0.5) / (4 * MODEL_DETAIL) - 0.5;
      parts.box(0.023, 0.014, 0.013, 0.894 * u, 0.535, back + side * 0.279, frieze);
      parts.box(0.013, 0.014, 0.019, side * 0.464, 0.535, back + 0.53 * u, frieze);
    }
  }
  parts.box(0.950, 0.027, 0.580, 0, 0.558, back, frieze);
  parts.box(0.806, 0.057, 0.468, 0, 0.599, back, marble);
  parts.box(0.831, 0.018, 0.488, 0, 0.633, back, frieze);
}

function metropolisSuperman(parts: LandmarkParts): void {
  const blue = 0x326a9e;
  const red = 0xb93636;
  const skin = 0xd29a6d;
  const hair = 0x303237;
  parts.box(0.77, 0.040, 0.64, 0, 0.13, 0, stone);
  parts.box(0.59, 0.253, 0.47, 0, 0.276, 0, 0x8c8583);
  parts.box(0.65, 0.047, 0.54, 0, 0.422, 0, 0xbeaca1);
  parts.box(0.221, 0.076, 0.015, 0, 0.288, 0.238, 0x665851);

  const cape = new THREE.Shape();
  cape.moveTo(-0.153, 1.123);
  cape.lineTo(0.153, 1.123);
  cape.quadraticCurveTo(0.185, 0.77, 0.272, 0.513);
  cape.quadraticCurveTo(0.146, 0.498, 0.07, 0.473);
  cape.quadraticCurveTo(-0.076, 0.505, -0.244, 0.520);
  cape.quadraticCurveTo(-0.192, 0.77, -0.153, 1.123);
  cape.closePath();
  parts.add(new THREE.ExtrudeGeometry(cape, { depth: 0.041, curveSegments: 6 * MODEL_DETAIL, bevelEnabled: false })
    .rotateX(0.144).translate(0, 0.020, -0.247), 0xa33336);
  for (const x of [-0.115, 0.101]) {
    parts.beam(new THREE.Vector3(x, 0.54, -0.159), new THREE.Vector3(x * 0.62, 1.06, -0.109), 0.018, red);
  }

  parts.add(new THREE.SphereGeometry(1, 12 * MODEL_DETAIL, 8).scale(0.180, 0.194, 0.101).translate(0, 1.014, 0.009), blue);
  parts.add(new THREE.SphereGeometry(1, 10 * MODEL_DETAIL, 7).scale(0.126, 0.090, 0.085).translate(0, 0.842, 0.010), red);
  parts.box(0.224, 0.024, 0.165, 0, 0.893, 0.009, gold);
  for (const side of [-1, 1]) {
    const x = side * 0.110;
    parts.beam(new THREE.Vector3(side * 0.071, 0.843, 0.014), new THREE.Vector3(x, 0.626, 0.007), 0.056, blue);
    parts.beam(new THREE.Vector3(x, 0.642, 0.005), new THREE.Vector3(x * 1.10, 0.475, 0.002), 0.044, red);
    parts.box(0.099, 0.043, 0.154, x * 1.10, 0.463, 0.038, red);
    const elbow = new THREE.Vector3(side * 0.247, 0.990, 0.016);
    const fist = new THREE.Vector3(side * 0.133, 0.894, 0.060);
    parts.beam(new THREE.Vector3(side * 0.145, 1.117, 0), elbow, 0.048, blue);
    parts.beam(elbow, fist, 0.037, blue);
    parts.sphere(0.037, fist.x, fist.y, fist.z, skin, 0.8);
  }

  parts.cylinder(0.044, 0.050, 0.073, 0, 1.202, 0.006, skin, 8);
  parts.sphere(0.073, 0, 1.280, 0.023, skin, 1.20);
  parts.sphere(0.074, 0, 1.318, 0.006, hair, 0.72);
  parts.box(0.028, 0.032, 0.033, 0.022, 1.293, 0.054, hair);

  const shield = new THREE.Shape();
  shield.moveTo(-0.071, 0.026);
  shield.lineTo(0.071, 0.026);
  shield.lineTo(0.078, -0.001);
  shield.lineTo(0, -0.071);
  shield.lineTo(-0.078, -0.001);
  shield.closePath();
  parts.add(new THREE.ShapeGeometry(shield).translate(0, 1.067, 0.104), red);
  parts.add(new THREE.ShapeGeometry(shield).scale(0.73, 0.71, 1).translate(0, 1.067, 0.105), gold);
  for (const [w, x, y] of [[0.058, 0, 1.071], [0.047, -0.004, 1.054], [0.037, 0.003, 1.040]]) {
    parts.box(w, 0.009, 0.007, x, y, 0.108, red);
  }
}

export const eagleTownLandmarks = {
  empireStateBuilding, statueOfLiberty, capitol, whiteHouse,
  pentagon, washingtonMonument, lincolnMemorial, metropolisSuperman,
};
