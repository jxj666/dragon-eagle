import * as THREE from 'three';
import { ArenaMap, getArenaViewScale } from '../config';

const PIXELS_PER_UNIT = 2;
const MASK_UPDATE_INTERVAL = 1 / 24;
const CLOUD_NOISE_SIZE = 128;
const VISION_FEATHER_RATIO = 0.22;
const MAX_VISION_FEATHER = 2.2;
const ARENA_FEATHER = 9;
const MASK_PADDING = ARENA_FEATHER + 1;
const FOG_RENDER_ORDER = 100;

export interface VisionCircle {
  x: number;
  z: number;
  radius: number;
}

function createMask() {
  const context = document.createElement('canvas').getContext('2d')!;
  const texture = new THREE.CanvasTexture(context.canvas);
  texture.flipY = false;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return { context, texture };
}

function createCloudNoise(): THREE.DataTexture {
  const samples = new Uint8Array(CLOUD_NOISE_SIZE ** 2);
  let seed = 0xc13b682a;
  for (let index = 0; index < samples.length; index++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    samples[index] = seed & 255;
  }
  const texture = new THREE.DataTexture(samples, CLOUD_NOISE_SIZE, CLOUD_NOISE_SIZE, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function clearMask(context: CanvasRenderingContext2D): void {
  context.globalCompositeOperation = 'source-over';
  context.fillStyle = '#000';
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.globalCompositeOperation = 'lighten';
}

const vertexShader = /* glsl */ `
  uniform mat4 uInverseProjection;
  uniform mat4 uCameraWorld;
  varying vec3 vRay;

  void main() {
    vec4 view = uInverseProjection * vec4(position.xy, 1.0, 1.0);
    vRay = mat3(uCameraWorld) * view.xyz;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uVision;
  uniform sampler2D uCloudNoise;
  uniform vec2 uArenaSize;
  uniform float uArenaFeather;
  uniform vec2 uMaskOrigin;
  uniform vec2 uMaskSize;
  uniform float uFogDistance;
  uniform float uBackdropScale;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMist;
  uniform vec3 uShade;
  uniform vec3 uNight;
  varying vec3 vRay;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return texture2D(uCloudNoise, (cell + f + 0.5) / ${CLOUD_NOISE_SIZE}.0).r;
  }

  vec2 starGrid(vec3 ray) {
    // Map world directions to an octahedron so the stars turn with the camera.
    vec2 sky = ray.xz / (abs(ray.x) + abs(ray.y) + abs(ray.z));
    if (ray.y > 0.0) sky = (1.0 - abs(sky.yx)) * (step(vec2(0.0), sky) * 2.0 - 1.0);
    return sky * 86.0;
  }

  vec3 starfield(vec2 grid, vec2 dx, vec2 dy) {
    vec2 cell = floor(grid);
    float seed = hash(cell + vec2(13.0, 79.0));
    vec2 offset = 0.22 + 0.56 * vec2(hash(cell + 7.0), hash(cell + 19.0));
    vec2 delta = fract(grid) - offset;
    // Measure points in screen pixels to keep them round across the projection.
    float area = abs(dx.x * dy.y - dx.y * dy.x);
    vec2 screenDelta = vec2(delta.x * dy.y - delta.y * dy.x, dx.x * delta.y - dx.y * delta.x);
    float distanceToStar = length(screenDelta) / max(area, 0.0001);
    float size = mix(0.40, 1.24, pow(seed, 4.0));
    float point = 1.0 - smoothstep(size * 0.40, size + 0.50, distanceToStar);
    float glow = (1.0 - smoothstep(size, size * 2.2, distanceToStar)) * 0.08;
    float brightness = step(0.935, hash(cell)) * (point + glow) * mix(0.17, 0.75, seed * seed);
    return mix(vec3(0.50, 0.67, 1.0), vec3(1.0, 0.86, 0.66), hash(cell - 45.0)) * brightness;
  }

  void main() {
    vec3 ray = normalize(vRay);
    float groundDistance = cameraPosition.y / max(0.01, -ray.y);
    vec2 world = cameraPosition.xz + ray.xz * min(groundDistance, uFogDistance);
    float ground = 1.0 - smoothstep(uFogDistance * 0.83, uFogDistance, groundDistance);
    vec2 edge = max(abs(world) - uArenaSize * 0.5, 0.0);
    float distanceFromArena = length(edge);
    float shallowView = 1.0 - smoothstep(0.07, 0.45, -ray.y);
    float outerFade = smoothstep(5.0, mix(29.0, 50.0, shallowView), distanceFromArena / uBackdropScale);
    float night = max(outerFade, 1.0 - ground);

    // Keep derivatives in uniform control flow. Only the night sky needs star shading.
    vec2 grid = starGrid(ray);
    vec2 gridDx = dFdx(grid);
    vec2 gridDy = dFdy(grid);
    vec3 sky = uNight;
    if (night > 0.77) sky += starfield(grid, gridDx, gridDy) * smoothstep(0.77, 1.0, night);

    float opacity = 1.0;
    vec3 color = sky;
    if (night < 1.0) {
      vec2 maskUv = (world - uMaskOrigin) / uMaskSize;
      float mask = texture2D(uVision, maskUv).r;
      float beyondArena = smoothstep(0.0, uArenaFeather, distanceFromArena);
      float reveal = smoothstep(0.0, 1.0, mask) * ground * (1.0 - beyondArena);
      float exterior = mix(1.0, smoothstep(0.0, 20.0 * uBackdropScale, distanceFromArena), ground);
      vec2 drift = world * 0.085 + vec2(uTime * 0.035, -uTime * 0.014);
      float clouds = 0.66 * noise(drift) + 0.25 * noise(drift * 2.2 + 13.0)
                     + 0.09 * noise(drift * 4.5 - 7.0);
      vec3 cloudsColor = mix(uDeep, uMist, smoothstep(0.15, 0.86, clouds));
      vec3 mist = mix(mix(uShade, cloudsColor, 0.23), cloudsColor, exterior);
      float density = mix(0.63, 0.81, exterior) + (clouds - 0.5) * mix(0.06, 0.18, exterior);
      float mistWeight = density * (1.0 - reveal) * (1.0 - night);
      opacity = mistWeight + night;
      vec3 dimmedMist = mix(mist, uNight, night * 0.70);
      color = (dimmedMist * mistWeight + sky * night) / max(opacity, 0.0001);
    }
    gl_FragColor = vec4(color, opacity);
    #include <colorspace_fragment>
  }
`;

/** 战场开局已探索，灰雾只在阵营当前共享视野内散开。 */
export class FogLayer {
  private readonly vision = createMask();
  private readonly airborneMaterials = new WeakMap<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();
  private previousCircles: string | null = null;
  private maskTime = 0;
  private readonly uniforms = {
    uVision: { value: this.vision.texture },
    uCloudNoise: { value: createCloudNoise() },
    uArenaSize: { value: new THREE.Vector2() },
    uArenaFeather: { value: ARENA_FEATHER },
    uMaskOrigin: { value: new THREE.Vector2() },
    uMaskSize: { value: new THREE.Vector2() },
    uFogDistance: { value: 0 },
    uBackdropScale: { value: 1 },
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x737779) },
    uMist: { value: new THREE.Color(0xacb0b1) },
    uShade: { value: new THREE.Color(0x16202b) },
    uNight: { value: new THREE.Color(0x03050b) },
    uInverseProjection: { value: new THREE.Matrix4() },
    uCameraWorld: { value: new THREE.Matrix4() },
  };

  constructor(scene: THREE.Scene, arena: ArenaMap) {
    this.resize(arena);

    const layer = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }));
    layer.frustumCulled = false;
    layer.renderOrder = FOG_RENDER_ORDER;
    layer.onBeforeRender = (_renderer, _scene, camera) => {
      this.uniforms.uInverseProjection.value.copy(camera.projectionMatrixInverse);
      this.uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    };
    scene.add(layer);
  }

  /** 已通过视野判定的飞机显示在地面灰雾上方。 */
  renderAboveFog(model: THREE.Group): void {
    model.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial)) return;
      const original = part.material;
      let material = this.airborneMaterials.get(original);
      if (!material) {
        material = original.clone();
        material.transparent = true;
        material.blending = THREE.NoBlending;
        this.airborneMaterials.set(original, material);
      }
      part.material = material;
      part.renderOrder = FOG_RENDER_ORDER + 1;
    });
  }

  resize(arena: ArenaMap): void {
    const { width, depth } = arena;
    const maskWidth = width + MASK_PADDING * 2;
    const maskDepth = depth + MASK_PADDING * 2;
    const { context, texture } = this.vision;
    texture.dispose();
    context.canvas.width = maskWidth * PIXELS_PER_UNIT;
    context.canvas.height = maskDepth * PIXELS_PER_UNIT;
    clearMask(context);
    texture.needsUpdate = true;
    this.previousCircles = null;
    this.uniforms.uArenaSize.value.set(width, depth);
    this.uniforms.uMaskOrigin.value.set(-maskWidth / 2, -maskDepth / 2);
    this.uniforms.uMaskSize.value.set(maskWidth, maskDepth);
    const scale = getArenaViewScale(arena);
    this.uniforms.uFogDistance.value = 135 * scale;
    this.uniforms.uBackdropScale.value = scale;
  }

  update(circles: readonly VisionCircle[], dt?: number): void {
    if (dt === undefined) this.maskTime = 0;
    else {
      this.maskTime += dt;
      if (this.maskTime < MASK_UPDATE_INTERVAL) return;
      this.maskTime %= MASK_UPDATE_INTERVAL;
    }
    const signature = circles.map(({ x, z, radius }) =>
      `${Math.round(x * PIXELS_PER_UNIT * 2)},${Math.round(z * PIXELS_PER_UNIT * 2)},${radius}`,
    ).join(';');
    if (signature === this.previousCircles) return;
    this.previousCircles = signature;

    const ctx = this.vision.context;
    clearMask(ctx);
    const origin = this.uniforms.uMaskOrigin.value;
    for (const { x, z, radius } of circles) {
      const px = (x - origin.x) * PIXELS_PER_UNIT;
      const pz = (z - origin.y) * PIXELS_PER_UNIT;
      const feather = Math.min(radius * VISION_FEATHER_RATIO, MAX_VISION_FEATHER);
      const outer = (radius + feather) * PIXELS_PER_UNIT;
      const inner = (radius - feather) * PIXELS_PER_UNIT;
      const gradient = ctx.createRadialGradient(px, pz, inner, px, pz, outer);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#000');
      ctx.fillStyle = gradient;
      ctx.fillRect(px - outer, pz - outer, outer * 2, outer * 2);
    }
    this.vision.texture.needsUpdate = true;
  }

  animate(dt: number): void {
    this.uniforms.uTime.value += dt;
  }
}
