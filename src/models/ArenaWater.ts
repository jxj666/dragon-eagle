import * as THREE from 'three';
import type { WaterPuddle } from '../core/ArenaTerrain';

function puddleGeometry({ pos, radius, capsule: { halfLength } }: WaterPuddle): THREE.BufferGeometry {
  const segments = 96;
  const phase = pos.x * 1.71 + pos.z * 0.83;
  const vertices = [0, 0, 0];
  const shore = [0];
  const indices: number[] = [];
  for (let step = 0; step < segments; step++) {
    const angle = step * 2 * Math.PI / segments;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    const bank = radius / Math.abs(z);
    const boundary = bank * Math.abs(x) <= halfLength
      ? bank
      : halfLength * Math.abs(x) + Math.sqrt(Math.max(0, radius ** 2 - (halfLength * z) ** 2));
    // Preserve the full length and width at the axes. Vary both banks independently between them.
    const contour = 0.17 + 0.085 * Math.sin(angle * 3 + phase) +
      0.055 * Math.sin(angle * 5 - phase) + 0.025 * Math.sin(angle * 9 + phase * 0.7);
    const outer = boundary * (1 - (1 - Math.cos(2 * angle) ** 6) * contour);
    const inner = outer - Math.min(outer * 0.3, 0.13 + 0.04 * Math.sin(angle * 5 + phase));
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
      dryColor: { value: new THREE.Color(0x8abacc) },
      wetColor: { value: new THREE.Color(0x234b71) },
      shallows: { value: new THREE.Color(0xa8c9ba) },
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

      void main() {
        vec2 surface = waterPosition.xz;
        float angle = 1.0 - clamp(normalize(cameraPosition - waterPosition).y, 0.0, 1.0);
        float fresnel = angle * angle * angle;
        float waves = sin(surface.x * 11.0 + surface.y * 6.0 - time * 0.9 + sin(surface.y * 9.0) * 1.4);
        float sheen = 0.06 * waves + 0.12 * sin(surface.x * 2.3 + surface.y * 3.7 + time * 0.36);
        float shallow = smoothstep(0.18, 0.88, bank);
        vec3 color = mix(dryColor, wetColor, wetness) * (1.0 + sheen);
        color = mix(color, shallows * mix(1.0, 0.42, wetness), shallow * 0.62);
        color = mix(color, skyColor * mix(1.0, 0.45, wetness), fresnel * 0.4);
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
        float opacity = mix(0.70, 0.82, wetness) + fresnel * 0.13 - shallow * 0.22;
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
      const { pos, capsule } = puddle;
      const pool = new THREE.Mesh(puddleGeometry(puddle), this.material);
      pool.position.set(pos.x, 0.035, pos.z);
      pool.rotation.y = -Math.atan2(capsule.z, capsule.x);
      this.mesh.add(pool);
    }
  }

  update(dt: number, rainIntensity: number): void {
    this.material.uniforms.wetness.value = rainIntensity;
    this.material.uniforms.time.value += dt;
  }
}
