// ============ 轨道相机控制器 ============

import * as THREE from 'three';
import { ArenaMap, Team, getArenaViewScale } from '../config';
import type { GroundPoint } from './Arena';
import { MAX_TERRAIN_RELIEF, type ArenaTerrain } from './ArenaTerrain';

interface PointerPosition {
  x: number;
  y: number;
}

interface MouseGesture extends PointerPosition {
  id: number;
  button: 0 | 2;
  dragging: boolean;
  canDeploy: boolean;
}

const MOUSE_DRAG_SLOP = 4;
const TOUCH_TAP_SLOP = 8;
const TOUCH_TAP_DURATION = 500;
const FIELD_OF_VIEW = 50;
export const VIEW_ANGLES = [30, 45, 60, 75, 90] as const;
export type ViewAngle = (typeof VIEW_ANGLES)[number];
export const DEFAULT_VIEW_ANGLE: ViewAngle = 60;

function hasModifier(event: PointerEvent): boolean {
  return event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;
}

export class OrbitCamera {
  camera: THREE.PerspectiveCamera;
  private target = new THREE.Vector3();
  private distance = 49;
  private azimuth = Math.PI; // 水平角：棋盘调转，己方（z 负）靠近操作端（屏幕下方）
  private teamAzimuth = Math.PI;
  private presetElevation = THREE.MathUtils.degToRad(DEFAULT_VIEW_ANGLE);
  private elevation = this.presetElevation;
  private readonly minDistance = 12;
  private maxDistance = 60;
  private readonly minElevation = 0.35;
  private readonly maxElevation = THREE.MathUtils.degToRad(Math.max(...VIEW_ANGLES));
  private readonly coarsePointer: MediaQueryList;
  private lastPointerWasTouch = false;

  private mouse: MouseGesture | null = null;
  private readonly touches = new Map<number, PointerPosition>();
  private touchTap: (PointerPosition & { id: number; startedAt: number }) | null = null;
  private touchPair: [PointerPosition, PointerPosition] | null = null;
  private multiTouchGesture = false;

