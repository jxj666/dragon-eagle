interface ArenaBounds {
  width: number;
  depth: number;
}

export interface GroundPoint {
  x: number;
  z: number;
}

export interface Footprint {
  readonly pos: GroundPoint;
  readonly radius: number;
  readonly capsule?: GroundPoint & { readonly halfLength: number };
}

interface MovementOptions {
  waitAtBlockedGoal?: boolean;
  steer?: boolean;
}

export function groundDistanceSquared(a: GroundPoint, b: GroundPoint): number {
  return (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
}

export function inArena({ x, z }: GroundPoint, arena: ArenaBounds): boolean {
  return Math.abs(x) <= arena.width / 2 && Math.abs(z) <= arena.depth / 2;
}

export function clampToArena({ x, z }: GroundPoint, radius: number, arena: ArenaBounds): GroundPoint {
  const right = arena.width / 2 - radius;
  const far = arena.depth / 2 - radius;
  return { x: Math.max(-right, Math.min(right, x)), z: Math.max(-far, Math.min(far, z)) };
}

export function distanceToFootprintAxisSquared(point: GroundPoint, { pos, capsule }: Footprint): number {
  if (!capsule) return groundDistanceSquared(point, pos);
  const x = point.x - pos.x;
  const z = point.z - pos.z;
  const along = Math.max(-capsule.halfLength, Math.min(capsule.halfLength, x * capsule.x + z * capsule.z));
  return (x - along * capsule.x) ** 2 + (z - along * capsule.z) ** 2;
}

export function overlaps(point: GroundPoint, radius: number, obstacle: Footprint): boolean {
  return distanceToFootprintAxisSquared(point, obstacle) < (radius + obstacle.radius) ** 2;
}

const OFFSETS = [25, -25, 50, -50, 75, -75, 100, -100, 125, -125]
  .map((degrees) => {
    const angle = degrees * Math.PI / 180;
    return { cos: Math.cos(angle), sin: Math.sin(angle) };
  });
const collisionGap = 0.002;

export function approachPoint(from: GroundPoint, goal: GroundPoint, stopDistance: number): GroundPoint {
  if (stopDistance === 0) return goal;
  const dx = goal.x - from.x;
  const dz = goal.z - from.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= stopDistance) return from;
  return { x: goal.x - dx / distance * stopDistance, z: goal.z - dz / distance * stopDistance };
}

/** 沿一条射线计算棋子在碰到边界或其他棋子之前可移动的距离。 */
function clearance(mover: Footprint, dx: number, dz: number, limit: number, obstacles: readonly Footprint[], arena: ArenaBounds): number {
  const { x, z } = mover.pos;
  const right = arena.width / 2 - mover.radius;
  const far = arena.depth / 2 - mover.radius;
  let distance = limit;
  if (dx !== 0) distance = Math.min(distance, (dx > 0 ? right - x : -right - x) / dx);
  if (dz !== 0) distance = Math.min(distance, (dz > 0 ? far - z : -far - z) / dz);
  if (distance <= 0) return 0;

  for (const obstacle of obstacles) {
    if (obstacle === mover) continue;
    const ox = obstacle.pos.x - x;
    const oz = obstacle.pos.z - z;
    const radius = mover.radius + obstacle.radius;
    const capsule = obstacle.capsule;
    distance = capsule
      ? capsuleClearance(ox, oz, dx, dz, radius, capsule, distance)
      : circleClearance(ox, oz, dx, dz, radius, distance);
    if (distance <= 0) return 0;
  }
  return Math.max(0, distance);
}

function circleClearance(ox: number, oz: number, dx: number, dz: number, radius: number, limit: number): number {
  const forward = ox * dx + oz * dz;
  if (forward <= 0 || forward - radius - collisionGap >= limit) return limit;
  const side = ox * dz - oz * dx;
  return Math.abs(side) < radius ? Math.min(limit, forward - Math.sqrt(radius ** 2 - side ** 2) - collisionGap) : limit;
}

