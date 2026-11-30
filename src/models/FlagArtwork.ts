import * as THREE from 'three';
import { Team } from '../config';

const gold = '#f7d791';
const darkGold = '#ab7039';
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

function dragon(ctx: CanvasRenderingContext2D): void {
  const coils = 'M90 35 C106 45 106 67 88 76 C72 84 52 76 40 84 C28 92 40 108 56 105 C70 103 80 93 88 96 C82 96 79 105 67 111 C49 120 27 116 20 101 C9 77 35 65 59 68 C83 72 96 63 92 52 C90 46 82 44 76 49';
  trace(ctx, coils, '', darkGold, 16);
  trace(ctx, coils, '', gold, 11);
  trace(ctx, 'M29 81 Q34 81 36 87 M39 76 Q44 77 46 81 M52 74 Q56 75 58 80 M65 75 Q69 76 70 80 M77 74 Q82 75 84 78 M89 69 Q94 69 96 72 M97 58 Q101 58 103 60 M99 48 Q104 47 106 49 M26 96 Q25 99 28 103 M35 106 Q34 110 37 113 M50 108 Q48 112 50 115 M62 105 Q61 109 64 111', '', darkGold, 2);
  trace(ctx, 'M80 47 Q81 54 76 55 L70 48 L64 55 L62 45 L54 49 L57 39 L48 38 L54 31 L46 27 L55 24 L58 15 L65 23 L70 9 L75 23 L88 12 L85 27 L96 27 L92 33 L108 34 L112 40 L101 45 L91 43 L86 48 Z', gold, darkGold);
  trace(ctx, 'M89 43 Q101 49 114 44 M94 46 Q105 54 119 52', '', gold, 2);
  trace(ctx, 'M72 35 Q78 30 84 35 L79 39 Z M104 37 L109 38 L105 40 Z M89 40 L99 41 L97 44 Z', '#582a28');
  trace(ctx, 'M60 68 Q55 60 50 56 L41 57 L38 52 L31 57 L38 61 L29 66 L39 66 L42 72 L45 64 Q50 64 52 71 M69 81 Q72 91 80 90 L85 96 L89 93 L96 94 L91 88 L95 84 L86 87 L79 81', gold, darkGold);
  trace(ctx, 'M23 86 L16 79 L17 72 L24 74 L28 65 L33 71 L40 62 L44 69 M41 111 L32 118 L30 112 L24 117 L22 108', gold, darkGold);
  trace(ctx, 'M14 56 L17 50 L20 56 L17 62 Z M111 73 L115 65 L119 73 L115 81 Z M95 104 L98 98 L101 104 L98 110 Z', gold);
}

function eagle(ctx: CanvasRenderingContext2D): void {
  for (const side of [1, -1]) {
    ctx.save();
    ctx.translate(64, 0);
    ctx.scale(side, 1);
    trace(ctx, 'M2 49 C12 44 23 30 52 20 C55 19 59 15 62 11 L57 30 L47 40 L58 35 L51 50 L39 58 L50 54 L44 66 L32 72 L42 68 L36 79 L25 83 L31 82 L24 90 L15 90 L10 86 L3 82 Z', gold, darkGold);
    trace(ctx, 'M13 55 Q28 39 52 28 M15 62 Q30 57 45 46 M14 70 Q27 68 38 61 M12 77 Q21 77 31 72 M13 83 L24 82', '', darkGold, 2);
    trace(ctx, 'M6 86 L10 94 L17 96 L20 102 L15 102 L11 99 L7 103 L5 100 L8 96 L3 91', gold, darkGold);
    ctx.restore();
  }
  trace(ctx, 'M49 46 Q48 31 63 29 Q77 25 82 36 L94 40 L83 46 L76 41 Q72 42 72 49 Q82 64 75 80 L70 87 L77 106 L71 109 L65 103 L62 115 L57 109 L55 102 L49 108 L45 104 L54 86 Q43 73 49 46 Z', gold, darkGold, 2);
  trace(ctx, 'M67 34 Q74 32 77 36 L75 39 Z', '#263343');
  trace(ctx, 'M54 57 Q64 63 72 54 M52 69 Q63 77 74 67 M55 80 Q63 85 70 78', '', darkGold, 2);
}

const cache = new Map<string, THREE.CanvasTexture>();

export function flagArtwork(king: boolean, team: Team, gray: boolean): THREE.CanvasTexture {
  const layout = king ? 'main' : 'town';
  const key = `${layout}:${gray ? 'gray' : team}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  const w = canvas.width = king ? 640 : 320;
  const h = canvas.height = king ? 384 : 160;
  const ctx = canvas.getContext('2d')!;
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
  ctx.scale(size / 128, size / 128);
  if (king && !gray) {
    ctx.beginPath();
    ctx.arc(64, 64, 63, 0, 2 * Math.PI);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = braid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (team === 'ally') dragon(ctx);
    else eagle(ctx);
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
