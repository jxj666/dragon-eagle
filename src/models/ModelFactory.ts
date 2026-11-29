// ============ 可爱低多边形模型工厂 ============
// 全部模型由基础几何体程序化拼装，无需外部美术资源。

import * as THREE from 'three';

const SHADOW = true;

function mat(color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true, ...extra });
}

function mesh(geo: THREE.BufferGeometry, material: THREE.MeshStandardMaterial, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = SHADOW;
  m.receiveShadow = SHADOW;
  return m;
}

function eyes(parent: THREE.Group, size = 0.06, y = 0, z = 0.32, spread = 0.16): void {
  const white = mat(0xffffff);
  const pupil = mat(0x222222);
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(size, 10, 8), white, s * spread, y, z);
    const p = mesh(new THREE.SphereGeometry(size * 0.55, 8, 6), pupil, s * spread * 0.98, y, z + size * 0.55);
    e.castShadow = false; p.castShadow = false;
    parent.add(e, p);
  }
}

function cheek(parent: THREE.Group, color = 0xff9e9e, y = -0.08, z = 0.26, spread = 0.2, size = 0.045): void {
  const c = mat(color);
  for (const s of [-1, 1]) {
    const m = mesh(new THREE.SphereGeometry(size, 8, 6), c, s * spread, y, z);
    m.castShadow = false;
    parent.add(m);
  }
}

// ---------- 小龙 ----------
export function buildLong(teamColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(teamColor), 0, 0.45, 0);
  body.scale.set(1, 0.85, 1.35);
  const belly = mesh(new THREE.SphereGeometry(0.34, 10, 8), mat(0xfff3c4), 0, 0.26, 0.22);
  belly.scale.set(1.05, 0.8, 1.1);
  const head = mesh(new THREE.SphereGeometry(0.3, 12, 10), mat(teamColor), 0, 0.95, 0.72);
  head.scale.set(1, 0.9, 1);
  const snout = mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(0xffe08a), 0, 0.88, 1.0);
  const hornL = mesh(new THREE.ConeGeometry(0.07, 0.22, 6), mat(0xffffff), -0.13, 1.24, 0.72);
  hornL.rotation.z = 0.5;
  const hornR = hornL.clone();
  hornR.position.x = 0.13;
  hornR.rotation.z = -0.5;
  const wingL = mesh(new THREE.ConeGeometry(0.28, 0.75, 6), mat(teamColor), -0.62, 0.72, 0.05);
  wingL.rotation.set(0.15, 0, -0.9);
  const wingR = wingL.clone();
  wingR.position.x = 0.62;
  wingR.rotation.z = 0.9;
  const tail = mesh(new THREE.ConeGeometry(0.13, 0.6, 6), mat(teamColor), 0, 0.42, -0.95);
  tail.rotation.x = Math.PI / 2.4;
  const feet = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0xf4a261), -0.18, 0.02, 0.14);
  const feet2 = feet.clone(); feet2.position.x = 0.18;

  g.add(body, belly, head, snout, hornL, hornR, wingL, wingR, tail, feet, feet2);
  eyes(g, 0.06, 1.0, 0.86, 0.11);
  cheek(g, 0xff9e9e, 0.9, 0.8, 0.16, 0.035);
  return g;
}

// ---------- 雄鹰 ----------
export function buildEagle(teamColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.42, 12, 10), mat(0xf8f9fa), 0, 0.4, 0);
  body.scale.set(1, 0.8, 1.25);
  const head = mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(0xf8f9fa), 0, 0.78, 0.5);
  const beak = mesh(new THREE.ConeGeometry(0.09, 0.3, 6), mat(0xf4a261), 0, 0.76, 0.78);
  beak.rotation.x = Math.PI / 2;
  const wingL = mesh(new THREE.BoxGeometry(0.28, 0.06, 1.15), mat(0xadb5bd), -0.5, 0.62, -0.15);
  wingL.rotation.z = -0.18;
  const wingR = wingL.clone();
  wingR.position.x = 0.5;
  wingR.rotation.z = 0.18;
  const tail = mesh(new THREE.ConeGeometry(0.16, 0.5, 6), mat(0xadb5bd), 0, 0.42, -0.78);
  tail.rotation.x = Math.PI / 2.4;
  const feet = mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xf4a261), -0.15, 0.03, 0.1);
  const feet2 = feet.clone(); feet2.position.x = 0.15;

  g.add(body, head, beak, wingL, wingR, tail, feet, feet2);
  eyes(g, 0.055, 0.82, 0.58, 0.1);
  return g;
}