function capsuleClearance(
  ox: number, oz: number, dx: number, dz: number, radius: number,
  axis: NonNullable<Footprint['capsule']>, limit: number,
): number {
  const reach = radius + axis.halfLength + collisionGap;
  if (ox * ox + oz * oz >= (limit + reach) ** 2) return limit;

  // Test the straight banks and then the round end caps.
  const across = ox * axis.z - oz * axis.x;
  const toward = (dx * axis.z - dz * axis.x) * Math.sign(across);
  if (Math.abs(across) >= radius && toward > 0) {
    const t = (Math.abs(across) - radius) / toward;
    const along = (dx * t - ox) * axis.x + (dz * t - oz) * axis.z;
    if (Math.abs(along) <= axis.halfLength) limit = Math.min(limit, t - collisionGap);
  }
  const endX = axis.x * axis.halfLength;
  const endZ = axis.z * axis.halfLength;
  limit = circleClearance(ox + endX, oz + endZ, dx, dz, radius, limit);
  return circleClearance(ox - endX, oz - endZ, dx, dz, radius, limit);
}

export function canTravelDirectly(
  mover: Footprint, goal: GroundPoint, obstacles: readonly Footprint[], arena: ArenaBounds, lookahead = Infinity,
): boolean {
  const dx = goal.x - mover.pos.x;
  const dz = goal.z - mover.pos.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 1e-8) return true;
  const limit = Math.min(distance, lookahead);
  return clearance(mover, dx / distance, dz / distance, limit, obstacles, arena) >= limit - 1e-8;
}

/** 空旷时直线行进。遇到阻挡时向可通过的一侧转向，每次移动仍受圆形碰撞边界限制。 */
export function moveOnArena(
  mover: Footprint,
  goal: GroundPoint,
  amount: number,
  obstacles: readonly Footprint[],
  arena: ArenaBounds,
  { waitAtBlockedGoal = true, steer = true }: MovementOptions = {},
): void {
  const dx = goal.x - mover.pos.x;
  const dz = goal.z - mover.pos.z;
  const distance = Math.hypot(dx, dz);
  if (distance === 0 || amount <= 0) return;

  const forwardX = dx / distance;
  const forwardZ = dz / distance;
  const step = Math.min(amount, distance);
  const probe = steer ? Math.min(distance, Math.max(step, 0.85 + mover.radius)) : step;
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
  if (!steer) {
    mover.pos.x += forwardX * direct;
    mover.pos.z += forwardZ * direct;
    return;
  }

  // Only obstacles close enough to meet one of the probes can affect a detour.
  const nearby = obstacles.filter((obstacle) =>
    obstacle !== mover && overlaps(mover.pos, mover.radius + probe + collisionGap, obstacle));

  if (waitAtBlockedGoal) {
    // 固定落点被挡住时在附近等候，避免围着占用者兜圈。
    const destinationBlockers = nearby.filter((obstacle) => overlaps(goal, mover.radius, obstacle));
    if (destinationBlockers.length > 0 && direct >= clearance(mover, forwardX, forwardZ, probe, destinationBlockers, arena) - 1e-8) {
      mover.pos.x += forwardX * Math.min(step, direct);
      mover.pos.z += forwardZ * Math.min(step, direct);
      return;
    }
  }

  let fallbackX = forwardX;
  let fallbackZ = forwardZ;
  let fallbackStep = Math.min(step, direct);
  for (const { cos, sin } of OFFSETS) {
    const x = forwardX * cos - forwardZ * sin;
    const z = forwardX * sin + forwardZ * cos;
    const available = clearance(mover, x, z, probe, nearby, arena);
    if (cos > 0 && available >= probe - 1e-8) {
      mover.pos.x += x * step;
      mover.pos.z += z * step;
      return;
    }
    const candidateStep = Math.min(available, step);
    if (candidateStep > fallbackStep + 1e-8) {
      fallbackX = x;
      fallbackZ = z;
      fallbackStep = candidateStep;
    }
  }

  // At a board edge or between obstacles, a short clear step can open the next turn.
  mover.pos.x += fallbackX * fallbackStep;
  mover.pos.z += fallbackZ * fallbackStep;
}

const detourNeighbors = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
] as const;

interface RouteNode {
  col: number;
  row: number;
  pos: GroundPoint;
  cost: number;
  estimate: number;
  parent?: RouteNode;
}

