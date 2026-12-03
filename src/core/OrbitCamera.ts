// ============ 轨道相机控制器 ============

import * as THREE from 'three';
import { ArenaMap, Team, getArenaViewScale } from '../config';
import type { GroundPoint } from './Arena';
import { MAX_TERRAIN_RELIEF, type ArenaTerrain } from './ArenaTerrain';

export interface PointerPosition {
  x: number;
  y: number;
}

interface MouseGesture extends PointerPosition {
  id: number;
  button: 0 | 1 | 2;
  dragging: boolean;
  canDeploy: boolean;
}

const MOUSE_DRAG_SLOP = 4;
const MOUSE_BUTTON_MASKS = [1, 4, 2] as const;
const RIGHT_DRAG_PAN_GAIN = 1.6;
const TOUCH_TAP_SLOP = 8;
const TOUCH_TAP_DURATION = 500;
const FIELD_OF_VIEW = 50;
const PAN_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const KEYBOARD_PAN_SPEED = 480;
const EDGE_PAN_WIDTH_FRACTION = 0.1;
const EDGE_PAN_DWELL_MS = 66;
const EDGE_PAN_HOVER_SLOP = 4;
const EDGE_PAN_SPEED = 840;
const KEYBOARD_CONTROLS = 'input, select, textarea, [contenteditable]:not([contenteditable="false"]), dialog';
export const VIEW_ANGLES = [30, 45, 60, 75, 90] as const;
export type ViewAngle = (typeof VIEW_ANGLES)[number];
export const DEFAULT_VIEW_ANGLE: ViewAngle = 60;

