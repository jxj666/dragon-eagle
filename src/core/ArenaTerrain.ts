import type { ArenaMap } from '../config';
import { distanceToFootprintAxisSquared, overlaps, type Footprint } from './Arena';

export const MAX_TERRAIN_RELIEF = 0.9;
// The ground mesh and placement sampling share the same grid.
const targetSpacing = 0.5;

function ease(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function noiseAt(x: number, z: number, seed: number): number {
  const hash = (col: number, row: number): number => {
    let n = Math.imul(col ^ seed, 0x85ebca6b) ^ Math.imul(row, 0xc2b2ae35);
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    return ((n ^ (n >>> 15)) >>> 0) / 0x80000000 - 1;
  };
  const col = Math.floor(x);
  const row = Math.floor(z);
  const u = ease(x - col);
  const v = ease(z - row);
  const north = hash(col, row) * (1 - u) + hash(col + 1, row) * u;
  const south = hash(col, row + 1) * (1 - u) + hash(col + 1, row + 1) * u;
  return north * (1 - v) + south * v;
}

export interface WaterPuddle extends Footprint {
  readonly capsule: NonNullable<Footprint['capsule']>;
}

function makePuddles({ width, depth, puddleCount }: ArenaMap, sites: readonly Footprint[], seed: number): WaterPuddle[] {
  const puddles: WaterPuddle[] = [];
  let sample = 0;
  const random = () => (noiseAt(sample++, 0, seed ^ 0x729a4ce1) + 1) / 2;
  for (let attempt = 0; puddles.length < puddleCount && attempt < 512; attempt++) {
    const radius = 0.5 + random();
    const halfLength = (3 + 3 * random()) / 2 - radius;
    const angle = Math.PI * random();
    const inset = 6 + radius + halfLength;
    const puddle: WaterPuddle = {
      pos: { x: (random() - 0.5) * (width - 2 * inset), z: (random() - 0.5) * (depth - 2 * inset) },
      radius,
      capsule: { x: Math.cos(angle), z: Math.sin(angle), halfLength },
    };
    if (sites.some((site) => overlaps(site.pos, site.radius + 1, puddle))) continue;
    if (puddles.some((other) => overlaps(other.pos, other.capsule.halfLength + other.radius + 3, puddle))) continue;
    puddles.push(puddle);
  }
  return puddles;
}

/** Baked presentation height. Logical positions and their altitude layers stay unchanged. */
export class ArenaTerrain {
  readonly columns: number;
  readonly rows: number;
  readonly width: number;
  readonly depth: number;
  readonly puddles: readonly WaterPuddle[];
  private readonly heights: Float32Array;

  constructor(arena: ArenaMap, sites: readonly Footprint[], seed = Math.floor(Math.random() * 0x100000000)) {
    const { width, depth } = arena;
    this.width = width;
    this.depth = depth;
    this.columns = Math.ceil(width / targetSpacing);
    this.rows = Math.ceil(depth / targetSpacing);
    this.heights = new Float32Array((this.columns + 1) * (this.rows + 1));
    this.puddles = makePuddles(arena, sites, seed);
    const flattened = [...sites, ...this.puddles];
    const stepX = width / this.columns;
    const stepZ = depth / this.rows;
    // Include a cell diagonal so any triangle beneath a building stays flat.
    const flatMargin = Math.hypot(stepX, stepZ) * 2;

    for (let row = 1; row < this.rows; row++) {
      const z = row * stepZ - depth / 2;
      for (let col = 1; col < this.columns; col++) {
        const x = col * stepX - width / 2;
        const edgeDistance = Math.min(width / 2 - Math.abs(x), depth / 2 - Math.abs(z));
        let blend = ease(edgeDistance / 6);
        const point = { x, z };
        for (const site of flattened) {
          const clearance = Math.sqrt(distanceToFootprintAxisSquared(point, site)) - site.radius - flatMargin;
          blend = Math.min(blend, ease(clearance / 4));
          if (blend === 0) break;
        }
        if (blend === 0) continue;
        const hills = noiseAt(x / 18, z / 18, seed) * 0.56;
        const rolls = noiseAt(x / 8, z / 8, seed ^ 0x9e3779b9) * 0.26;
        const undulations = noiseAt(x / 4, z / 4, seed ^ 0x2c1b3c6d) * 0.08;
        this.heights[row * (this.columns + 1) + col] = (hills + rolls + undulations) * blend;
      }
    }
  }

  readonly heightAt = (x: number, z: number): number => {
    const u = (x / this.width + 0.5) * this.columns;
    const v = (z / this.depth + 0.5) * this.rows;
    if (u <= 0 || u >= this.columns || v <= 0 || v >= this.rows) return 0;
    const col = Math.floor(u);
    const row = Math.floor(v);
    const a = u - col;
    const b = v - row;
    const north = row * (this.columns + 1) + col;
    const south = north + this.columns + 1;
    const topRight = this.heights[north + 1];
    const bottomLeft = this.heights[south];
    // Match the diagonal used by Three.js PlaneGeometry, including between vertices.
    if (a + b <= 1) {
      const topLeft = this.heights[north];
      return topLeft + a * (topRight - topLeft) + b * (bottomLeft - topLeft);
    }
    const bottomRight = this.heights[south + 1];
    return bottomRight + (1 - a) * (bottomLeft - bottomRight) + (1 - b) * (topRight - bottomRight);
  };
}