// ---------- 列兵（持枪，圆滚滚，以格子中心为对称轴） ----------
// bodyColor：主体色（淡绿，与棋盘同色）；accentColor：阵营色点缀
export function buildRifleman(bodyColor: number, accentColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(bodyColor), 0, 0.34, 0);
  body.scale.set(1, 1.15, 0.85);
  const head = mesh(new THREE.SphereGeometry(0.2, 12, 10), mat(0xffe0b2), 0, 0.72, 0);
  const helmet = mesh(new THREE.SphereGeometry(0.23, 12, 10), mat(accentColor), 0, 0.79, -0.02);
  helmet.scale.y = 0.72;
  // 阵营色腰带环
  const belt = mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.09, 14), mat(accentColor), 0, 0.3, 0);
  belt.scale.set(1, 1, 0.87);
  // 左右护肩（阵营色小球）
  const pauldronL = mesh(new THREE.SphereGeometry(0.085, 10, 8), mat(accentColor), -0.27, 0.56, 0);
  const pauldronR = pauldronL.clone(); pauldronR.position.x = 0.27;

  // 长枪（斜持）：枪杆 + 枪口
  const gunGroup = new THREE.Group();
  const barrel = mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.0, 8), mat(0x5c4b3b), 0, 0, 0);
  const muzzle = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.16, 8), mat(0x3d3d3d), 0, 0.58, 0);
  const stock = mesh(new THREE.BoxGeometry(0.08, 0.3, 0.05), mat(0x6b4f2a), 0, -0.42, 0);
  gunGroup.add(barrel, muzzle, stock);
  // 斜挎在身体右侧：向右上倾斜
  gunGroup.position.set(0.32, 0.52, 0.12);
  gunGroup.rotation.z = -0.35;
  gunGroup.rotation.x = 0.12;

  const feet = mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0x8d99ae), -0.1, 0.03, 0);
  const feet2 = feet.clone(); feet2.position.x = 0.1;

  g.add(body, head, helmet, belt, pauldronL, pauldronR, gunGroup, feet, feet2);
  eyes(g, 0.05, 0.74, 0.17, 0.08);
  cheek(g, 0xff9e9e, 0.68, 0.15, 0.12, 0.03);
  return g;
}

// ---------- 坦克（可爱低多边形） ----------
export function buildTank(bodyColor: number, accentColor: number): THREE.Group {
  const g = new THREE.Group();

  // 履带（左右两条，深灰）
  const trackMat = mat(0x4a4e57);
  for (const side of [-1, 1]) {
    const track = mesh(new THREE.BoxGeometry(0.26, 0.24, 1.0), trackMat, side * 0.38, 0.14, 0);
    g.add(track);
    // 负重轮
    for (const z of [-0.3, 0, 0.3]) {
      const wheel = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10), mat(0x6c7078), side * 0.38, 0.14, z);
      wheel.rotation.z = Math.PI / 2;
      g.add(wheel);
    }
  }

  // 车身（淡绿）
  const hull = mesh(new THREE.BoxGeometry(0.9, 0.3, 1.0), mat(bodyColor), 0, 0.38, 0);
  hull.geometry.translate(0, 0, 0);
  g.add(hull);
  // 车身后部（略高）
  const rear = mesh(new THREE.BoxGeometry(0.9, 0.18, 0.35), mat(bodyColor), 0, 0.56, -0.32);
  g.add(rear);

  // 炮塔（圆柱，淡绿 + 阵营色描边环）
  const turret = mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.24, 12), mat(bodyColor), 0, 0.66, 0.04);
  g.add(turret);
  const turretRing = mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.06, 12), mat(accentColor), 0, 0.55, 0.04);
  g.add(turretRing);

  // 炮管（朝前 +z）
  const gun = mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.8, 10), mat(0x3d3d3d), 0, 0.66, 0.45);
  gun.rotation.x = Math.PI / 2;
  g.add(gun);
  const muzzle = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 10), mat(0x2b2b2b), 0, 0.66, 0.88);
  muzzle.rotation.x = Math.PI / 2;
  g.add(muzzle);

  // 阵营色小旗（天线）
  const antenna = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), mat(0x343a40), -0.18, 0.95, -0.1);
  g.add(antenna);
  const flag = mesh(new THREE.BoxGeometry(0.18, 0.1, 0.02), mat(accentColor), -0.08, 1.12, -0.1);
  g.add(flag);

  // 大眼睛（可爱风格）
  const eyeL = mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(0xffffff), -0.13, 0.5, 0.42);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.13;
  const pupilL = mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(0x222222), -0.13, 0.5, 0.48);
  const pupilR = pupilL.clone(); pupilR.position.x = 0.13;
  g.add(eyeL, eyeR, pupilL, pupilR);

  return g;
}

