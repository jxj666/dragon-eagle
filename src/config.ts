// ============ 龙与鹰 · 全局配置 ============

import {
  loadEditorTables,
  tableForTeam,
  unitDefsFromTable,
  UnitDef,
} from './data/EditorData';

export type Team = 'ally' | 'enemy';

/** 兵种定义（微数据库） */
export type { UnitDef };

/** 兵种属性（来自微数据库） */
export type UnitStats = UnitDef;

export const ARENA = {
  width: 32, // X 方向（格子 32 列）
  depth: 36, // Z 方向（格子 36 行）
  maxZ: 18,
};

export const ELIXIR = {
  start: 5,
  cap: 10,
  regenPerSec: 0.2, // 5 秒生成 1 点
};

/** 阵营色：龙方（ally）红旗、鹰方（enemy）蓝旗 */
export const TEAM_COLORS: Record<Team, number> = { ally: 0xe63946, enemy: 0x3a86ff };

/** 占领规则：旗帜邻近格有己方棋子且无对手棋子时开始占领 */
export const OCCUPY = {
  grayTime: 10, // 秒：占领进行 10s 后旗面变灰
  totalTime: 20, // 秒：再过 10s（共 20s）旗帜归占领方所有
  grayColor: 0x9e9e9e, // 占领中的灰色
};

/** 战场规则 */
export const BATTLE = {
  flagVision: 5, // 旗帜视野（格）
  maxChase: 10, // 棋子追击/攻击视野内目标的最大距离（格）
};

export const HAND_SIZE = 10;

// ---------- 兵种数据库缓存（来自编辑器的两张表） ----------
let cachedTables = loadEditorTables();
let allyDefs: UnitDef[] = unitDefsFromTable(tableForTeam(cachedTables, 'ally'));
let enemyDefs: UnitDef[] = unitDefsFromTable(tableForTeam(cachedTables, 'enemy'));

/** 重新从 localStorage 读取兵种数据（编辑器关闭后调用） */
export function reloadUnitDefs(): void {
  cachedTables = loadEditorTables();
  allyDefs = unitDefsFromTable(tableForTeam(cachedTables, 'ally'));
  enemyDefs = unitDefsFromTable(tableForTeam(cachedTables, 'enemy'));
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