function hasModifier(event: PointerEvent | KeyboardEvent): boolean {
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
  private readonly panKeys = new Set<string>();
  private readonly edgePanDirection = new THREE.Vector2();
  private edgePanHover: (PointerPosition & { readyAt: number }) | null = null;
  private arena: ArenaMap | null = null;

  private mouse: MouseGesture | null = null;
  private readonly touches = new Map<number, PointerPosition>();
  private touchTap: (PointerPosition & { id: number; startedAt: number }) | null = null;
  private touchPair: [PointerPosition, PointerPosition] | null = null;
  private multiTouchGesture = false;
  private touchBoxMode = false;
  private boxOrigin: (PointerPosition & { id: number }) | null = null;
  private boxDragging = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    onGroundPress: (x: number, y: number, touch: boolean) => void,
    private readonly onViewAngleChange: (angle: number) => void,
    private readonly onSelectionBox: (start: PointerPosition | null, end: PointerPosition, complete: boolean) => void,
    private readonly canControl: () => boolean,
  ) {
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
    const document = canvas.ownerDocument;
    const window = document.defaultView!;
    this.coarsePointer = window.matchMedia('(pointer: coarse)');
    const refreshView = () => {
      this.update();
      this.camera.updateMatrixWorld();
      this.reportViewAngle();
    };
    this.coarsePointer.addEventListener('change', refreshView);

    const clearPanKeys = () => this.panKeys.clear();
    const clearPanning = () => { clearPanKeys(); this.stopEdgePan(); };
    const trackEdgePan = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.buttons !== 0 || !this.canControl()) {
        this.stopEdgePan();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const margin = Math.min(rect.width * EDGE_PAN_WIDTH_FRACTION, rect.height / 2);
      if (margin === 0) {
        this.stopEdgePan();
        return;
      }
      const left = Math.max(0, rect.left + margin - event.clientX);
      const right = Math.max(0, event.clientX - rect.right + margin);
      const top = Math.max(0, rect.top + margin - event.clientY);
      const bottom = Math.max(0, event.clientY - rect.bottom + margin);
      this.edgePanDirection.set(right - left, top - bottom).divideScalar(margin).clampLength(0, 1);
      if (this.edgePanDirection.lengthSq() === 0) {
        this.stopEdgePan();
        return;
      }
      const hover = this.edgePanHover;
      if (!hover || Math.hypot(event.clientX - hover.x, event.clientY - hover.y) > EDGE_PAN_HOVER_SLOP) {
        this.edgePanHover = { x: event.clientX, y: event.clientY, readyAt: event.timeStamp + EDGE_PAN_DWELL_MS };
        canvas.classList.remove('edge-panning');
      }
    };
    canvas.addEventListener('pointerenter', trackEdgePan);
    canvas.addEventListener('pointermove', trackEdgePan);
    canvas.addEventListener('pointerleave', this.stopEdgePan);
    canvas.addEventListener('pointercancel', this.stopEdgePan);
    document.addEventListener('keydown', (event) => {
      if (!PAN_KEYS.has(event.key) || event.defaultPrevented || hasModifier(event) || !this.canControl()) return;
      if (event.target instanceof Element && event.target.closest(KEYBOARD_CONTROLS)) return;
      event.preventDefault();
      if (event.repeat) return;
      this.panKeys.add(event.key);
      this.update(1 / 60);
    });
    document.addEventListener('keyup', (event) => this.panKeys.delete(event.key), { capture: true });
    document.addEventListener('focusin', (event) => {
      if (event.target instanceof Element && event.target.closest(KEYBOARD_CONTROLS)) clearPanKeys();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearPanning();
    });
    window.addEventListener('blur', clearPanning);

    // 按在界面按钮上的第二根手指也会取消地图轻点。
    canvas.ownerDocument.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !e.isPrimary && this.touches.size > 0) {
        this.touchTap = null;
        this.multiTouchGesture = true;
        this.endBox();
      }
    }, { capture: true });
    canvas.addEventListener('pointerdown', (e) => {
      this.stopEdgePan();
      const button = e.button;
      if (!this.canControl() || (button !== 0 && button !== 1 && button !== 2)) return;
      if (button === 1) e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const point = { x: e.clientX, y: e.clientY };
      const wasTouchView = this.touchView;
      this.lastPointerWasTouch = e.pointerType === 'touch';
      if (wasTouchView !== this.touchView) refreshView();
      const touch = e.pointerType === 'touch';
      const startBox = e.isPrimary && button === 0 && !hasModifier(e)
        && (!touch || (this.touchBoxMode && this.touches.size === 0));
      if (startBox) {
        this.boxOrigin = { ...point, id: e.pointerId };
      }
      if (touch) {
        this.touchTap = this.touches.size === 0 && e.isPrimary && !startBox
          ? { ...point, id: e.pointerId, startedAt: e.timeStamp }
          : null;
        this.touches.set(e.pointerId, point);
        if (!e.isPrimary || this.touches.size > 1) this.multiTouchGesture = true;
        if (this.touches.size === 2) this.updatePinch();
      } else {
        this.mouse = {
          ...point, id: e.pointerId, button, dragging: false,
          canDeploy: button === 0 && !hasModifier(e),
        };
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        this.moveTouch(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      const mouse = this.mouse;
      if (mouse?.id !== e.pointerId || !this.canControl()) return;
      const buttons = MOUSE_BUTTON_MASKS[mouse.button];
      if (hasModifier(e) || e.buttons !== buttons) mouse.canDeploy = false;
      if (e.buttons !== buttons) return;

      const dx = e.clientX - mouse.x;
      const dy = e.clientY - mouse.y;
      if (!mouse.dragging && Math.hypot(dx, dy) <= MOUSE_DRAG_SLOP) return;
      mouse.dragging = true;
      mouse.canDeploy = false;
      if (this.moveBox(e.pointerId, { x: e.clientX, y: e.clientY }, MOUSE_DRAG_SLOP)) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (mouse.button === 0 && e.shiftKey && !this.touchView) this.rotate(dx, dy);
      else if (mouse.button === 2) this.pan(dx * RIGHT_DRAG_PAN_GAIN, -dy * RIGHT_DRAG_PAN_GAIN);
      else this.pan(-dx, dy);
    });
    const endPointer = (e: PointerEvent) => {
      const origin = this.boxOrigin;
      if (origin?.id === e.pointerId) {
        const complete = e.type === 'pointerup' && this.boxDragging;
        this.endBox();
        if (complete) this.onSelectionBox(origin, { x: e.clientX, y: e.clientY }, true);
      }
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
      if (!this.moveBox(id, next, TOUCH_TAP_SLOP)) this.pan(previous.x - next.x, next.y - previous.y);
    }
    this.touches.set(id, next);
  }

  get touchBoxSelection(): boolean {
    return this.touchBoxMode;
  }

  setTouchBoxSelection(enabled: boolean): void {
    this.touchBoxMode = enabled;
    this.endBox();
    this.touchTap = null;
    if (this.mouse?.button === 0) this.mouse = null;
  }

  private moveBox(id: number, point: PointerPosition, slop: number): boolean {
    const origin = this.boxOrigin;
    if (!origin || origin.id !== id) return false;
    this.boxDragging ||= Math.hypot(point.x - origin.x, point.y - origin.y) > slop;
    if (this.boxDragging) this.onSelectionBox(origin, point, false);
    return true;
  }

  private endBox(): void {
    if (this.boxOrigin) this.onSelectionBox(null, this.boxOrigin, false);
    this.boxOrigin = null;
    this.boxDragging = false;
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
    if (this.arena) {
      this.target.x = THREE.MathUtils.clamp(this.target.x, -this.arena.width / 2, this.arena.width / 2);
      this.target.z = THREE.MathUtils.clamp(this.target.z, -this.arena.depth / 2, this.arena.depth / 2);
    }
  }

  private readonly stopEdgePan = (): void => {
    this.edgePanHover = null;
    this.edgePanDirection.set(0, 0);
    this.canvas.classList.remove('edge-panning');
  };

  private zoom(factor: number): void {
    this.distance = THREE.MathUtils.clamp(this.distance * factor, this.minDistance, this.maxDistance);
  }

  faceTeam(team: Team, arena: ArenaMap): void {
    this.arena = arena;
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

  get focus(): Readonly<THREE.Vector3> {
    return this.target;
  }

  focusOn({ x, z }: GroundPoint): void {
    this.stopEdgePan();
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
    this.stopEdgePan();
    this.camera.aspect = aspect;
    // 竖屏拉宽纵向视角，让棋盘宽度仍落在画布内。
    const halfFov = THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2);
    this.camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(halfFov) * Math.max(1, 0.95 / aspect)));
    this.camera.updateProjectionMatrix();
  }

  update(dt = 0): void {
    this.updatePinch();
    if (!this.canControl()) {
      this.panKeys.clear();
      this.stopEdgePan();
    }
    if (dt > 0) {
      const edgePanning = this.panKeys.size === 0 && this.edgePanHover !== null
        && performance.now() >= this.edgePanHover.readyAt;
      this.canvas.classList.toggle('edge-panning', edgePanning);
      if (this.panKeys.size) {
        const dx = Number(this.panKeys.has('ArrowRight')) - Number(this.panKeys.has('ArrowLeft'));
        const dy = Number(this.panKeys.has('ArrowUp')) - Number(this.panKeys.has('ArrowDown'));
        const step = KEYBOARD_PAN_SPEED * dt / Math.max(1, Math.hypot(dx, dy));
        this.pan(dx * step, dy * step);
      } else if (edgePanning) {
        const { x, y } = this.edgePanDirection;
        this.pan(x * EDGE_PAN_SPEED * dt, y * EDGE_PAN_SPEED * dt);
      }
    }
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
    if (!rect.width || !rect.height || clientX < rect.left || clientX >= rect.right
      || clientY < rect.top || clientY >= rect.bottom) return null;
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
