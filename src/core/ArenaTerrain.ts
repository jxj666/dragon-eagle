import type { ArenaMap } from '../config';
import type { Footprint } from './Arena';
import { MODEL_DETAIL } from '../models/ModelDetail';

export const MAX_TERRAIN_RELIEF = 0.9;
const targetSpacing = 1 / MODEL_DETAIL;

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

/** Baked presentation height. Logical positions and their altitude layers stay unchanged. */
export class ArenaTerrain {
  readonly columns: number;
  readonly rows: number;
  readonly width: number;
  readonly depth: number;
  private readonly heights: Float32Array;

  constructor({ width, depth }: ArenaMap, sites: readonly Footprint[], seed = Math.floor(Math.random() * 0x100000000)) {
    this.width = width;
    this.depth = depth;
    this.columns = Math.ceil(width / targetSpacing);
    this.rows = Math.ceil(depth / targetSpacing);
    this.heights = new Float32Array((this.columns + 1) * (this.rows + 1));
    const stepX = width / this.columns;
    const stepZ = depth / this.rows;
    // Include a cell diagonal so any triangle beneath a building stays flat.
    const flatMargin = Math.hypot(stepX, stepZ) * MODEL_DETAIL;

    for (let row = 1; row < this.rows; row++) {
      const z = row * stepZ - depth / 2;
      for (let col = 1; col < this.columns; col++) {
        const x = col * stepX - width / 2;
        const edgeDistance = Math.min(width / 2 - Math.abs(x), depth / 2 - Math.abs(z));
        let blend = ease(edgeDistance / 6);
        for (const site of sites) {
          const clearance = Math.hypot(x - site.pos.x, z - site.pos.z) - site.radius - flatMargin;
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