// ---------- 弓手 ----------
export function buildArcher(teamColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.3, 12, 10), mat(teamColor), 0, 0.36, 0);
  body.scale.set(1, 1.1, 0.85);
  const head = mesh(new THREE.SphereGeometry(0.19, 12, 10), mat(0xffe0b2), 0, 0.72, 0);
  const cap = mesh(new THREE.ConeGeometry(0.2, 0.16, 8), mat(0x6a4c93), 0, 0.9, 0);
  const bow = new THREE.Group();
  const bowArc = mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 16, Math.PI), mat(0x8b5e3c), 0.32, 0.44, 0.3);
  bowArc.rotation.y = Math.PI / 2;
  bowArc.rotation.z = Math.PI;
  const bowString = mesh(new THREE.BoxGeometry(0.015, 0.44, 0.015), mat(0xf8f9fa), 0.32, 0.44, 0.3);
  bow.add(bowArc, bowString);
  const quiver = mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8), mat(0x6a4c93), -0.24, 0.42, -0.2);
  const feet = mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0x8d99ae), -0.09, 0.03, 0);
  const feet2 = feet.clone(); feet2.position.x = 0.09;

  g.add(body, head, cap, bow, quiver, feet, feet2);
  eyes(g, 0.05, 0.74, 0.16, 0.08);
  return g;
}

// ---------- 石魔 ----------
export function buildGolem(teamColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(teamColor), 0, 0.5, 0);
  body.scale.set(1, 1.2, 0.9);
  const head = mesh(new THREE.SphereGeometry(0.24, 10, 8), mat(teamColor), 0, 1.0, 0);
  head.scale.set(1, 0.85, 1);
  const crack = mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), mat(0x343a40), 0.1, 0.95, 0.2);
  crack.rotation.z = 0.6;
  const armL = mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(teamColor), -0.55, 0.45, 0.1);
  armL.scale.set(1, 1.4, 1);
  const armR = armL.clone(); armR.position.x = 0.55;
  const feet = mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x495057), -0.16, 0.04, 0);
  const feet2 = feet.clone(); feet2.position.x = 0.16;

  g.add(body, head, crack, armL, armR, feet, feet2);
  eyes(g, 0.05, 1.02, 0.17, 0.09);
  return g;
}

// ---------- 装饰物 ----------
export function buildTree(): THREE.Group {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.6, 6), mat(0x8b5e3c), 0, 0.3, 0);
  const crown = mesh(new THREE.SphereGeometry(0.32, 8, 6), mat(0x58c46c), 0, 0.75, 0);
  crown.scale.set(1, 0.9, 1);
  const crown2 = crown.clone(); crown2.position.set(0.18, 0.62, 0.1); crown2.scale.set(0.7, 0.7, 0.7);
  g.add(trunk, crown, crown2);
  return g;
}

export function buildRock(): THREE.Group {
  const g = new THREE.Group();
  const r = mesh(new THREE.DodecahedronGeometry(0.22, 0), mat(0x9aa5b1), 0, 0.12, 0);
  r.scale.set(1.3, 0.9, 1.1);
  g.add(r);
  return g;
}

export function buildBush(): THREE.Group {
  const g = new THREE.Group();
  const b1 = mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0x2b9348), -0.1, 0.12, 0);
  const b2 = mesh(new THREE.SphereGeometry(0.13, 8, 6), mat(0x38b000), 0.12, 0.1, 0.04);
  g.add(b1, b2);
  return g;
}

