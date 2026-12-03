import { Frustum, Matrix4, type PerspectiveCamera, type Plane } from 'three';
import type { ArenaMap, Team } from '../config';
import type { GroundPoint } from '../core/Arena';
import type { VisionCircle } from '../entities/FogLayer';
import { bindTranslation } from './Language';

interface MinimapSite {
  team: Team | null;
  occupyTeam: Team | null;
  flashUntil: number;
  pos: GroundPoint;
  isMainBase: boolean;
  isLargeTown: boolean;
}

interface MinimapUnit {
  team: Team;
  pos: GroundPoint;
  kind: 'infantry' | 'vehicle' | 'aircraft';
  changingDeployment: boolean;
}

export interface MinimapState {
  time: number;
  sites: readonly MinimapSite[];
  units: readonly MinimapUnit[];
  vision: readonly VisionCircle[];
}

interface MapLayout {
  arena: ArenaMap;
  state: MinimapState;
  axis: number;
  bounds: [number, number, number, number];
}

/** Slice the camera frustum with the tactical ground plane inside the arena. */
function groundInView({ width, depth }: ArenaMap, planes: readonly Plane[]): GroundPoint[] {
  const x = width / 2;
  const z = depth / 2;
  let area: GroundPoint[] = [{ x: -x, z: -z }, { x, z: -z }, { x, z }, { x: -x, z }];
  for (const { normal, constant } of planes) {
    if (area.length === 0) break;
    const clipped: GroundPoint[] = [];
    let previous = area[area.length - 1];
    let before = normal.x * previous.x + normal.z * previous.z + constant;
    for (const point of area) {
      const after = normal.x * point.x + normal.z * point.z + constant;
      if ((before < 0) !== (after < 0)) {
        const t = before / (before - after);
        clipped.push({ x: previous.x + (point.x - previous.x) * t, z: previous.z + (point.z - previous.z) * t });
      }
      if (after >= 0) clipped.push(point);
      previous = point;
      before = after;
    }
    area = clipped;
  }
  return area;
}

const SIZE = 256;
const MAP_PADDING = 6;
const TEAM_MARKER: Record<Team, string> = { ally: '#da846e', enemy: '#a3c3d7' };
const NEUTRAL_MARKER = '#b5b29a';

export class Minimap {
  private readonly context: CanvasRenderingContext2D | null;
  private readonly fog: CanvasRenderingContext2D | null;
  private readonly projection = new Matrix4();
  private readonly lastProjection = new Matrix4();
  private readonly frustum = new Frustum();
  private layout: MapLayout | null = null;
  private viewportArena?: ArenaMap;
  private viewport: readonly GroundPoint[] = [];

