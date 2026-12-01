import * as THREE from 'three';
import type { Team } from '../config';
import { isMissileVariant, type CardModel } from '../data/EffectCards';
import { buildMissileModel } from '../models/MissileModel';
import { INFANTRY_MODEL_SCALE, pieceFamily } from '../models/PieceDesign';
import { buildUnitModel } from '../models/UnitModels';

const DEFAULT_YAW = Math.PI / 4;
const DEFAULT_PITCH = Math.PI / 6;

export class UnitModelPreview {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = new THREE.Vector3();
  private readonly resize = new ResizeObserver(() => this.render());
  private renderer?: THREE.WebGLRenderer;
  private unavailable = false;
  private model?: THREE.Group;
  private diameter = 1;
  private yaw = DEFAULT_YAW;
  private pitch = DEFAULT_PITCH;
  private drag?: { id: number; x: number; y: number };

  constructor(private readonly surface: HTMLElement, private readonly caption: HTMLElement) {
    const key = new THREE.DirectionalLight(0xffe1ba, 2.15);
    key.position.set(3, 6, 4);
    const rim = new THREE.DirectionalLight(0xb1d2ff, 1.45);
    rim.position.set(-4, 3, -3);
    this.scene.add(key, rim, new THREE.HemisphereLight(0xe6f0ff, 0x666b61, 1.7));

    surface.addEventListener('pointerdown', (event) => {
      if (!this.model || event.button !== 0 || !event.isPrimary || !this.surface.classList.contains('is-live')) return;
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      surface.setPointerCapture(event.pointerId);
      surface.classList.add('is-dragging');
    });
    surface.addEventListener('pointermove', (event) => {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      this.rotate((drag.x - event.clientX) * 0.012, (event.clientY - drag.y) * 0.009);
      drag.x = event.clientX;
      drag.y = event.clientY;
    });
    surface.addEventListener('lostpointercapture', () => {
      this.drag = undefined;
      surface.classList.remove('is-dragging');
    });
    surface.addEventListener('keydown', (event) => {
      if (!this.model || !surface.classList.contains('is-live')) return;
      switch (event.key) {
        case 'ArrowLeft': this.rotate(0.18, 0); break;
        case 'ArrowRight': this.rotate(-0.18, 0); break;
        case 'ArrowUp': this.rotate(0, 0.14); break;
        case 'ArrowDown': this.rotate(0, -0.14); break;
        case 'Home': this.resetAngle(); this.render(); break;
        default: return;
      }
      event.preventDefault();
    });
  }

  show(design: CardModel, team: Team): void {
    this.hide();
    if (!this.renderer && !this.unavailable) {
      try {
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        this.unavailable = true;
        return;
      }
      const canvas = this.renderer.domElement;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', () => this.setLive(false));
      canvas.addEventListener('webglcontextrestored', () => this.render());
      this.surface.append(canvas);
    }
    if (!this.renderer) return;

    const missile = isMissileVariant(design);
    const model = missile ? buildMissileModel(design) : buildUnitModel(design, team);
    const bounds = new THREE.Box3().setFromObject(model);
    bounds.getCenter(this.target);
    this.diameter = bounds.getSize(new THREE.Vector3()).length() * 1.12;
    this.camera.zoom = !missile && pieceFamily(design) === 'infantry' ? INFANTRY_MODEL_SCALE : 1;
    this.model = model;
    this.scene.add(model);
    this.resetAngle();
    this.resize.observe(this.surface);
    this.render();
  }

  hide(): void {
    this.resize.disconnect();
    if (this.model) this.scene.remove(this.model);
    this.model = undefined;
    if (this.drag && this.surface.hasPointerCapture(this.drag.id)) this.surface.releasePointerCapture(this.drag.id);
    this.drag = undefined;
    this.surface.classList.remove('is-dragging');
    this.setLive(false);
  }

  private setLive(live: boolean): void {
    this.surface.classList.toggle('is-live', live);
    this.surface.tabIndex = live ? 0 : -1;
    this.caption.hidden = !live;
    if (live) this.surface.setAttribute('aria-describedby', this.caption.id);
    else this.surface.removeAttribute('aria-describedby');
  }

  private resetAngle(): void {
    this.yaw = DEFAULT_YAW;
    this.pitch = DEFAULT_PITCH;
  }

  private rotate(yaw: number, pitch: number): void {
    this.yaw += yaw;
    this.pitch = THREE.MathUtils.clamp(this.pitch + pitch, 0.04, Math.PI * 0.46);
    this.render();
  }

  private render(): void {
    const { renderer, camera, surface, target } = this;
    if (!this.model || !renderer || renderer.getContext().isContextLost()) return;
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio, 1.5);
    if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
    if (renderer.domElement.width !== Math.floor(width * pixelRatio)
      || renderer.domElement.height !== Math.floor(height * pixelRatio)) renderer.setSize(width, height, false);

    const aspect = width / height;
    const vertical = this.diameter / Math.min(1, aspect) / 2;
    camera.left = -vertical * aspect;
    camera.right = vertical * aspect;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.updateProjectionMatrix();

    const distance = this.diameter * 2;
    const horizontal = distance * Math.cos(this.pitch);
    camera.position.set(Math.sin(this.yaw) * horizontal, distance * Math.sin(this.pitch), Math.cos(this.yaw) * horizontal).add(target);
    camera.lookAt(target);
    renderer.render(this.scene, camera);
    this.setLive(true);
  }
}