function enqueue(queue: RouteNode[], node: RouteNode): void {
  let index = queue.length;
  queue.push(node);
  while (index > 0) {
    const parent = (index - 1) >> 1;
    if (queue[parent].estimate <= node.estimate) break;
    queue[index] = queue[parent];
    index = parent;
  }
  queue[index] = node;
}

function dequeue(queue: RouteNode[]): RouteNode {
  const first = queue[0];
  const tail = queue.pop()!;
  if (!queue.length) return first;
  let index = 0;
  while (2 * index + 1 < queue.length) {
    let child = 2 * index + 1;
    if (child + 1 < queue.length && queue[child + 1].estimate < queue[child].estimate) child++;
    if (tail.estimate <= queue[child].estimate) break;
    queue[index] = queue[child];
    index = child;
  }
  queue[index] = tail;
  return first;
}

/** The search can retreat around a cluster before turning toward the goal. All edges sweep the unit's radius. */
export function findArenaRoute(
  mover: Footprint, goal: GroundPoint, obstacles: readonly Footprint[], arena: ArenaBounds, stopDistance = 0,
): GroundPoint[] {
  const destination = approachPoint(mover.pos, goal, stopDistance);
  if (canTravelDirectly(mover, destination, obstacles, arena)) return [destination];
  if (stopDistance === 0 && obstacles.some((o) => o !== mover && overlaps(goal, mover.radius, o))) return [];
  const blockers = obstacles.filter((obstacle) => obstacle !== mover);
  return search(0.5, 4200) ?? search(0.22, 2600) ?? [];

  function search(spacing: number, budget: number): GroundPoint[] | undefined {
    const columns = Math.ceil(arena.width / spacing) + 1;
    const xMin = mover.radius - arena.width / 2;
    const zMin = mover.radius - arena.depth / 2;
    const colMin = Math.ceil((xMin - mover.pos.x - 1e-8) / spacing);
    const colMax = Math.floor((-xMin - mover.pos.x + 1e-8) / spacing);
    const rowMin = Math.ceil((zMin - mover.pos.z - 1e-8) / spacing);
    const rowMax = Math.floor((-zMin - mover.pos.z + 1e-8) / spacing);
    const heuristic = (point: GroundPoint) => Math.max(0, Math.sqrt(groundDistanceSquared(point, goal)) - stopDistance);
    const start: RouteNode = { col: 0, row: 0, pos: mover.pos, cost: 0, estimate: heuristic(mover.pos) };
    const queue = [start];
    const costs = new Map([[0, 0]]);
    for (let visited = 0; queue.length && visited < budget;) {
      const node = dequeue(queue);
      if (node.cost !== costs.get(node.row * columns + node.col)) continue;
      visited++;
      const probe = { pos: node.pos, radius: mover.radius };
      const target = approachPoint(node.pos, goal, stopDistance);
      if (canTravelDirectly(probe, target, blockers, arena)) {
        const route = [target];
        for (let step = node; step.parent; step = step.parent) route.push(step.pos);
        route.reverse();
        const corners: GroundPoint[] = [];
        let from = mover.pos;
        for (let index = 0; index < route.length; index++) {
          while (index + 1 < route.length && canTravelDirectly({ pos: from, radius: mover.radius }, route[index + 1], blockers, arena)) index++;
          from = route[index];
          corners.push(from);
        }
        return corners;
      }
      for (const [dx, dz] of detourNeighbors) {
        const col = node.col + dx;
        const row = node.row + dz;
        if (col < colMin || col > colMax || row < rowMin || row > rowMax) continue;
        const key = row * columns + col;
        const cost = node.cost + (dx !== 0 && dz !== 0 ? Math.SQRT2 : 1) * spacing;
        if (cost >= (costs.get(key) ?? Infinity) - 1e-8) continue;
        const pos = { x: mover.pos.x + col * spacing, z: mover.pos.z + row * spacing };
        if (!canTravelDirectly(probe, pos, blockers, arena)) continue;
        costs.set(key, cost);
        enqueue(queue, { col, row, pos, cost, estimate: cost + 1.15 * heuristic(pos), parent: node });
      }
    }
  }
}