// ---------- 地面（全场草地，与背景同色） ----------
export function buildGround(width: number, depth: number): THREE.Group {
  const g = new THREE.Group();
  // 与背景完全一致的淡绿：MeshBasicMaterial 不受光照影响，渲染色与背景 0xa5d6a7 相同
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ color: 0xa5d6a7 }),
  );
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);
  return g;
}

/** 交错格子线框可视化（奇数行右移半格） */
export function buildGridOverlay(cols: number, rows: number): THREE.LineSegments {
  const pts: number[] = [];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 1 ? 0.5 : 0;
    for (let c = 0; c < cols; c++) {
      const x = c - cols / 2 + 0.5 + off;
      const z = r - rows / 2 + 0.5;
      const h = 0.5;
      // 四边
      pts.push(x - h, 0.035, z - h, x + h, 0.035, z - h);
      pts.push(x + h, 0.035, z - h, x + h, 0.035, z + h);
      pts.push(x + h, 0.035, z + h, x - h, 0.035, z + h);
      pts.push(x - h, 0.035, z + h, x - h, 0.035, z - h);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const line = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }),
  );
  return line;
}

// ---------- 旗帜（代替塔）：大旗（主）+ 小旗（副） ----------
// 龙方（ally）红旗、鹰方（enemy）蓝旗；大旗旗面绘制龙/鹰图案（单色简单风格），小旗为纯色三角形。
export function buildFlag(teamColor: number, king: boolean, team: 'ally' | 'enemy'): THREE.Group {
  const g = new THREE.Group();

  // 旗杆
  const poleH = king ? 2.4 : 1.8;
  const pole = mesh(new THREE.CylinderGeometry(0.035, 0.035, poleH, 8), mat(0x6f4e37), 0, poleH / 2, 0);
  pole.castShadow = true;

  if (king) {
    // 大旗：矩形旗面 + Canvas 龙/鹰图案
    const flagW = 1.3;
    const flagH = 0.85;
    const clothMat = new THREE.MeshBasicMaterial({
      map: makeFlagTexture(team),
      transparent: true,
      side: THREE.DoubleSide,
    });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(flagW, flagH), clothMat);
    cloth.position.set(flagW / 2 - 0.02, poleH - 0.28, 0);
    cloth.castShadow = false;
    cloth.userData.flagKind = 'king';
    g.add(cloth);
    g.userData.flagCloth = cloth;
  } else {
    // 小旗：纯色三角形旗面（无图案）
    const flagW = 0.8;
    const flagH = 0.5;
    const triShape = new THREE.Shape();
    triShape.moveTo(0, -flagH / 2);
    triShape.lineTo(flagW, 0);
    triShape.lineTo(0, flagH / 2);
    triShape.closePath();
    const triMat = new THREE.MeshBasicMaterial({
      color: teamColor,
      side: THREE.DoubleSide,
    });
    const cloth = new THREE.Mesh(new THREE.ShapeGeometry(triShape), triMat);
    cloth.position.set(0, poleH - 0.24, 0);
    cloth.castShadow = false;
    cloth.userData.flagKind = 'small';
    g.add(cloth);
    g.userData.flagCloth = cloth;
  }

  // 旗帜底座（小圆台，落于格子中心）
  const base = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 10), mat(0xced4da), 0, 0.06, 0);

  g.add(pole, base);
  return g;
}

/**
 * 更新旗帜视觉状态：
 * - gray=true：占领中，旗面变灰
 * - gray=false：恢复为指定阵营颜色（占领完成后为新阵营）
 */
export function setFlagVisual(flagMesh: THREE.Group, team: 'ally' | 'enemy', gray: boolean): void {
  const cloth = flagMesh.userData.flagCloth as THREE.Mesh | undefined;
  if (!cloth) return;
  const material = cloth.material as THREE.MeshBasicMaterial;
  const kind = cloth.userData.flagKind as 'king' | 'small';

  if (gray) {
    if (kind === 'king') {
      // 大旗：换成纯灰纹理（无图案）
      material.map?.dispose();
      material.map = makeGrayTexture();
    } else {
      material.color.setHex(0x9e9e9e);
    }
  } else {
    if (kind === 'king') {
      material.map?.dispose();
      material.map = makeFlagTexture(team);
    } else {
      material.color.setHex(team === 'ally' ? 0xe63946 : 0x3a86ff);
    }
  }
}

