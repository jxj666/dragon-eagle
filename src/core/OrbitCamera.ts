// ============ 轨道相机控制器 ============

import * as THREE from 'three';
import { ArenaMap, Team, getArenaViewScale } from '../config';
import type { GroundPoint } from './Arena';

interface PointerPosition {
  x: number;
  y: number;
}

const TOUCH_TAP_SLOP = 8;
const TOUCH_TAP_DURATION = 500;
const FIELD_OF_VIEW = 50;

export class OrbitCamera {
  camera: THREE.PerspectiveCamera;
  private target = new THREE.Vector3();
  private distance = 49;
  private azimuth = Math.PI; // 水平角：棋盘调转，己方（z 负）靠近操作端（屏幕下方）
  private elevation = 1.05; // 俯仰角
  private readonly minDistance = 12;
  private maxDistance = 60;
  private readonly minElevation = 0.35;
  private readonly maxElevation = 1.45;

  private mouse: (PointerPosition & { id: number }) | null = null;
  private readonly touches = new Map<number, PointerPosition>();
  private touchTap: (PointerPosition & { id: number; startedAt: number }) | null = null;
  private touchPair: [PointerPosition, PointerPosition] | null = null;

  constructor(canvas: HTMLCanvasElement, onGroundPress: (x: number, y: number) => void) {
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);

    // 按在界面按钮上的第二根手指也会取消地图轻点。
    canvas.ownerDocument.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !e.isPrimary) this.touchTap = null;
    }, { capture: true });
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      const point = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'touch') {
        this.touchTap = this.touches.size === 0 && e.isPrimary
          ? { ...point, id: e.pointerId, startedAt: e.timeStamp }
          : null;
        this.touches.set(e.pointerId, point);
        if (this.touches.size === 2) this.updatePinch();
      } else {
        this.mouse = { ...point, id: e.pointerId };
        if (e.button === 0) onGroundPress(point.x, point.y);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        this.moveTouch(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      if (this.mouse?.id !== e.pointerId) return;
      const dx = e.clientX - this.mouse.x;
      const dy = e.clientY - this.mouse.y;
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      if (e.buttons === 1) this.rotate(dx, dy);
      else if (e.buttons === 2) this.pan(dx, dy);
    });
    const endPointer = (e: PointerEvent) => {
      if (this.mouse?.id === e.pointerId) this.mouse = null;
      if (!this.touches.has(e.pointerId)) return;
      this.updatePinch();
      this.touches.delete(e.pointerId);
      this.touchPair = null;
      this.updatePinch();
      const tap = this.touchTap;
      this.touchTap = null;
      if (e.type === 'pointerup' && tap?.id === e.pointerId
        && e.timeStamp - tap.startedAt <= TOUCH_TAP_DURATION
        && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) <= TOUCH_TAP_SLOP) {
        onGroundPress(tap.x, tap.y);
      }
    };
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('lostpointercapture', endPointer);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(1 + e.deltaY * 0.00042);
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private moveTouch(id: number, next: PointerPosition): void {
    const previous = this.touches.get(id);
    if (!previous) return;
    if (this.touches.size === 1) {
      if (this.touchTap && Math.hypot(next.x - this.touchTap.x, next.y - this.touchTap.y) <= TOUCH_TAP_SLOP) return;
      this.touchTap = null;
      this.rotate(next.x - previous.x, next.y - previous.y);
    }
    this.touches.set(id, next);
  }

  private updatePinch(): void {
    const [first, second] = this.touches.values();
    if (!first || !second) return;
    const [oldFirst, oldSecond] = this.touchPair ?? [first, second];
    this.touchPair = [first, second];
    if (first === oldFirst && second === oldSecond) return;
    // 同一帧采样两个触点，避免平移时把先到的一次移动误算成缩放。
    this.pan((first.x + second.x - oldFirst.x - oldSecond.x) / 2,
      (first.y + second.y - oldFirst.y - oldSecond.y) / 2);
    const span = Math.hypot(first.x - second.x, first.y - second.y);
    const oldSpan = Math.hypot(oldFirst.x - oldSecond.x, oldFirst.y - oldSecond.y);
    if (span > 0 && oldSpan > 0) this.zoom(oldSpan / span);
  }

  private rotate(dx: number, dy: number): void {
    this.azimuth -= dx * 0.008;
    this.elevation = THREE.MathUtils.clamp(this.elevation + dy * 0.004, this.minElevation, this.maxElevation);
  }

  private pan(dx: number, dy: number): void {
    const scale = this.distance * 0.0012;
    const cos = Math.cos(this.azimuth);
    const sin = Math.sin(this.azimuth);
    this.target.x += (dx * cos - dy * sin) * scale;
    this.target.z -= (dx * sin + dy * cos) * scale;
  }

  private zoom(factor: number): void {
    this.distance = THREE.MathUtils.clamp(this.distance * factor, this.minDistance, this.maxDistance);
  }

  faceTeam(team: Team, arena: ArenaMap): void {
    const scale = getArenaViewScale(arena);
    this.azimuth = team === 'ally' ? Math.PI : 0;
    this.distance = 49 * scale;
    this.maxDistance = 60 * scale;
    this.camera.far = 200 * scale;
    this.camera.updateProjectionMatrix();
    this.elevation = 1.05;
    // 焦点向己方偏移，为主基地与底部手牌之间留出空间。
    this.focusOn({ x: 0, z: (team === 'ally' ? -1 : 1) * arena.depth * 0.225 });
  }

  focusOn({ x, z }: GroundPoint): void {
    this.target.set(x, 0, z);
    this.update();
    this.camera.updateMatrixWorld();
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    // 竖屏拉宽纵向视角，让棋盘宽度仍落在画布内。
    const halfFov = THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2);
    this.camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(halfFov) * Math.max(1, 0.95 / aspect)));
    this.camera.updateProjectionMatrix();
  }

  update(): void {
    this.updatePinch();
    const pos = new THREE.Vector3(
      this.target.x + this.distance * Math.sin(this.azimuth) * Math.cos(this.elevation),
      this.target.y + this.distance * Math.sin(this.elevation),
      this.target.z + this.distance * Math.cos(this.azimuth) * Math.cos(this.elevation),
    );
    this.camera.position.copy(pos);
    this.camera.lookAt(this.target);
  }

  /** 把屏幕坐标投射到地面（用于部署单位） */
  raycastToGround(clientX: number, clientY: number, canvas: HTMLCanvasElement): THREE.Vector3 | null {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, hit)) return hit;
    return null;
  }
}
