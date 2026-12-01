import * as THREE from 'three';
import { Team } from '../config';
import { drawTeamEmblem, TEAM_EMBLEM_SIZE } from './TeamEmblem';
import { MODEL_DETAIL } from './ModelDetail';

const gold = '#f7d791';
const clothColors = {
  main: { ally: ['#bb4141', '#682635', gold], enemy: ['#4779a8', '#233d69', '#eddcb0'] },
  town: { ally: ['#b62332', '#661320', gold], enemy: ['#265eb2', '#152d64', '#eddcb0'] },
  neutral: ['#758183', '#505a5c', '#c6cfca'],
} as const;

function trace(ctx: CanvasRenderingContext2D, data: string, fill: string, stroke?: string, width = 1.5): void {
  const path = new Path2D(data);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }
}

const cache = new Map<string, THREE.CanvasTexture>();

export function flagArtwork(king: boolean, team: Team, gray: boolean): THREE.CanvasTexture {
  const layout = king ? 'main' : 'town';
  const key = `${layout}:${gray ? 'gray' : team}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  const w = king ? 640 : 320;
  const h = king ? 384 : 160;
  canvas.width = w * MODEL_DETAIL;
  canvas.height = h * MODEL_DETAIL;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(MODEL_DETAIL, MODEL_DETAIL);
  const [light, dark, braid] = gray ? clothColors.neutral : clothColors[layout][team];
  const dye = ctx.createLinearGradient(0, 0, w, h);
  dye.addColorStop(0, dark);
  dye.addColorStop(0.41, light);
  dye.addColorStop(1, dark);
  ctx.fillStyle = dye;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 246, 219, 0.09)';
  for (let y = 1; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  ctx.fillStyle = 'rgba(30, 18, 25, 0.10)';
  for (let x = 2; x < w; x += 5) ctx.fillRect(x, 0, 1, h);
  ctx.strokeStyle = braid;
  ctx.lineWidth = king ? 7 : 4;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(21, 20, w - 42, h - 40);
  ctx.setLineDash([]);

  ctx.save();
  const size = h / (king ? 1.36 : 2.0);
  ctx.translate((w - size) / 2, (h - size) / 2);
  ctx.scale(size / TEAM_EMBLEM_SIZE, size / TEAM_EMBLEM_SIZE);
  if (king && !gray) {
    ctx.beginPath();
    ctx.arc(64, 64, 63, 0, 2 * Math.PI);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = braid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawTeamEmblem(ctx, team, braid);
  } else {
    trace(ctx, 'M64 4 L116 64 L64 124 L12 64 Z M64 21 L101 64 L64 107 L27 64 Z', '', braid, 5);
    trace(ctx, 'M64 38 L84 64 L64 90 L44 64 Z', braid);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}
