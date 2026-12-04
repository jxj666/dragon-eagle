import * as THREE from 'three';
import type { WaterPuddle } from '../core/ArenaTerrain';

function puddleGeometry({ lobes }: WaterPuddle): THREE.BufferGeometry {
  const segments = 128;
  const vertices = [0, 0, 0];
  const shore = [0];
  const indices: number[] = [];
  for (let step = 0; step < segments; step++) {
    const angle = step * 2 * Math.PI / segments;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    let outer = 0;
    for (const { capsule, radius } of lobes) {
      const forward = x * capsule.x + z * capsule.z;
      const across = Math.abs(x * capsule.z - z * capsule.x);
      const length = 2 * capsule.halfLength;
      // From the common origin, the ray exits at the near cap, a bank, or the far cap.
      let extent = radius;
      if (forward > 0) {
        extent = radius * forward < length * across
          ? radius / across
          : length * forward + Math.sqrt(Math.max(0, radius ** 2 - (length * across) ** 2));
      }
      outer = Math.max(outer, extent);
    }
    const inner = outer - Math.min(outer * 0.30, 0.15);
    vertices.push(inner * x, 0, inner * z, outer * x, 0, outer * z);
    shore.push(0.54, 1);
    const start = step * 2 + 1;
    const next = ((step + 1) % segments) * 2 + 1;
    indices.push(0, next, start, start, next, next + 1, start, next + 1, start + 1);
  }
  return new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    .setAttribute('shore', new THREE.Float32BufferAttribute(shore, 1))
    .setIndex(indices);
}

export class ArenaWater {
  readonly mesh = new THREE.Group();
  private readonly material = new THREE.ShaderMaterial({
    uniforms: {
      wetness: { value: 0 },
      time: { value: 0 },
      dryColor: { value: new THREE.Color(0x63898c) },
      wetColor: { value: new THREE.Color(0x234b71) },
      shallows: { value: new THREE.Color(0xa1ad92) },
      skyColor: { value: new THREE.Color(0xb9d5df) },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float shore;
      varying vec3 waterPosition;
      varying float bank;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        waterPosition = world.xyz;
        bank = shore;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float wetness;
      uniform float time;
      uniform vec3 dryColor;
      uniform vec3 wetColor;
      uniform vec3 shallows;
      uniform vec3 skyColor;
      varying vec3 waterPosition;
      varying float bank;

      float hash(vec2 cell) {
        return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
      }

      float waterNoise(vec2 p) {
        vec2 cell = floor(p);
        vec2 t = fract(p);
        vec2 weight = t * t * (3.0 - 2.0 * t);
        float lower = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), weight.x);
        float upper = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), weight.x);
        return mix(lower, upper, weight.y);
      }

      void main() {
        vec2 surface = waterPosition.xz;
        vec3 view = normalize(cameraPosition - waterPosition);
        float shallow = smoothstep(0.16, 0.88, bank);
        float fresnel = pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
        vec3 color = mix(dryColor, wetColor, wetness);
        color = mix(color, shallows * mix(1.0, 0.42, wetness), shallow * 0.63);
        color = mix(color, skyColor * mix(1.0, 0.45, wetness), 0.08 + fresnel * 0.55);

        // Different drift speeds let the pale patches form and dissolve in place.
        vec2 drift = surface * 3.2 - time * vec2(0.16, 0.09);
        float patches = waterNoise(drift);
        mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
        vec2 grainPos = turn * surface * 10.3 + vec2(patches, -patches) + time * vec2(0.07, -0.13);
        vec2 footprint = fwidth(grainPos);
        float detail = 1.0 - smoothstep(0.3, 1.0, max(footprint.x, footprint.y));
        float grain = mix(0.5, waterNoise(grainPos), detail);
        float foam = smoothstep(0.62, 0.81, 0.62 * patches + 0.38 * grain);
        color = mix(color, vec3(0.86, 0.91, 0.88), foam * 0.35 * (1.0 - wetness));
        if (wetness > 0.0) {
          vec2 grid = surface * 2.6 + 0.14 * sin(surface.yx * vec2(6.1, 4.9));
          vec2 cell = floor(grid);
          float seed = hash(cell);
          vec2 center = 0.20 + 0.60 * vec2(seed, hash(cell + 9.3));
          float distance = length(fract(grid) - center);
          float phase = fract(time * (1.4 + seed) + 7.0 * seed);
          float speck = (1.0 - smoothstep(0.04, 0.16, distance)) * (1.0 - smoothstep(0.0, 0.22, phase));
          float ripple = 1.0 - smoothstep(0.012, 0.05, abs(distance - phase * 0.32));
          float rippleFade = smoothstep(0.06, 0.2, phase) * (1.0 - smoothstep(0.22, 0.92, phase));
          color = mix(color, vec3(0.95, 0.98, 1.0), max(speck, ripple * rippleFade * 0.38) * wetness * step(0.18, seed));
        }
        float opacity = mix(0.58, 0.82, wetness) + fresnel * 0.18 - shallow * mix(0.31, 0.22, wetness);
        gl_FragColor = vec4(color, opacity * (1.0 - smoothstep(0.56, 1.0, bank)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  reset(puddles: readonly WaterPuddle[]): void {
    for (const pool of this.mesh.children) {
      if (pool instanceof THREE.Mesh) pool.geometry.dispose();
    }
    this.mesh.clear();
    this.material.uniforms.wetness.value = 0;
    this.material.uniforms.time.value = 0;
    for (const puddle of puddles) {
      const { pos } = puddle;
      const pool = new THREE.Mesh(puddleGeometry(puddle), this.material);
      pool.position.set(pos.x, 0.035, pos.z);
      this.mesh.add(pool);
    }
  }

  update(dt: number, rainIntensity: number): void {
    this.material.uniforms.wetness.value = rainIntensity;
    this.material.uniforms.time.value += dt;
  }
}
