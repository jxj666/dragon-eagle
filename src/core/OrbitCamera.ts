// ============ 轨道相机控制器 ============

import * as THREE from 'three';
import { ArenaMap, Team, getArenaViewScale } from '../config';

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

  // 交互状态
  private dragging = false;
  private lastX = 0;
  private lastY = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);

    canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      // 左键拖动旋转视角；右键拖动平移目标
      if (e.buttons === 1) {
        this.azimuth -= dx * 0.008;
        this.elevation = Math.max(this.minElevation, Math.min(this.maxElevation, this.elevation + dy * 0.004));
      } else if (e.buttons === 2) {
        const f = this.distance * 0.0012;
        const c = Math.cos(this.azimuth);
        const s = Math.sin(this.azimuth);
        this.target.x += (dx * c - dy * s) * f;
        this.target.z -= (dx * s + dy * c) * f;
      }
    });
    canvas.addEventListener('pointerup', () => (this.dragging = false));
    canvas.addEventListener('pointercancel', () => (this.dragging = false));
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomedDistance = this.distance * (1 + e.deltaY * 0.00042);
      this.distance = Math.max(this.minDistance, Math.min(this.maxDistance, zoomedDistance));
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  faceTeam(team: Team, arena: ArenaMap): void {
    const scale = getArenaViewScale(arena);
    // 焦点向己方偏移，为主旗与底部手牌之间留出空间。
    this.target.set(0, 0, (team === 'ally' ? -1 : 1) * arena.depth * 0.225);
    this.azimuth = team === 'ally' ? Math.PI : 0;
    this.distance = 49 * scale;
    this.maxDistance = 60 * scale;
    this.camera.far = 200 * scale;
    this.elevation = 1.05;
    this.update(this.camera.aspect);
    this.camera.updateMatrixWorld();
  }

  update(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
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
