import type { ArenaMap, Team } from '../config';
import type { GroundPoint } from '../core/Arena';
import type { VisionCircle } from '../entities/FogLayer';
import { bindTranslation } from './Language';

interface MinimapSite {
  team: Team | null;
  pos: GroundPoint;
  isMainBase: boolean;
  isLargeTown: boolean;
}

interface MinimapUnit {
  team: Team;
  pos: GroundPoint;
}

export interface MinimapState {
  sites: readonly MinimapSite[];
  units: readonly MinimapUnit[];
  vision: readonly VisionCircle[];
}

const SIZE = 256;
const MAP_PADDING = 6;
const TEAM_MARKER: Record<Team, string> = { ally: '#da846e', enemy: '#a3c3d7' };
const NEUTRAL_MARKER = '#b5b29a';

export class Minimap {
  private readonly context: CanvasRenderingContext2D | null;
  private readonly fog: CanvasRenderingContext2D | null;

  constructor(root: HTMLElement) {
    const canvas = root.ownerDocument.createElement('canvas');
    canvas.id = 'battle-minimap';
    canvas.width = SIZE;
    canvas.height = SIZE;
    canvas.setAttribute('role', 'img');
    bindTranslation(canvas, 'aria-label', '战场小地图，己方位于下方', 'Battlefield minimap, with your side at the bottom');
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
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const left = centerX - width / 2;
    const top = centerY - depth / 2;
    // 玩家换边时旋转俯视图，与开局镜头朝向一致。
    const axis = viewer === 'ally' ? -scale : scale;

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.fillStyle = '#323c30';
    context.fillRect(left, top, width, depth);
    context.fillStyle = '#424e3b';
    context.fillRect(left, centerY, width, depth / 2);
    this.drawFog(context, state.vision, axis, [left, top, width, depth]);
    context.strokeStyle = '#857e6080';
    context.lineWidth = 1;
    context.strokeRect(left, top, width, depth);
    context.fillStyle = '#77725b66';
    context.fillRect(left, centerY, width, 1);

    for (const site of state.sites) {
      const x = centerX + site.pos.x * axis;
      const y = centerY + site.pos.z * axis;
      const color = site.team === null ? NEUTRAL_MARKER : TEAM_MARKER[site.team];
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
      context.stroke();
      if (!site.isMainBase) continue;

      context.fillStyle = color;
      context.fillRect(x - 2.5, y - 2.5, 5, 5);
    }

    for (const unit of state.units) {
      context.beginPath();
      context.arc(centerX + unit.pos.x * axis, centerY + unit.pos.z * axis, 3.2, 0, Math.PI * 2);
      context.fillStyle = TEAM_MARKER[unit.team];
      context.strokeStyle = '#181e17';
      context.lineWidth = 1.2;
      context.fill();
      context.stroke();
    }
  }

  private drawFog(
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
    context.drawImage(fog.canvas, 0, 0);
  }
}