/** 生成大旗旗面纹理：单色底 + 龙/鹰图案（白色剪影） */
function makeFlagTexture(team: 'ally' | 'enemy'): THREE.CanvasTexture {
  const w = 160;
  const h = 100;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 底色：队伍色（龙方红 / 鹰方蓝）
  const base = team === 'ally' ? '#e63946' : '#3a86ff';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // 单色白色剪影
  ctx.fillStyle = '#ffffff';
  if (team === 'ally') {
    drawDragon(ctx, w, h);
  } else {
    drawEagle(ctx, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/** 生成大旗灰色旗面纹理（占领中，无图案） */
function makeGrayTexture(): THREE.CanvasTexture {
  const w = 160;
  const h = 100;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9e9e9e';
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/** 画龙（单色剪影）：长身 + 头 + 角 + 背鳍 + 尾 */
function drawDragon(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cx = w * 0.5;
  const cy = h * 0.55;
  // 身体（S 形粗曲线）
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.38, cy + h * 0.18);
  ctx.bezierCurveTo(cx - w * 0.22, cy + h * 0.02, cx + w * 0.08, cy + h * 0.34, cx + w * 0.36, cy + h * 0.12);
  ctx.bezierCurveTo(cx + w * 0.42, cy + h * 0.06, cx + w * 0.4, cy - h * 0.1, cx + w * 0.32, cy - h * 0.08);
  ctx.bezierCurveTo(cx + w * 0.1, cy - h * 0.05, cx - w * 0.12, cy + h * 0.18, cx - w * 0.3, cy + h * 0.02);
  ctx.closePath();
  ctx.fill();

  // 头
  ctx.beginPath();
  ctx.arc(cx + w * 0.4, cy - h * 0.14, w * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // 角（两根）
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.36, cy - h * 0.2);
  ctx.lineTo(cx + w * 0.3, cy - h * 0.32);
  ctx.lineTo(cx + w * 0.4, cy - h * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.44, cy - h * 0.18);
  ctx.lineTo(cx + w * 0.5, cy - h * 0.3);
  ctx.lineTo(cx + w * 0.47, cy - h * 0.2);
  ctx.closePath();
  ctx.fill();

  // 背鳍（身体上方三角）
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.1, cy - h * 0.05);
  ctx.lineTo(cx + w * 0.16, cy - h * 0.16);
  ctx.lineTo(cx + w * 0.22, cy - h * 0.05);
  ctx.closePath();
  ctx.fill();

  // 尾巴（卷曲）
  ctx.beginPath();
  ctx.arc(cx - w * 0.38, cy + h * 0.18, w * 0.07, 0, Math.PI * 1.6);
  ctx.fill();
}

/** 画鹰（单色剪影）：展翅 + 头 + 尾 */
function drawEagle(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cx = w * 0.5;
  const cy = h * 0.55;
  // 身体
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.1, h * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 翅膀（左右展开）
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.02, cy - h * 0.02);
  ctx.lineTo(cx - w * 0.4, cy - h * 0.3);
  ctx.lineTo(cx - w * 0.18, cy + h * 0.02);
  ctx.lineTo(cx - w * 0.4, cy + h * 0.22);
  ctx.lineTo(cx - w * 0.02, cy + h * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.02, cy - h * 0.02);
  ctx.lineTo(cx + w * 0.4, cy - h * 0.3);
  ctx.lineTo(cx + w * 0.18, cy + h * 0.02);
  ctx.lineTo(cx + w * 0.4, cy + h * 0.22);
  ctx.lineTo(cx + w * 0.02, cy + h * 0.06);
  ctx.closePath();
  ctx.fill();

  // 头 + 喙
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.26, w * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy - h * 0.3);
  ctx.lineTo(cx + w * 0.05, cy - h * 0.34);
  ctx.lineTo(cx + w * 0.02, cy - h * 0.27);
  ctx.closePath();
  ctx.fill();

  // 尾羽
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.02, cy + h * 0.22);
  ctx.lineTo(cx - w * 0.1, cy + h * 0.34);
  ctx.lineTo(cx + w * 0.04, cy + h * 0.24);
  ctx.lineTo(cx + w * 0.12, cy + h * 0.34);
  ctx.lineTo(cx + w * 0.04, cy + h * 0.22);
  ctx.closePath();
  ctx.fill();
}
