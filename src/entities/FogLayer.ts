import * as THREE from 'three';
import { ArenaMap, getArenaViewScale } from '../config';

const PIXELS_PER_UNIT = 4;
const VISION_FEATHER_RATIO = 0.4;
const MAX_VISION_FEATHER = 4;
const ARENA_FEATHER = 6;
const MASK_PADDING = ARENA_FEATHER + 1;

export interface VisionCircle {
  x: number;
  z: number;
  radius: number;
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
  uniform vec2 uArenaSize;
  uniform float uArenaFeather;
  uniform vec2 uMaskOrigin;
  uniform vec2 uMaskSize;
  uniform float uFogDistance;
  uniform float uBackdropScale;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMist;
  uniform vec3 uNight;
  varying vec3 vRay;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
               mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y);
  }

  vec3 starfield(vec3 ray) {
    // Map world directions to an octahedron so the stars turn with the camera.
    vec2 sky = ray.xz / (abs(ray.x) + abs(ray.y) + abs(ray.z));
    if (ray.y > 0.0) sky = (1.0 - abs(sky.yx)) * (step(vec2(0.0), sky) * 2.0 - 1.0);
    vec2 grid = sky * 86.0;
    vec2 dx = dFdx(grid);
    vec2 dy = dFdy(grid);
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
    float mask = texture2D(uVision, (world - uMaskOrigin) / uMaskSize).r;
    float ground = 1.0 - smoothstep(uFogDistance * 0.83, uFogDistance, groundDistance);
    vec2 edge = max(abs(world) - uArenaSize * 0.5, 0.0);
    float distanceFromArena = length(edge);
    float beyondArena = smoothstep(0.0, uArenaFeather, distanceFromArena);
    float reveal = smoothstep(0.0, 1.0, mask) * ground * (1.0 - beyondArena);
    float exterior = mix(1.0, beyondArena, ground);

    vec2 drift = world * 0.085 + vec2(uTime * 0.035, -uTime * 0.014);
    float clouds = 0.66 * noise(drift) + 0.25 * noise(drift * 2.2 + 13.0)
                   + 0.09 * noise(drift * 4.5 - 7.0);
    vec3 mist = mix(uDeep, uMist, smoothstep(0.15, 0.86, clouds));
    float density = mix(0.48, 0.81, exterior) + (clouds - 0.5) * 0.18;
    float shallowView = 1.0 - smoothstep(0.07, 0.45, -ray.y);
    float outerFade = smoothstep(5.0, mix(29.0, 50.0, shallowView), distanceFromArena / uBackdropScale);
    float night = max(outerFade, 1.0 - ground);
    vec3 sky = uNight + starfield(ray) * smoothstep(0.77, 1.0, night);

    // Composite the opaque night against the translucent fog in a single pass.
    float mistWeight = density * (1.0 - reveal) * (1.0 - night);
    float opacity = mistWeight + night;
    vec3 dimmedMist = mix(mist, uNight, night * 0.70);
    vec3 color = (dimmedMist * mistWeight + sky * night) / max(opacity, 0.0001);
    gl_FragColor = vec4(color, opacity);
    #include <colorspace_fragment>
  }
`;

/** 全屏迷雾使用世界坐标中的圆形视野遮罩。 */
export class FogLayer {
  private readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private previousCircles: string | null = null;
  private readonly uniforms = {
    uVision: { value: new THREE.CanvasTexture(this.canvas) },
    uArenaSize: { value: new THREE.Vector2() },
    uArenaFeather: { value: ARENA_FEATHER },
    uMaskOrigin: { value: new THREE.Vector2() },
    uMaskSize: { value: new THREE.Vector2() },
    uFogDistance: { value: 0 },
    uBackdropScale: { value: 1 },
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x737779) },
    uMist: { value: new THREE.Color(0xacb0b1) },
    uNight: { value: new THREE.Color(0x03050b) },
    uInverseProjection: { value: new THREE.Matrix4() },
    uCameraWorld: { value: new THREE.Matrix4() },
  };

  constructor(scene: THREE.Scene, arena: ArenaMap) {
    this.context = this.canvas.getContext('2d')!;
    const texture = this.uniforms.uVision.value;
    texture.flipY = false;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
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
    layer.renderOrder = 100;
    layer.onBeforeRender = (_renderer, _scene, camera) => {
      this.uniforms.uInverseProjection.value.copy(camera.projectionMatrixInverse);
      this.uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    };
    scene.add(layer);
  }

  resize(arena: ArenaMap): void {
    const { width, depth } = arena;
    this.uniforms.uVision.value.dispose();
    const maskWidth = width + MASK_PADDING * 2;
    const maskDepth = depth + MASK_PADDING * 2;
    this.canvas.width = maskWidth * PIXELS_PER_UNIT;
    this.canvas.height = maskDepth * PIXELS_PER_UNIT;
    this.uniforms.uArenaSize.value.set(width, depth);
    this.uniforms.uMaskOrigin.value.set(-maskWidth / 2, -maskDepth / 2);
    this.uniforms.uMaskSize.value.set(maskWidth, maskDepth);
    const scale = getArenaViewScale(arena);
    this.uniforms.uFogDistance.value = 135 * scale;
    this.uniforms.uBackdropScale.value = scale;
    this.previousCircles = null;
  }

  update(circles: readonly VisionCircle[]): void {
    const signature = circles.map(({ x, z, radius }) =>
      `${Math.round(x * PIXELS_PER_UNIT * 2)},${Math.round(z * PIXELS_PER_UNIT * 2)},${radius}`,
    ).join(';');
    if (signature === this.previousCircles) return;
    this.previousCircles = signature;

    const ctx = this.context;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.globalCompositeOperation = 'lighten';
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
    this.uniforms.uVision.value.needsUpdate = true;
  }

  animate(dt: number): void {
    this.uniforms.uTime.value += dt;
  }
}
