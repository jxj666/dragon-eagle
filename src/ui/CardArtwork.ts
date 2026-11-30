import { PieceDesign, pieceFamily } from '../models/PieceDesign';

function shape(ctx: CanvasRenderingContext2D, path: string, fill: string, stroke = '#182824'): void {
  const outline = new Path2D(path);
  ctx.fillStyle = fill;
  ctx.fill(outline);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke(outline);
}

function line(ctx: CanvasRenderingContext2D, path: string, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D(path));
}

function infantryBadge(ctx: CanvasRenderingContext2D, eagle: boolean): void {
  const uniform = eagle ? '#a29a75' : '#84a779';
  const light = eagle ? '#d2c5a0' : '#b9d49c';
  shape(ctx, 'M32 96 L35 76 L45 66 L54 65 L52 59 L69 58 L71 66 L86 71 L94 82 L98 96 Z', uniform);
  shape(ctx, 'M45 69 L52 75 L73 75 L79 68 L88 77 L86 96 L42 96 L39 79 Z', '#53675a');
  shape(ctx, 'M49 42 Q49 30 60 29 Q73 28 76 41 L76 50 L71 59 Q65 67 57 62 L51 55 Z', '#e4b286');
  shape(ctx, 'M44 46 L44 39 Q45 24 59 20 Q76 19 81 33 L83 44 L71 42 L63 47 Z', uniform);
  shape(ctx, 'M44 44 L58 41 L72 39 L85 41 L80 47 L64 46 L54 49 Z', light);
  line(ctx, 'M49 34 Q54 24 67 24 M55 51 L58 54 M70 53 L73 52 M58 58 L63 59', '#415c50');
  shape(ctx, 'M22 94 L18 88 L34 77 L40 79 L45 75 L64 64 L67 58 L76 54 L80 56 L103 43 L105 47 L83 62 L79 61 L75 68 L67 71 L66 83 L61 86 L57 76 L43 85 L35 86 Z', '#354845');
  shape(ctx, eagle ? 'M53 69 L57 61 L65 57 L71 59 L68 64 Z' : 'M57 66 L57 62 L67 56 L71 58 L69 62 Z', light);
  line(ctx, 'M43 80 L56 73 M72 65 L80 59 M29 90 L37 84', '#a7b3a5');
  shape(ctx, 'M73 76 L77 70 L83 70 L86 74 L83 79 L77 80 Z', '#e4b286');
  shape(ctx, 'M50 84 L56 80 L62 81 L64 86 L59 89 L54 88 Z', '#e4b286');
}

function vehicleBadge(ctx: CanvasRenderingContext2D, design: PieceDesign): void {
  const family = pieceFamily(design);
  const tank = family === 'tank';
  const sand = design === 'bradley' || design === 'abrams';
  const body = sand ? '#c3b087' : tank ? '#9bb8bc' : '#a7b886';
  const light = sand ? '#e6d2a1' : tank ? '#ccdfe0' : '#d0dbaa';
  const dark = sand ? '#766a56' : tank ? '#577482' : '#687854';
  shape(ctx, 'M24 65 L84 61 L100 69 L103 79 L95 91 L25 94 L14 85 L15 76 Z', '#233733');
  for (let i = 0; i < 6; i++) {
    const w = 25 + i * 12.6;
    shape(ctx, `M${w - 4} 81 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0`, dark);
    shape(ctx, `M${w} 81 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0`, light, dark);
  }
  shape(ctx, tank ? 'M13 65 L22 54 L28 49 L87 51 L107 62 L98 73 L25 77 Z'
    : 'M14 64 L22 46 L65 45 L84 49 L105 62 L100 72 L26 77 Z', body);
  shape(ctx, 'M23 70 L99 66 L99 73 L24 78 Z', dark);
  line(ctx, 'M29 70 L29 77 M42 70 L42 76 M55 69 L55 75 M68 68 L68 74 M81 68 L81 73 M94 68 L94 72', '#273b34');

  if (tank) {
    shape(ctx, sand ? 'M24 53 L29 40 L43 31 L74 33 L87 46 L82 55 L42 60 Z'
      : 'M30 52 L36 41 L47 32 L68 32 L80 39 L88 48 L76 57 L44 58 Z', dark);
    shape(ctx, sand ? 'M28 44 L39 35 L73 35 L84 46 L72 48 L43 48 Z'
      : 'M35 46 L46 34 L68 34 L80 41 L71 48 L42 52 Z', body);
    shape(ctx, 'M70 42 L82 38 L119 24 L123 29 L84 46 L75 48 Z', light);
    shape(ctx, sand ? 'M89 35 L101 31 L104 35 L92 40 Z' : 'M99 31 L110 27 L112 32 L101 37 Z', dark);
    line(ctx, 'M39 45 L47 43 L65 43 M54 34 L57 29 L65 29 L67 33 M35 41 L34 24', light);
  } else {
    shape(ctx, 'M35 51 L41 37 L49 31 L67 32 L80 43 L76 53 L54 56 Z', dark);
    shape(ctx, 'M43 41 L49 34 L66 34 L76 42 L67 46 L51 47 Z', body);
    if (design === 'bradley') {
      shape(ctx, 'M28 40 L31 34 L46 33 L53 39 L50 48 L33 47 Z', light);
      line(ctx, 'M32 39 L47 39 M33 43 L47 43', dark);
      shape(ctx, 'M69 42 L77 42 L108 35 L110 38 L77 48 L70 48 Z', light);
    } else {
      shape(ctx, 'M67 42 L77 38 L109 32 L111 38 L77 47 L70 47 Z', light);
      shape(ctx, 'M75 46 L95 42 L96 45 L77 51 Z', body);
    }
    line(ctx, 'M30 50 L26 56 L36 57 M52 33 L54 28 L61 28 L64 33', light);
  }
  shape(ctx, 'M83 55 L91 56 L97 60 L91 62 L85 59 Z', light);
}

const images = new Map<PieceDesign, string>();

export function cardArtwork(design: PieceDesign): HTMLImageElement {
  let source = images.get(design);
  if (!source) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 208;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(2, 2);
    const family = pieceFamily(design);
    const halo = ctx.createRadialGradient(63, 53, 4, 63, 53, 48);
    halo.addColorStop(0, family === 'tank' ? '#9ac8d1a8' : family === 'ifv' ? '#e4bd718f' : '#b8dc9d9c');
    halo.addColorStop(1, '#dae7c000');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 128, 104);
    line(ctx, 'M20 55 L38 20 L62 12 L87 19 L108 52 L89 86 L63 96 L38 87 Z', '#f6f5d136');
    ctx.fillStyle = '#121f214d';
    ctx.beginPath();
    ctx.ellipse(64, 93, 45, 7, 0, 0, 2 * Math.PI);
    ctx.fill();
    if (family === 'infantry') infantryBadge(ctx, design === 'infantry');
    else vehicleBadge(ctx, design);
    source = canvas.toDataURL('image/png');
    images.set(design, source);
  }

  const art = new Image();
  art.src = source;
  art.alt = '';
  art.className = 'card-art';
  art.draggable = false;
  return art;
}
