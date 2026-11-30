import type { ArenaMap } from '../config';

export interface GroundPoint {
  x: number;
  z: number;
}

export interface Footprint {
  readonly pos: GroundPoint;
  readonly radius: number;
}

interface MovementOptions {
  waitAtBlockedGoal?: boolean;
  detourSide?: 1 | -1;
}

export function groundDistanceSquared(a: GroundPoint, b: GroundPoint): number {
  return (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
}

export function inArena({ x, z }: GroundPoint, arena: ArenaMap): boolean {
  return Math.abs(x) <= arena.width / 2 && Math.abs(z) <= arena.depth / 2;
}

export function clampToArena({ x, z }: GroundPoint, radius: number, arena: ArenaMap): GroundPoint {
  const right = arena.width / 2 - radius;
  const far = arena.depth / 2 - radius;
  return { x: Math.max(-right, Math.min(right, x)), z: Math.max(-far, Math.min(far, z)) };
}

export function overlaps(point: GroundPoint, radius: number, obstacle: Footprint): boolean {
  return groundDistanceSquared(point, obstacle.pos) < (radius + obstacle.radius) ** 2;
}

const OFFSETS = [25, -25, 50, -50, 75, -75, 100, -100, 125, -125]
  .map((degrees) => {
    const angle = degrees * Math.PI / 180;
    return { cos: Math.cos(angle), sin: Math.sin(angle) };
  });

/** 沿一条射线计算棋子在碰到边界或其他棋子之前可移动的距离。 */
function clearance(mover: Footprint, dx: number, dz: number, limit: number, obstacles: readonly Footprint[], arena: ArenaMap): number {
  const { x, z } = mover.pos;
  const right = arena.width / 2 - mover.radius;
  const far = arena.depth / 2 - mover.radius;
  let distance = limit;
  if (dx !== 0) distance = Math.min(distance, (dx > 0 ? right - x : -right - x) / dx);
  if (dz !== 0) distance = Math.min(distance, (dz > 0 ? far - z : -far - z) / dz);

  for (const obstacle of obstacles) {
    if (obstacle === mover) continue;
    const ox = obstacle.pos.x - x;
    const oz = obstacle.pos.z - z;
    const forward = ox * dx + oz * dz;
    if (forward <= 0) continue;
    const side = ox * dz - oz * dx;
    const radius = mover.radius + obstacle.radius;
    if (Math.abs(side) >= radius) continue;
    distance = Math.min(distance, forward - Math.sqrt(radius ** 2 - side ** 2) - 0.002);
  }
  return Math.max(0, distance);
}

/** 空旷时直线行进。遇到阻挡时向可通过的一侧转向，每次移动仍受圆形碰撞边界限制。 */
export function moveOnArena(
  mover: Footprint,
  goal: GroundPoint,
  amount: number,
  obstacles: readonly Footprint[],
  arena: ArenaMap,
  { waitAtBlockedGoal = true, detourSide = 1 }: MovementOptions = {},
): void {
  const dx = goal.x - mover.pos.x;
  const dz = goal.z - mover.pos.z;
  const distance = Math.hypot(dx, dz);
  if (distance === 0 || amount <= 0) return;

  const forwardX = dx / distance;
  const forwardZ = dz / distance;
  const step = Math.min(amount, distance);
  const probe = Math.min(distance, Math.max(step, 0.85 + mover.radius));
  const direct = clearance(mover, forwardX, forwardZ, probe, obstacles, arena);
  if (direct >= probe - 1e-8) {
    if (step === distance) {
      mover.pos.x = goal.x;
      mover.pos.z = goal.z;
    } else {
      mover.pos.x += forwardX * step;
      mover.pos.z += forwardZ * step;
    }
    return;
  }

  if (waitAtBlockedGoal) {
    // 固定落点被挡住时在附近等候，避免围着占用者兜圈。
    const destinationBlockers = obstacles.filter((obstacle) => obstacle !== mover && overlaps(goal, mover.radius, obstacle));
    if (destinationBlockers.length > 0 && direct >= clearance(mover, forwardX, forwardZ, probe, destinationBlockers, arena) - 1e-8) {
      mover.pos.x += forwardX * Math.min(step, direct);
      mover.pos.z += forwardZ * Math.min(step, direct);
      return;
    }
  }

  for (const { cos, sin } of OFFSETS) {
    const turn = sin * detourSide;
    const x = forwardX * cos - forwardZ * turn;
    const z = forwardX * turn + forwardZ * cos;
    if (clearance(mover, x, z, probe, obstacles, arena) < probe - 1e-8) continue;
    mover.pos.x += x * step;
    mover.pos.z += z * step;
    return;
  }

  mover.pos.x += forwardX * Math.min(step, direct);
  mover.pos.z += forwardZ * Math.min(step, direct);
}
