import * as THREE from 'three';
import { ArenaMap, getArenaViewScale } from '../config';

const PIXELS_PER_UNIT = 4;
const FEATHER = 0.42;

export interface VisionCircle {
  x: number;
  z: number;
  radius: number;
}

const vertexShader = /* glsl */ `
  uniform mat4 uInverseProjection;
  uniform mat4 uCameraWorld;
  varying vec3 vRay;
  varying vec2 vScreen;

  void main() {
    vScreen = position.xy;
    vec4 view = uInverseProjection * vec4(position.xy, 1.0, 1.0);
    vRay = mat3(uCameraWorld) * view.xyz;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uVision;
  uniform vec2 uArenaSize;
  uniform vec2 uMaskOrigin;
  uniform vec2 uMaskSize;
  uniform float uFogDistance;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMist;
  varying vec3 vRay;
  varying vec2 vScreen;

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

  void main() {
    vec3 ray = normalize(vRay);
    float groundDistance = cameraPosition.y / max(0.01, -ray.y);
    vec2 world = cameraPosition.xz + ray.xz * min(groundDistance, uFogDistance);
    float reveal = texture2D(uVision, (world - uMaskOrigin) / uMaskSize).r;
    float ground = 1.0 - step(uFogDistance, groundDistance);
    vec2 edge = max(abs(world) - uArenaSize * 0.5, 0.0);
    reveal *= 1.0 - smoothstep(0.0, 0.7, length(edge));
    float exterior = mix(1.0, smoothstep(0.0, 5.0, length(edge)), ground);

    vec2 drift = world * 0.085 + vec2(uTime * 0.035, -uTime * 0.014);
    float clouds = 0.66 * noise(drift) + 0.25 * noise(drift * 2.2 + 13.0)
                   + 0.09 * noise(drift * 4.5 - 7.0);
    // Above the horizon, blend into screen-filling distant mist.
    float distant = noise(vScreen * vec2(2.6, 1.6) + vec2(uTime * 0.014, 5.0));
    clouds = mix(distant, clouds, smoothstep(0.02, 0.2, -ray.y));
    vec3 color = mix(uDeep, uMist, smoothstep(0.15, 0.86, clouds));
    float density = mix(0.60, 0.97, exterior) + (clouds - 0.5) * 0.18;
    float opacity = density * (1.0 - smoothstep(0.06, 0.94, reveal * ground));
    gl_FragColor = vec4(color, clamp(opacity, 0.0, 1.0));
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
    uMaskOrigin: { value: new THREE.Vector2() },
    uMaskSize: { value: new THREE.Vector2() },
    uFogDistance: { value: 0 },
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x1e303a) },
    uMist: { value: new THREE.Color(0x547276) },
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
    this.canvas.width = (width + 2) * PIXELS_PER_UNIT;
    this.canvas.height = (depth + 2) * PIXELS_PER_UNIT;
    this.uniforms.uArenaSize.value.set(width, depth);
    this.uniforms.uMaskOrigin.value.set(-width / 2 - 1, -depth / 2 - 1);
    this.uniforms.uMaskSize.value.set(width + 2, depth + 2);
    this.uniforms.uFogDistance.value = 135 * getArenaViewScale(arena);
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
      const outer = (radius + FEATHER) * PIXELS_PER_UNIT;
      const inner = Math.max(0, radius - FEATHER) * PIXELS_PER_UNIT;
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
