import * as THREE from 'three';
import type { Team } from '../config';

type Surface = 'uniform' | 'vehicle' | 'helicopter';
type Scheme = {
  colors: readonly [number, number, number, number, number];
  scale: number;
  pixel: number;
  seed: number;
};

const schemes: Record<Team, Record<Surface, Scheme>> = {
  ally: {
    uniform: { colors: [0x354438, 0x56684c, 0x78815d, 0x9b896e, 0xb1ab86], scale: 1.95, pixel: 2, seed: 11 },
    vehicle: { colors: [0x314539, 0x526b50, 0x82946d, 0xa09672, 0xb1b28a], scale: 0.59, pixel: 3, seed: 38 },
    helicopter: { colors: [0x34473e, 0x516c59, 0x7c8e73, 0x969478, 0xa3aa90], scale: 0.53, pixel: 1, seed: 51 },
  },
  enemy: {
    uniform: { colors: [0x443d32, 0x6c6f4d, 0x948560, 0xbfac81, 0xd0c1a0], scale: 1.75, pixel: 1, seed: 71 },
    vehicle: { colors: [0x493f33, 0x66694b, 0x958763, 0xc2af86, 0xcaba95], scale: 0.57, pixel: 1, seed: 83 },
    helicopter: { colors: [0x414438, 0x666953, 0x8d8566, 0xb0a280, 0xbcb196], scale: 0.49, pixel: 1, seed: 97 },
  },
};

const textures = new Map<Scheme, THREE.Data3DTexture>();
const textureSize = 48;
const lerp = THREE.MathUtils.lerp;
const smooth = (t: number) => t * t * (3 - 2 * t);

function hash(x: number, y: number, z: number, seed: number): number {
  const mixed = Math.imul(x + seed, 0x27d4eb2d) ^ Math.imul(y + 1, 0x85ebca6b) ^ Math.imul(z + 1, 0xc2b2ae35);
  return (Math.imul(mixed ^ (mixed >>> 15), 0x2c1b3c6d) >>> 0) / 4294967296;
}

function field(x: number, y: number, z: number, period: number, seed: number): number {
  const ix = Math.floor(x * period);
  const iy = Math.floor(y * period);
  const iz = Math.floor(z * period);
  const sx = smooth(x * period - ix);
  const sy = smooth(y * period - iy);
  const sz = smooth(z * period - iz);
  const nextX = (ix + 1) % period;
  const nextY = (iy + 1) % period;
  const nextZ = (iz + 1) % period;
  const lower = lerp(lerp(hash(ix, iy, iz, seed), hash(nextX, iy, iz, seed), sx),
    lerp(hash(ix, nextY, iz, seed), hash(nextX, nextY, iz, seed), sx), sy);
  const upper = lerp(lerp(hash(ix, iy, nextZ, seed), hash(nextX, iy, nextZ, seed), sx),
    lerp(hash(ix, nextY, nextZ, seed), hash(nextX, nextY, nextZ, seed), sx), sy);
  return lerp(lower, upper, sz);
}

/** Generate a repeating volume. Axial geometry, seams and moving parts can sample in their own local space. */
function textureFor(scheme: Scheme): THREE.Data3DTexture {
  const cached = textures.get(scheme);
  if (cached) return cached;

  const data = new Uint8Array(textureSize ** 3 * 4);
  const palette = scheme.colors.map((hex) => new THREE.Color(hex).toArray().map((channel) => Math.round(channel * 255)));
  const samples = Array.from({ length: textureSize }, (_, index) =>
    (Math.floor(index / scheme.pixel) + 0.5) * scheme.pixel / textureSize);
  let index = 0;
  for (const z of samples) {
    for (const y of samples) {
      for (const x of samples) {
        const broad = field(x, y, z, 5, scheme.seed);
        const detail = field(x, y, z, 13, scheme.seed + 3);
        const value = broad * 0.75 + detail * 0.25;
        const fleck = detail > 0.79 && value > 0.54;
        const shade = value < 0.35 ? 0 : value < 0.50 ? 1 : value < 0.64 ? 2 : 3;
        const [red, green, blue] = palette[fleck ? 4 : shade];
        data[index++] = red;
        data[index++] = green;
        data[index++] = blue;
        data[index++] = 255;
      }
    }
  }
  const texture = new THREE.Data3DTexture(data, textureSize, textureSize, textureSize);
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  textures.set(scheme, texture);
  return texture;
}

/** Retain the paint when CardArtwork clones the material to add its surface grain. */
class CamouflageMaterial extends THREE.MeshStandardMaterial {
  private scheme!: Scheme;
  private masked = false;

  constructor(base?: THREE.MeshStandardMaterial, scheme?: Scheme, masked = false) {
    super();
    if (base) super.copy(base);
    if (scheme) this.scheme = scheme;
    this.masked = masked;
  }

  override copy(source: CamouflageMaterial): this {
    super.copy(source);
    this.scheme = source.scheme;
    this.masked = source.masked;
    return this;
  }

  override customProgramCacheKey(): string {
    return this.masked ? 'camouflage-masked' : 'camouflage';
  }

  override onBeforeCompile(shader: THREE.WebGLProgramParametersWithUniforms): void {
    shader.uniforms.camoVolume = { value: textureFor(this.scheme) };
    shader.uniforms.camoScale = { value: this.scheme.scale };
    const maskVarying = this.masked ? 'varying float vCamoMask;' : '';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCamoPosition;
        ${maskVarying}
        ${this.masked ? 'attribute float camouflageMask;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCamoPosition = position;
        ${this.masked ? 'vCamoMask = camouflageMask;' : ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCamoPosition;
        ${maskVarying}
        uniform highp sampler3D camoVolume;
        uniform float camoScale;`)
      .replace('#include <map_fragment>', '')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 camo = texture(camoVolume, vCamoPosition * camoScale + vec3(0.17, 0.41, 0.63)).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, camo, ${this.masked ? '0.88 * vCamoMask' : '0.88'});
        #include <map_fragment>`);
  }
}

export function paintCamouflage(model: THREE.Group, team: Team, surface: Surface): void {
  const scheme = schemes[team][surface];
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshStandardMaterial)) return;
    const masked = object.geometry.hasAttribute('camouflageMask');
    if (masked || object.userData.camouflage) object.material = new CamouflageMaterial(object.material, scheme, masked);
  });
}
