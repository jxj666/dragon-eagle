import * as THREE from 'three';
import { Team } from '../config';
import { isMissileVariant, type CardModel } from '../data/EffectCards';
import { buildMissileModel } from '../models/MissileModel';
import { INFANTRY_MODEL_SCALE, isPatrolAircraft, pieceFamily } from '../models/PieceDesign';
import { buildUnitModel } from '../models/UnitModels';

const WIDTH = 256;
const HEIGHT = 312;
const ASPECT = WIDTH / HEIGHT;

const toSrgb = Uint8Array.from({ length: 256 }, (_, value) => {
  const linear = value / 255;
  const srgb = linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(srgb * 255);
});

function materialGrain(): THREE.DataTexture {
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 613;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const patina = Math.sin(x * 0.24 + y * 0.16) * Math.cos(y * 0.21 - x * 0.14);
      const gray = 232 + patina * 12 + (seed >>> 27) / 3;
      const index = (y * size + x) * 4;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = gray;
      pixels[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function drawBackdrop(context: CanvasRenderingContext2D, team: Team, infantry: boolean): void {
  const green = team === 'ally';
  const gradient = context.createLinearGradient(0, 0, WIDTH * 0.72, HEIGHT);
  gradient.addColorStop(0, green ? '#778b7e' : '#7e8990');
  gradient.addColorStop(0.45, green ? '#9caa8d' : '#b5b4a3');
  gradient.addColorStop(0.68, green ? '#657562' : '#77766a');
  gradient.addColorStop(1, '#293a39');
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // Distant terrain stays soft so the unit reads at hand-card size.
  context.save();
  context.filter = 'blur(4px)';
  for (const [base, phase, color] of [
    [infantry ? 145 : 172, 1.1, green ? '#586b6390' : '#626b7590'],
    [infantry ? 189 : 218, 2.4, green ? '#394e46bd' : '#4a514dbd'],
  ] as const) {
    context.beginPath();
    context.moveTo(-20, HEIGHT + 10);
    for (let x = -20; x <= WIDTH + 24; x += 6) {
      const slope = Math.sin(x * 0.025 + phase) * 15 + Math.sin(x * 0.071 - phase) * 6;
      context.lineTo(x, base + slope);
    }
    context.lineTo(WIDTH + 20, HEIGHT + 10);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }
  context.restore();

  const light = context.createRadialGradient(63, 86, 14, 63, 86, 187);
  light.addColorStop(0, '#fff0c55e');
  light.addColorStop(1, '#d5ddaa00');
  context.fillStyle = light;
  context.fillRect(0, 0, WIDTH, HEIGHT);
}

/** Studio-lit portraits reuse the unit meshes and render once for each design and faction. */
export class CardArtwork {
  private readonly cache = new Map<string, string>();
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  private readonly target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, { samples: 4 });
  private readonly grain = materialGrain();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    const key = new THREE.DirectionalLight(0xffe2bc, 1.65);
    key.position.set(-2.5, 4, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.left = key.shadow.camera.bottom = -2.2;
    key.shadow.camera.right = key.shadow.camera.top = 2.2;
    key.shadow.normalBias = 0.012;
    const rim = new THREE.DirectionalLight(0xb6d4ee, 1.25);
    rim.position.set(2.3, 2.7, -3.5);
    const fill = new THREE.HemisphereLight(0xe0eafa, 0x555b46, 1.2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: 0.42 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(key, rim, fill, floor);
  }

  create(design: CardModel, team: Team): HTMLImageElement {
    const key = `${team}:${design}`;
    let source = this.cache.get(key);
    if (!source) {
      source = this.render(design, team);
      this.cache.set(key, source);
    }
    const art = new Image();
    art.src = source;
    art.alt = '';
    art.className = 'card-art';
    art.draggable = false;
    return art;
  }

  private frame(model: THREE.Group, infantry: boolean, fixedWing: boolean): void {
    const camera = this.camera;
    if (infantry) camera.position.set(2.5, 2.35, 6.5);
    else if (fixedWing) camera.position.set(4.25, 7.1, 4.85);
    else camera.position.set(5.4, 3.45, 5.4);
    camera.lookAt(0, 0.5, 0);
    camera.updateMatrixWorld();
    model.updateMatrixWorld();

    const frame = new THREE.Box3();
    const point = new THREE.Vector3();
    const transform = new THREE.Matrix4();
    model.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const position = part.geometry.getAttribute('position');
      transform.multiplyMatrices(camera.matrixWorldInverse, part.matrixWorld);
      for (let i = 0; i < position.count; i++) frame.expandByPoint(point.fromBufferAttribute(position, i).applyMatrix4(transform));
    });
    if (infantry) frame.min.y += (frame.max.y - frame.min.y) * 0.22;
    const height = Math.max((frame.max.y - frame.min.y) * 1.20, (frame.max.x - frame.min.x) * 1.17 / ASPECT);
    const center = frame.getCenter(point);
    camera.left = center.x - height * ASPECT / 2;
    camera.right = center.x + height * ASPECT / 2;
    camera.top = center.y + height * 0.45;
    camera.bottom = camera.top - height;
    camera.zoom = infantry ? INFANTRY_MODEL_SCALE : 1;
    camera.updateProjectionMatrix();
  }

  private render(design: CardModel, team: Team): string {
    const missile = isMissileVariant(design);
    const infantry = !missile && pieceFamily(design) === 'infantry';
    const model = missile ? buildMissileModel(design) : buildUnitModel(design, team);
    if (missile) {
      model.rotation.set(0.28, 0, -0.73);
      model.position.y = 0.62;
    }
    const materials: THREE.Material[] = [];
    model.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial)) return;
      const material = part.material.clone();
      material.map = this.grain;
      material.bumpMap = this.grain;
      material.bumpScale = infantry ? 0.011 : 0.019;
      material.roughness = infantry ? 0.76 : 0.56;
      material.metalness = infantry ? 0 : 0.12;
      part.material = material;
      materials.push(material);
    });
    this.frame(model, infantry, !missile && isPatrolAircraft(design));

    const pixels = new Uint8Array(WIDTH * HEIGHT * 4);
    const previousTarget = this.renderer.getRenderTarget();
    const clearColor = this.renderer.getClearColor(new THREE.Color());
    const clearAlpha = this.renderer.getClearAlpha();
    this.scene.add(model);
    try {
      this.renderer.setRenderTarget(this.target);
      this.renderer.setClearColor(0, 0);
      this.renderer.render(this.scene, this.camera);
      this.renderer.readRenderTargetPixels(this.target, 0, 0, WIDTH, HEIGHT, pixels);
    } finally {
      this.renderer.setRenderTarget(previousTarget);
      this.renderer.setClearColor(clearColor, clearAlpha);
      this.scene.remove(model);
      for (const material of materials) material.dispose();
    }

    const foreground = document.createElement('canvas');
    foreground.width = WIDTH;
    foreground.height = HEIGHT;
    const layer = foreground.getContext('2d')!;
    const image = layer.createImageData(WIDTH, HEIGHT);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const pixel = ((HEIGHT - 1 - y) * WIDTH + x) * 4;
        const output = (y * WIDTH + x) * 4;
        const alpha = pixels[pixel + 3];
        if (alpha === 0) continue;
        for (let c = 0; c < 3; c++) image.data[output + c] = toSrgb[Math.min(255, Math.round(pixels[pixel + c] * 255 / alpha))];
        image.data[output + 3] = alpha;
      }
    }
    layer.putImageData(image, 0, 0);

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d')!;
    drawBackdrop(context, team, infantry);
    context.drawImage(foreground, 0, 0);
    return canvas.toDataURL('image/webp', 0.90);
  }
}
