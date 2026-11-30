import * as THREE from 'three';
import { GRID } from '../core/Grid';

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
  uniform vec2 uGrid;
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

  float visibilityAtRow(float x, float row) {
    // Each odd row is shifted by half a cell. The texture's border is always hidden.
    vec2 uv = vec2(x + uGrid.x * 0.5 - mod(row, 2.0) * 0.5 + 1.0, row + 1.5);
    return texture2D(uVision, uv / (uGrid + 2.0)).r;
  }

  void main() {
    vec3 ray = normalize(vRay);
    float groundDistance = cameraPosition.y / max(0.01, -ray.y);
    vec2 world = cameraPosition.xz + ray.xz * min(groundDistance, 135.0);
    float row = world.y + uGrid.y * 0.5 - 0.5;
    float lower = floor(row);
    float reveal = mix(visibilityAtRow(world.x, lower),
                       visibilityAtRow(world.x, lower + 1.0), fract(row));
    float ground = 1.0 - step(135.0, groundDistance);
    vec2 edge = max(abs(world - vec2(0.25, 0.0)) - uGrid * 0.5, 0.0);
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

/** 全屏迷雾随相机覆盖背景，棋盘上的共享视野通过格子遮罩揭开。 */
export class FogLayer {
  private readonly stride = GRID.cols + 2;
  private readonly data = new Uint8Array(this.stride * (GRID.rows + 2));
  private readonly texture = new THREE.DataTexture(
    this.data, this.stride, GRID.rows + 2, THREE.RedFormat,
  );
  private readonly uniforms = {
    uVision: { value: this.texture },
    uGrid: { value: new THREE.Vector2(GRID.cols, GRID.rows) },
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x1e303a) },
    uMist: { value: new THREE.Color(0x547276) },
    uInverseProjection: { value: new THREE.Matrix4() },
    uCameraWorld: { value: new THREE.Matrix4() },
  };

  constructor(scene: THREE.Scene) {
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearFilter;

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

  update(visible: ReadonlySet<string>): void {
    let changed = false;
    for (let row = 0; row < GRID.rows; row++) {
      for (let col = 0; col < GRID.cols; col++) {
        const index = (row + 1) * this.stride + col + 1;
        const value = visible.has(`${col},${row}`) ? 255 : 0;
        if (this.data[index] === value) continue;
        this.data[index] = value;
        changed = true;
      }
    }
    if (changed) this.texture.needsUpdate = true;
  }

  animate(dt: number): void {
    this.uniforms.uTime.value += dt;
  }
}
