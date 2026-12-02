import * as THREE from 'three';

function effectTexture(mask: (x: number, y: number) => number, size = 48): THREE.DataTexture {
  const pixels = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const alpha = mask((x + 0.5) * 2 / size - 1, (y + 0.5) * 2 / size - 1);
      pixels[(y * size + x) * 4 + 3] = Math.round(alpha * 255);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const textures = {
  glow: effectTexture((x, y) => Math.max(0, 1 - Math.hypot(x, y)) ** 1.8),
  flash: effectTexture((x, y) => {
    const angle = Math.atan2(y, x);
    const rays = (0.5 + 0.5 * Math.cos(angle * 6 + 0.5)) ** 6;
    return Math.max(0, 1 - Math.hypot(x, y) / (0.49 + 0.49 * rays)) ** 1.45;
  }),
  flame: effectTexture((x, y) => {
    const height = (1 - y) * 0.5;
    const width = (0.14 + 0.58 * (1 - height)) * Math.sin(height * Math.PI) ** 0.48;
    const center = 0.18 * Math.sin(height * 5.3) * height;
    return Math.max(0, 1 - Math.abs(x - center) / Math.max(0.02, width)) ** 1.25 * Math.sin(height * Math.PI) ** 0.4;
  }),
  smoke: effectTexture((x, y) => {
    const radius = Math.hypot(x, y);
    const angle = Math.atan2(y, x);
    const edge = 0.85 + 0.08 * Math.sin(angle * 5) + 0.05 * Math.cos(angle * 7);
    const cloud = Math.max(0, 1 - (radius / edge) ** 2) ** 1.9;
    return cloud * (0.86 + 0.14 * Math.cos(x * 11 - y * 9));
  }),
};

export function createEffectSprite(color: number, shape: keyof typeof textures = 'glow'): THREE.Sprite {
  return new THREE.Sprite(new THREE.SpriteMaterial({
    color, map: textures[shape], depthWrite: false, toneMapped: false,
    blending: shape === 'smoke' ? THREE.NormalBlending : THREE.AdditiveBlending,
  }));
}

const waveGeometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const waveTexture = effectTexture((x, y) => {
  const angle = Math.atan2(y, x);
  const edge = 0.83 + 0.015 * Math.cos(angle * 9);
  const distance = Math.hypot(x, y) - edge;
  const rim = Math.max(0, 1 - Math.abs(distance) / 0.075) ** 1.4;
  const glow = Math.max(0, 1 - Math.abs(distance + 0.032) / 0.16) ** 2;
  return (0.7 * rim + 0.3 * glow) * (0.82 + 0.18 * Math.cos(angle * 7 + 1));
}, 96);

interface ImpactStyle {
  color: number;
  impact: number;
  sparks: number;
  smoke: number;
  wave: number;
}

export class WeaponImpact extends THREE.Group {
  private readonly flash: THREE.Sprite;
  private readonly halo?: THREE.Sprite;
  private readonly dust?: THREE.Sprite;
  private readonly sparks: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly sparkPositions: THREE.BufferAttribute;
  private readonly wave?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor(private readonly style: ImpactStyle) {
    super();
    this.visible = false;
    this.flash = createEffectSprite(0xffecbd, 'flash');
    const sparkGeometry = new THREE.BufferGeometry();
    this.sparkPositions = new THREE.BufferAttribute(new Float32Array(style.sparks * 3), 3);
    this.sparkPositions.setUsage(THREE.DynamicDrawUsage);
    sparkGeometry.setAttribute('position', this.sparkPositions);
    sparkGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), style.impact * 1.6);
    this.sparks = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({
      color: style.color, size: 0.045 + style.impact * 0.05, map: textures.glow,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    this.add(this.sparks, this.flash);
    if (style.smoke > 0) {
      this.dust = createEffectSprite(0xb8a087, 'smoke');
      this.add(this.dust);
    }
    if (style.wave > 0) {
      this.halo = createEffectSprite(style.color);
      this.wave = new THREE.Mesh(waveGeometry, new THREE.MeshBasicMaterial({
        color: style.color, map: waveTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      }));
      this.add(this.wave, this.halo);
    }
  }

  update(point: THREE.Vector3, progress: number, ground: boolean): void {
    const { impact } = this.style;
    this.position.copy(point);
    this.flash.visible = progress < 0.42;
    this.flash.position.y = 0.04 + impact * progress * 0.28;
    this.flash.scale.setScalar(impact * (0.68 + progress * 1.65));
    this.flash.material.opacity = Math.max(0, 1 - progress / 0.42) ** 1.6;
    if (this.halo) {
      this.halo.visible = progress < 0.6;
      this.halo.position.y = impact * (0.1 + progress * 0.35);
      this.halo.scale.setScalar(impact * (0.95 + progress * 1.7));
      this.halo.material.opacity = 0.82 * Math.max(0, 1 - progress / 0.6) ** 1.45;
    }

    this.sparks.material.opacity = 0.9 * (1 - progress) ** 1.25;
    for (let index = 0; index < this.sparkPositions.count; index++) {
      const angle = index * 2.39996;
      const distance = impact * (0.10 + progress * (0.65 + 0.11 * (index % 5)));
      const height = impact * (0.02 + progress * (0.66 + 0.13 * (index % 4)) - progress * progress * 0.62);
      this.sparkPositions.setXYZ(index, Math.cos(angle) * distance, height, Math.sin(angle) * distance);
    }
    this.sparkPositions.needsUpdate = true;
    if (this.dust) {
      this.dust.position.y = impact * (0.09 + progress * 0.48);
      this.dust.scale.setScalar(this.style.smoke * (0.35 + progress * 1.25));
      this.dust.material.opacity = 0.46 * Math.min(1, progress * 7) * (1 - progress);
    }
    if (this.wave) {
      this.wave.visible = ground && progress < 0.78;
      this.wave.position.y = 0.038 - point.y;
      this.wave.scale.setScalar(this.style.wave * (0.22 + 0.78 * THREE.MathUtils.smoothstep(progress, 0, 0.62)));
      this.wave.material.opacity = 0.64 * Math.max(0, 1 - progress / 0.78);
    }
  }

  dispose(): void {
    this.flash.material.dispose();
    this.halo?.material.dispose();
    this.sparks.geometry.dispose();
    this.sparks.material.dispose();
    this.dust?.material.dispose();
    this.wave?.material.dispose();
  }
}