  constructor(root: HTMLElement, private readonly camera: PerspectiveCamera, activate: (point: GroundPoint) => void) {
    const canvas = root.ownerDocument.createElement('canvas');
    canvas.id = 'battle-minimap';
    canvas.width = SIZE;
    canvas.height = SIZE;
    canvas.setAttribute('role', 'button');
    canvas.tabIndex = 0;
    bindTranslation(canvas, 'aria-label', '战场小地图。点击定位镜头', 'Battlefield minimap. Click to center the camera.');
    canvas.addEventListener('click', (event) => {
      if (!this.layout || !canvas.clientWidth || !canvas.clientHeight) return;
      const { axis, bounds: [left, top, width, depth] } = this.layout;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left - canvas.clientLeft) * canvas.width / canvas.clientWidth;
      const y = (event.clientY - rect.top - canvas.clientTop) * canvas.height / canvas.clientHeight;
      if (x < left || x > left + width || y < top || y > top + depth) return;
      activate({ x: (x - canvas.width / 2) / axis, z: (y - canvas.height / 2) / axis });
    });
    canvas.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate({ x: 0, z: 0 });
    });
    this.context = canvas.getContext('2d');
    root.appendChild(canvas);

    const fogCanvas = root.ownerDocument.createElement('canvas');
    fogCanvas.width = SIZE;
    fogCanvas.height = SIZE;
    this.fog = fogCanvas.getContext('2d');
  }

  update(arena: ArenaMap, state: MinimapState, viewer: Team): void {
    const context = this.context;
    if (!context) return;
    const scale = (SIZE - 2 * MAP_PADDING) / Math.max(arena.width, arena.depth);
    const width = arena.width * scale;
    const depth = arena.depth * scale;
    const canvasWidth = Math.ceil(width) + 2 * MAP_PADDING;
    const canvasHeight = Math.ceil(depth) + 2 * MAP_PADDING;
    if (context.canvas.width !== canvasWidth) context.canvas.width = canvasWidth;
    if (context.canvas.height !== canvasHeight) context.canvas.height = canvasHeight;
    // 玩家换边时旋转俯视图，与开局镜头朝向一致。
    const axis = viewer === 'ally' ? -scale : scale;
    const bounds: MapLayout['bounds'] = [(canvasWidth - width) / 2, (canvasHeight - depth) / 2, width, depth];
    this.layout = { arena, state, axis, bounds };
    this.updateFog(context, state.vision, axis, bounds);
    this.projectViewport();
    this.paint();
  }

  updateViewport(): void {
    if (this.projectViewport()) this.paint();
  }

  private projectViewport(): boolean {
    const arena = this.layout?.arena;
    if (!arena) return false;
    this.camera.updateMatrixWorld();
    this.projection.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    if (this.viewportArena === arena && this.lastProjection.equals(this.projection)) return false;
    this.viewportArena = arena;
    this.lastProjection.copy(this.projection);
    this.frustum.setFromProjectionMatrix(this.projection);
    this.viewport = groundInView(arena, this.frustum.planes);
    return true;
  }

  private paint(): void {
    const context = this.context;
    if (!context || !this.layout) return;
    const { state, axis, bounds: [left, top, width, depth] } = this.layout;
    const { width: canvasWidth, height: canvasHeight } = context.canvas;
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.fillStyle = '#323c30';
    context.fillRect(left, top, width, depth);
    context.fillStyle = '#424e3b';
    context.fillRect(left, centerY, width, depth / 2);
    if (this.fog) context.drawImage(this.fog.canvas, 0, 0);
    context.strokeStyle = '#857e6080';
    context.lineWidth = 1;
    context.strokeRect(left, top, width, depth);
    context.fillStyle = '#77725b66';
    context.fillRect(left, centerY, width, 1);

    if (this.viewport.length >= 3) {
      const [first, ...rest] = this.viewport;
      context.save();
      context.beginPath();
      context.moveTo(centerX + first.x * axis, centerY + first.z * axis);
      for (const { x, z } of rest) context.lineTo(centerX + x * axis, centerY + z * axis);
      context.closePath();
      context.setLineDash([7, 5]);
      context.lineWidth = 2;
      context.strokeStyle = '#eee6cc';
      context.globalAlpha = 0.6;
      context.stroke();
      context.restore();
    }

    for (const site of state.sites) {
      const x = centerX + site.pos.x * axis;
      const y = centerY + site.pos.z * axis;
      const flashing = !site.isMainBase && (site.occupyTeam !== null || site.flashUntil > state.time);
      const colorTeam = site.occupyTeam ?? site.team;
      const color = colorTeam === null ? NEUTRAL_MARKER : TEAM_MARKER[colorTeam];
      context.beginPath();
      if (site.isMainBase) {
        context.moveTo(x, y - 9);
        context.lineTo(x + 9, y);
        context.lineTo(x, y + 9);
        context.lineTo(x - 9, y);
        context.closePath();
      } else if (site.isLargeTown) {
        context.rect(x - 6, y - 6, 12, 12);
      } else {
        context.arc(x, y, 5.3, 0, Math.PI * 2);
      }
      context.strokeStyle = color;
      context.lineWidth = 2;
      if (flashing) context.globalAlpha = 0.62 + 0.38 * Math.cos(state.time * Math.PI * 2 / 0.8);
      context.stroke();
      context.globalAlpha = 1;
      if (!site.isMainBase) continue;

      context.fillStyle = color;
      context.fillRect(x - 2.5, y - 2.5, 5, 5);
    }

    for (const unit of state.units) {
      const x = centerX + unit.pos.x * axis;
      const y = centerY + unit.pos.z * axis;
      context.beginPath();
      if (unit.kind === 'aircraft') {
        context.moveTo(x, y - 2.8);
        context.lineTo(x + 2.7, y + 1.9);
        context.lineTo(x - 2.7, y + 1.9);
        context.closePath();
      } else if (unit.kind === 'vehicle') {
        context.rect(x - 2.2, y - 2.2, 4.4, 4.4);
      } else {
        context.arc(x, y, 2.2, 0, Math.PI * 2);
      }
      context.fillStyle = TEAM_MARKER[unit.team];
      if (unit.changingDeployment) context.globalAlpha = 0.60 + 0.40 * Math.cos(state.time * Math.PI * 2 / 0.8);
      context.fill();
      context.globalAlpha = 1;
    }
  }

  private updateFog(
    context: CanvasRenderingContext2D,
    vision: readonly VisionCircle[],
    axis: number,
    bounds: [number, number, number, number],
  ): void {
    const fog = this.fog;
    if (!fog) return;
    const { width, height } = context.canvas;
    if (fog.canvas.width !== width) fog.canvas.width = width;
    if (fog.canvas.height !== height) fog.canvas.height = height;
    fog.clearRect(0, 0, width, height);
    fog.globalCompositeOperation = 'source-over';
    fog.fillStyle = 'rgba(15, 19, 14, 0.64)';
    fog.fillRect(...bounds);
    fog.globalCompositeOperation = 'destination-out';
    for (const circle of vision) {
      const x = width / 2 + circle.x * axis;
      const y = height / 2 + circle.z * axis;
      const radius = circle.radius * Math.abs(axis);
      if (radius <= 0) continue;
      const gradient = fog.createRadialGradient(x, y, radius * 0.78, x, y, radius);
      gradient.addColorStop(0, '#000');
      gradient.addColorStop(1, 'transparent');
      fog.fillStyle = gradient;
      fog.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }
}
