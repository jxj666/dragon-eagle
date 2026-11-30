// ============ 交错式棋盘格子系统 ============
// 战场划分为交错格子（奇数行右移半格，蜂窝/砖墙错缝布局）。
// 每格有 6 个相邻格；一格一单位，单位逐格移动。
// 无河道与桥：全场陆地，均可通行。
// 负责：世界坐标 <-> 格子坐标换算、占用管理、BFS 寻路。

export interface Cell {
  col: number;
  row: number;
}

export const GRID = {
  cols: 32, // col 0..31（横向宽度加倍：16 → 32）
  rows: 36, // row 0..35
  // 格子中心：x = col - 15.5 + (row 为奇数 ? 0.5 : 0)；z = row - 17.5
  // 部署区（按半场划分，无河道限制）
  allyRows: [1, 17], // 我方半场
  enemyRows: [18, 34], // 敌方半场
};

export function cellKey(c: Cell): string {
  return `${c.col},${c.row}`;
}

export function cellEqual(a: Cell, b: Cell): boolean {
  return a.col === b.col && a.row === b.row;
}

/** 格子中心世界坐标（奇数行右移半格） */
export function cellCenter(col: number, row: number): { x: number; z: number } {
  const off = row % 2 === 1 ? 0.5 : 0;
  return { x: col - 15.5 + off, z: row - 17.5 };
}

/** 世界坐标 -> 格子（先定行，再按行偏移反算列） */
export function worldToCell(x: number, z: number): Cell {
  const row = Math.floor(z + 18);
  const off = row % 2 === 1 ? 0.5 : 0;
  const col = Math.floor(x + 16 - off);
  return { col, row };
}

export function inBounds(c: Cell): boolean {
  return c.col >= 0 && c.col < GRID.cols && c.row >= 0 && c.row < GRID.rows;
}

/** 该格对某单位是否可通行（不检查占用）：全场陆地均可走 */
export function walkable(c: Cell, _flying: boolean): boolean {
  return inBounds(c);
}

/** 部署半场判定 */
export function inDeployZone(c: Cell, ally: boolean): boolean {
  const [lo, hi] = ally ? GRID.allyRows : GRID.enemyRows;
  return c.row >= lo && c.row <= hi;
}

/** 交错网格的 6 个相邻格 */
export function neighborsOf(c: Cell): Cell[] {
  // 奇数行右移半格：与上下排的邻接列偏移不同
  const off = c.row % 2 === 1 ? [0, 1] : [-1, 0];
  return [
    { col: c.col - 1, row: c.row },
    { col: c.col + 1, row: c.row },
    { col: c.col + off[0], row: c.row - 1 },
    { col: c.col + off[1], row: c.row - 1 },
    { col: c.col + off[0], row: c.row + 1 },
    { col: c.col + off[1], row: c.row + 1 },
  ];
}

export class Grid {
  /** 格子占用者表：key -> 占用者 id（单位或塔） */
  private occupants = new Map<string, string>();
  private occupancyVersion = 0;

  get version(): number {
    return this.occupancyVersion;
  }

  isOccupied(c: Cell): boolean {
    return this.occupants.has(cellKey(c));
  }

  occupantId(c: Cell): string | undefined {
    return this.occupants.get(cellKey(c));
  }

  occupy(c: Cell, id: string): void {
    this.occupants.set(cellKey(c), id);
    this.occupancyVersion++;
  }

  release(c: Cell): void {
    if (this.occupants.delete(cellKey(c))) this.occupancyVersion++;
  }

  private adjacent(a: Cell, b: Cell): boolean {
    return neighborsOf(a).some((n) => cellEqual(n, b));
  }

  /**
   * BFS 寻路：从 start 到 goal（不含起点）。
   * 若 goal 被占用（如敌方单位/塔），路径终点为 goal 的邻格；
   * 返回 null 表示无路可走。路径中每个格子都未被占用。
   */
  bfsPath(start: Cell, goal: Cell, _flying: boolean): Cell[] | null {
    if (cellEqual(start, goal)) return [];
    if (this.adjacent(start, goal)) return [];
    const visited = new Set<string>([cellKey(start)]);
    const queue: Array<{ cell: Cell; path: Cell[] }> = [
      { cell: start, path: [] },
    ];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nb of neighborsOf(cur.cell)) {
        if (!walkable(nb, false) || this.isOccupied(nb)) continue;
        const key = cellKey(nb);
        if (visited.has(key)) continue;
        const newPath = [...cur.path, nb];
        if (cellEqual(nb, goal) || this.adjacent(nb, goal)) return newPath;
        visited.add(key);
        queue.push({ cell: nb, path: newPath });
      }
    }
    return null;
  }
}
