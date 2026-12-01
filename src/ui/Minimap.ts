import type { ArenaMap, Team } from '../config';
import type { GroundPoint } from '../core/Arena';
import type { VisionCircle } from '../entities/FogLayer';

interface MinimapSite {
  team: Team | null;
  pos: GroundPoint;
  isMainBase: boolean;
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
const CENTER = SIZE / 2;
const MAP_PADDING = 14;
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
    canvas.setAttribute('aria-label', '战场小地图，己方位于下方');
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
    const left = CENTER - width / 2;
    const top = CENTER - depth / 2;
    // 玩家换边时旋转俯视图，与开局镜头朝向一致。
    const axis = viewer === 'ally' ? -scale : scale;

    context.clearRect(0, 0, SIZE, SIZE);
    context.fillStyle = '#323c30';
    context.fillRect(left, top, width, depth);
    context.fillStyle = '#424e3b';
    context.fillRect(left, CENTER, width, depth / 2);
    this.drawFog(context, state.vision, axis, [left, top, width, depth]);
    context.strokeStyle = '#857e6080';
    context.lineWidth = 1;
    context.strokeRect(left, top, width, depth);
    context.fillStyle = '#77725b66';
    context.fillRect(left, CENTER, width, 1);

    for (const site of state.sites) {
      const x = CENTER + site.pos.x * axis;
      const y = CENTER + site.pos.z * axis;
      const color = site.team === null ? NEUTRAL_MARKER : TEAM_MARKER[site.team];
      context.beginPath();
      if (site.isMainBase) {
        context.moveTo(x, y - 9);
        context.lineTo(x + 9, y);
        context.lineTo(x, y + 9);
        context.lineTo(x - 9, y);
        context.closePath();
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
      context.arc(CENTER + unit.pos.x * axis, CENTER + unit.pos.z * axis, 3.2, 0, Math.PI * 2);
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
    fog.clearRect(0, 0, SIZE, SIZE);
    fog.globalCompositeOperation = 'source-over';
    fog.fillStyle = 'rgba(15, 19, 14, 0.64)';
    fog.fillRect(...bounds);
    fog.globalCompositeOperation = 'destination-out';
    for (const circle of vision) {
      const x = CENTER + circle.x * axis;
      const y = CENTER + circle.z * axis;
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
