// ============ 龙与鹰 · 全局配置 ============

import {
  loadEditorTable,
  unitDefsFromTable,
  UnitDef,
} from './data/EditorData';

export type Team = 'ally' | 'enemy';

export interface MatchResult {
  winner: Team;
  reason: 'main-flag-captured' | 'flags-lost';
}

/** 兵种定义（微数据库） */
export type { UnitDef };

/** 兵种属性（来自微数据库） */
export type UnitStats = UnitDef;

export const ARENA_MAPS = {
  small: { name: '小型', width: 32, depth: 36, flagRows: 2, flagColumns: 3 },
  medium: { name: '中型', width: 48, depth: 54, flagRows: 3, flagColumns: 5 },
  large: { name: '大型', width: 72, depth: 80, flagRows: 5, flagColumns: 8 },
} as const;

export type ArenaSize = keyof typeof ARENA_MAPS;
export type ArenaMap = (typeof ARENA_MAPS)[ArenaSize];

export const ELIXIR = {
  start: 5,
  cap: 10,
  regenPerSec: 0.2, // 基础速度：5 秒生成 1 点
  bonusPerSmallFlag: 0.05,
};

export function regenerateElixir(current: number, dt: number, smallFlags: number): number {
  const rate = ELIXIR.regenPerSec * (1 + smallFlags * ELIXIR.bonusPerSmallFlag);
  return Math.min(ELIXIR.cap, current + rate * dt);
}

/** 阵营色：龙方（ally）红旗、鹰方（enemy）蓝旗 */
export const TEAM_COLORS: Record<Team, number> = { ally: 0xe63946, enemy: 0x3a86ff };

/** 占领规则：旗帜周围有进攻方棋子且无防守方棋子时开始占领 */
export const OCCUPY = {
  radius: 1.5,
  grayTime: 10, // 秒：占领进行 10s 后旗面变灰
  totalTime: 20, // 秒：再过 10s（共 20s）旗帜归占领方所有
  grayColor: 0x9e9e9e, // 占领中的灰色
};

/** 战场规则 */
export const BATTLE = {
  flagVision: 5,
  maxChase: 10,
  spawnProtection: 1, // 部署保护（秒）
};

export const HAND_SIZE = 8;

// ---------- 兵种数据库缓存（来自编辑器的单表，按阵营行拆分） ----------
let allyDefs: UnitDef[] = [];
let enemyDefs: UnitDef[] = [];

function refreshUnitDefs(): void {
  const table = loadEditorTable();
  const parsed = unitDefsFromTable(table);
  allyDefs = parsed.ally;
  enemyDefs = parsed.enemy;
}

refreshUnitDefs();

/** 重新从 localStorage 读取兵种数据（编辑器关闭后调用） */
export function reloadUnitDefs(): void {
  refreshUnitDefs();
}

/** 取某阵营的全部兵种 */
export function getUnitDefs(team: Team): UnitDef[] {
  return team === 'ally' ? allyDefs : enemyDefs;
}

/** 取某阵营的指定兵种 */
export function getUnitDef(team: Team, id: string): UnitDef | undefined {
  return getUnitDefs(team).find((u) => u.id === id);
}

/** 兼容旧接口：默认取龙方（我方）兵种，按 id 索引 */
export function unitDefMap(team: Team): Record<string, UnitDef> {
  return Object.fromEntries(getUnitDefs(team).map((u) => [u.id, u]));
}