  constructor(
    canvas: HTMLCanvasElement,
    onGroundPress: (x: number, y: number, touch: boolean) => void,
    private readonly onViewAngleChange: (angle: number) => void,
  ) {
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
    this.coarsePointer = canvas.ownerDocument.defaultView!.matchMedia('(pointer: coarse)');
    const refreshView = () => {
      this.update();
      this.camera.updateMatrixWorld();
      this.reportViewAngle();
    };
    this.coarsePointer.addEventListener('change', refreshView);

    // 按在界面按钮上的第二根手指也会取消地图轻点。
    canvas.ownerDocument.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !e.isPrimary && this.touches.size > 0) {
        this.touchTap = null;
        this.multiTouchGesture = true;
      }
    }, { capture: true });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.button !== 0 && e.button !== 2) return;
      canvas.setPointerCapture(e.pointerId);
      const point = { x: e.clientX, y: e.clientY };
      const wasTouchView = this.touchView;
      this.lastPointerWasTouch = e.pointerType === 'touch';
      if (wasTouchView !== this.touchView) refreshView();
      if (e.pointerType === 'touch') {
        this.touchTap = this.touches.size === 0 && e.isPrimary
          ? { ...point, id: e.pointerId, startedAt: e.timeStamp }
          : null;
        this.touches.set(e.pointerId, point);
        if (!e.isPrimary || this.touches.size > 1) this.multiTouchGesture = true;
        if (this.touches.size === 2) this.updatePinch();
      } else if (e.button === 0 || e.button === 2) {
        this.mouse = {
          ...point, id: e.pointerId, button: e.button, dragging: false,
          canDeploy: e.button === 0 && !hasModifier(e),
        };
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        this.moveTouch(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      const mouse = this.mouse;
      if (mouse?.id !== e.pointerId) return;
      const buttons = mouse.button === 0 ? 1 : 2;
      if (hasModifier(e) || e.buttons !== buttons) mouse.canDeploy = false;
      if (e.buttons !== buttons) return;

      const dx = e.clientX - mouse.x;
      const dy = e.clientY - mouse.y;
      if (!mouse.dragging && Math.hypot(dx, dy) <= MOUSE_DRAG_SLOP) return;
      mouse.dragging = true;
      mouse.canDeploy = false;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (mouse.button === 0 && e.shiftKey && !this.touchView) this.rotate(dx, dy);
      else this.pan(mouse.button === 0 ? -dx : dx, dy);
    });
    const endPointer = (e: PointerEvent) => {
      const mouse = this.mouse;
      if (mouse?.id === e.pointerId) {
        this.mouse = null;
        if (e.type === 'pointerup' && e.button === 0 && mouse.canDeploy && !hasModifier(e)
          && Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) <= MOUSE_DRAG_SLOP) {
          onGroundPress(mouse.x, mouse.y, false);
        }
        return;
      }
      if (!this.touches.has(e.pointerId)) return;
      this.updatePinch();
      this.touches.delete(e.pointerId);
      if (this.touches.size === 0) this.multiTouchGesture = false;
      this.touchPair = null;
      this.updatePinch();
      const tap = this.touchTap;
      this.touchTap = null;
      if (e.type === 'pointerup' && tap?.id === e.pointerId
        && e.timeStamp - tap.startedAt <= TOUCH_TAP_DURATION
        && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) <= TOUCH_TAP_SLOP) {
        onGroundPress(tap.x, tap.y, true);
      }
    };
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('lostpointercapture', endPointer);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.mouse) this.mouse.canDeploy = false;
      this.zoom(1 + e.deltaY * 0.00042);
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private get touchView(): boolean {
    return this.coarsePointer.matches || this.lastPointerWasTouch;
  }

  private get viewAzimuth(): number {
    return this.touchView ? this.teamAzimuth : this.azimuth;
  }

  private get viewElevation(): number {
    return this.touchView ? this.presetElevation : this.elevation;
  }

  private reportViewAngle(): void {
    this.onViewAngleChange(THREE.MathUtils.radToDeg(this.viewElevation));
  }

  private moveTouch(id: number, next: PointerPosition): void {
    const previous = this.touches.get(id);
    if (!previous) return;
    // 双指缩放结束后等待松开剩余手指，避免松手时意外平移。
    if (this.touches.size === 1 && !this.multiTouchGesture) {
      if (this.touchTap && Math.hypot(next.x - this.touchTap.x, next.y - this.touchTap.y) <= TOUCH_TAP_SLOP) return;
      this.touchTap = null;
      this.pan(previous.x - next.x, next.y - previous.y);
    }
    this.touches.set(id, next);
  }

  private updatePinch(): void {
    const [first, second] = this.touches.values();
    if (!first || !second) return;
    const [oldFirst, oldSecond] = this.touchPair ?? [first, second];
    this.touchPair = [first, second];
    if (first === oldFirst && second === oldSecond) return;
    // 同一帧采样两个触点，只用它们之间的距离改变缩放。
    const span = Math.hypot(first.x - second.x, first.y - second.y);
    const oldSpan = Math.hypot(oldFirst.x - oldSecond.x, oldFirst.y - oldSecond.y);
    if (span > 0 && oldSpan > 0) this.zoom(oldSpan / span);
  }

  private rotate(dx: number, dy: number): void {
    this.azimuth -= dx * 0.008;
    const elevation = THREE.MathUtils.clamp(this.elevation + dy * 0.004, this.minElevation, this.maxElevation);
    if (elevation !== this.elevation) {
      this.elevation = elevation;
      this.reportViewAngle();
    }
  }

  private pan(dx: number, dy: number): void {
    const scale = this.distance * 0.0012;
    const azimuth = this.viewAzimuth;
    const cos = Math.cos(azimuth);
    const sin = Math.sin(azimuth);
    this.target.x += (dx * cos - dy * sin) * scale;
    this.target.z -= (dx * sin + dy * cos) * scale;
  }

  private zoom(factor: number): void {
    this.distance = THREE.MathUtils.clamp(this.distance * factor, this.minDistance, this.maxDistance);
  }

  faceTeam(team: Team, arena: ArenaMap): void {
    const scale = getArenaViewScale(arena);
    this.teamAzimuth = team === 'ally' ? Math.PI : 0;
    this.azimuth = this.teamAzimuth;
    this.distance = 49 * scale;
    this.maxDistance = 60 * scale;
    this.camera.far = 200 * scale;
    this.camera.updateProjectionMatrix();
    this.elevation = this.presetElevation;
    // 焦点向己方偏移，为主基地与底部手牌之间留出空间。
    this.focusOn({ x: 0, z: (team === 'ally' ? -1 : 1) * arena.depth * 0.225 });
    this.reportViewAngle();
  }

  focusOn({ x, z }: GroundPoint): void {
    this.target.set(x, 0, z);
    this.update();
    this.camera.updateMatrixWorld();
  }

  setViewAngle(angle: ViewAngle): void {
    this.presetElevation = THREE.MathUtils.degToRad(angle);
    this.elevation = this.presetElevation;
    this.update();
    this.camera.updateMatrixWorld();
    this.onViewAngleChange(angle);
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
    const azimuth = this.viewAzimuth;
    const elevation = this.viewElevation;
    const sinAzimuth = Math.sin(azimuth);
    const cosAzimuth = Math.cos(azimuth);
    const sinElevation = Math.sin(elevation);
    const cosElevation = elevation === Math.PI / 2 ? 0 : Math.cos(elevation);
    this.camera.position.set(
      this.target.x + this.distance * sinAzimuth * cosElevation,
      this.target.y + this.distance * sinElevation,
      this.target.z + this.distance * cosAzimuth * cosElevation,
    );
    // 正俯视时仍按棋盘朝向确定屏幕上方。
    this.camera.up.set(-sinAzimuth * sinElevation, cosElevation, -cosAzimuth * sinElevation);
    this.camera.lookAt(this.target);
  }

  /** 把屏幕坐标投射到地面（用于部署单位） */
  raycastToGround(clientX: number, clientY: number, canvas: HTMLCanvasElement, terrain: ArenaTerrain): THREE.Vector3 | null {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    this.camera.updateMatrixWorld();
    raycaster.setFromCamera(ndc, this.camera);
    const ray = raycaster.ray;
    if (ray.direction.y >= 0) return null;

    // Search only the shallow vertical band around the board, using the same heights as the mesh.
    let near = (MAX_TERRAIN_RELIEF - ray.origin.y) / ray.direction.y;
    let far = (-MAX_TERRAIN_RELIEF - ray.origin.y) / ray.direction.y;
    const hit = new THREE.Vector3();
    for (let step = 0; step < 14; step++) {
      const distance = (near + far) / 2;
      ray.at(distance, hit);
      if (hit.y > terrain.heightAt(hit.x, hit.z)) near = distance;
      else far = distance;
    }
    return ray.at((near + far) / 2, hit);
  }
}
