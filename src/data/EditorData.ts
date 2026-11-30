// ============ 微数据库：单表棋子参数（含阵营区分） ============
// 单张表格：列 = 兵种棋子（可扩展），行 = 棋子属性（可扩展）。
// 「阵营」行区分归属：0 = 龙方(ally)，1 = 鹰方(enemy)。
// 单元格兼容数字与文本；数据保存 localStorage，可导出 JSON。

import { PieceDesign, pieceFamily, resolvePieceDesign } from '../models/PieceDesign';
import defaultPieces from './default-pieces.json';

export interface EditorTable {
  /** 列：兵种棋子名称 */
  columns: string[];
  /** 行：棋子属性名称（包含「阵营」行） */
  rows: string[];
  /** 单元格：cells[rowIndex][colIndex]（数字或文本） */
  cells: Array<Array<string | number>>;
}

/** 由表格解析出的兵种定义（供游戏使用） */
export interface UnitDef {
  id: string;
  name: string;
  cost: number;
  hp: number;
  damage: number;
  armor: number; // 装甲（防御）
  armorPen: number; // 破甲（穿透）
  range: number; // 射程（世界单位）
  attackSpeed: number; // 攻速：每秒攻击次数
  deploymentTime: number; // 战斗姿态和行进姿态之间的转换时间（秒）
  visionRange: number; // 视野（世界单位）
  pieceType: string;
  attackPriority: string;
  model: PieceDesign;
  scale: number;
  speed?: number; // 移动速度（世界单位/秒）
  flying?: boolean;
  moveDir?: number; // 移动方向偏好：0 = 左，1 = 右（若存在「移动」行）
}

const STORAGE_KEY = 'long-eagle-editor-v6';
const V5_STORAGE_KEY = 'long-eagle-editor-v5';
const V4_STORAGE_KEY = 'long-eagle-editor-v4';
const V3_STORAGE_KEY = 'long-eagle-editor-v3';
const V2_STORAGE_KEY = 'long-eagle-editor-v2';
const V3_NEW_PIECES = ['PLZ-05自行榴弹炮', 'M109自行榴弹炮'];
const V4_NEW_PIECES = ['ZBL-08式轮式步兵战车', 'LAV3装甲车'];
const V5_NEW_PIECES = ['59式中型坦克', '15式轻型坦克', '96主战坦克', 'M10“布克”战车'];
const V6_NEW_PIECES = ['PCL-181型车载加榴炮', 'M777榴弹炮'];
const V6_RENAMED_PIECES = new Map([['列兵', '95式步枪列兵'], ['新兵', 'M4A1卡宾枪步兵']]);
export const PIECE_TYPE_ROW = '类型';
export const ATTACK_PRIORITY_ROW = '优先攻击';
export const DEPLOYMENT_TIME_ROW = '部署时间';

function attackDefaults(model: PieceDesign): { pieceType: string; attackPriority: string } {
  const family = pieceFamily(model);
  return { pieceType: family === 'infantry' ? '兵' : '甲', attackPriority: family === 'tank' ? '甲' : '兵' };
}

/** 阵营行的名称（支持常见别名） */
const TEAM_ROW_NAMES = ['阵营', '所属阵营', '阵营归属', 'team'];

export function isTeamRow(name: string): boolean {
  return TEAM_ROW_NAMES.includes(String(name).trim());
}

/** 移动方向行的名称（左 / 右；若存在则渲染下拉） */
const MOVE_ROW_NAMES = ['移动', '移动方向', '方向', 'move'];

export function isMoveRow(name: string): boolean {
  return MOVE_ROW_NAMES.includes(String(name).trim());
}

export function defaultEditorTable(): EditorTable {
  return structuredClone(defaultPieces);
}

/** 规范化单表：阵营行置顶，并为旧存档补齐选敌和部署属性。 */
export function normalizeTable(t: EditorTable): EditorTable {
  const teamIdx = t.rows.findIndex(isTeamRow);
  if (teamIdx > 0) {
    const row = t.rows.splice(teamIdx, 1)[0];
    const cells = t.cells.splice(teamIdx, 1)[0];
    t.rows.unshift(row);
    t.cells.unshift(cells);
  }
  if (!t.rows.some((row) => row.trim() === PIECE_TYPE_ROW)) {
    t.rows.push(PIECE_TYPE_ROW);
    t.cells.push(t.columns.map((name) => attackDefaults(resolvePieceDesign(name)).pieceType));
  }
  if (!t.rows.some((row) => row.trim() === ATTACK_PRIORITY_ROW)) {
    t.rows.push(ATTACK_PRIORITY_ROW);
    t.cells.push(t.columns.map((name) => attackDefaults(resolvePieceDesign(name)).attackPriority));
  }
  if (!t.rows.some((row) => row.trim() === DEPLOYMENT_TIME_ROW)) {
    t.rows.push(DEPLOYMENT_TIME_ROW);
    t.cells.push(t.columns.map(() => 0));
  }
  return t;
}

/** 读取本地保存的单表；损坏时回退默认值 */
export function loadEditorTable(): EditorTable {
  for (const key of [STORAGE_KEY, V5_STORAGE_KEY, V4_STORAGE_KEY, V3_STORAGE_KEY, V2_STORAGE_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as unknown;
      if (isValidTable(parsed)) {
        const table = normalizeTable(parsed);
        if (key === V4_STORAGE_KEY) insertMissingPieces(table, V5_NEW_PIECES);
        if (key === V3_STORAGE_KEY || key === V2_STORAGE_KEY) migrateLegacyTable(table, key === V2_STORAGE_KEY);
        if (key !== STORAGE_KEY) migrateV6Table(table);
        return table;
      }
    } catch {
      /* 继续尝试更早的存档 */
    }
  }
  return defaultEditorTable();
}

/** 保存单表到本地 */
export function saveEditorTable(table: EditorTable): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(table));
  } catch {
    /* 存储不可用时静默失败 */
  }
}

function isValidTable(t: unknown): t is EditorTable {
  if (!t || typeof t !== 'object') return false;
  const x = t as { columns?: unknown; rows?: unknown; cells?: unknown };
  if (!Array.isArray(x.columns) || !Array.isArray(x.rows) || !Array.isArray(x.cells)) return false;
  return (x.cells as unknown[]).length === (x.rows as unknown[]).length;
}

/** 属性行名 -> 兵种字段（支持常见别名，不含阵营） */
const ROW_ALIASES: Record<string, keyof UnitDef> = {
  生命: 'hp',
  生命值: 'hp',
  血量: 'hp',
  攻击: 'damage',
  攻击力: 'damage',
  装甲: 'armor',
  护甲: 'armor',
  射程: 'range',
  攻速: 'attackSpeed',
  [DEPLOYMENT_TIME_ROW]: 'deploymentTime',
  费用: 'cost',
  点数: 'cost',
  行动点: 'cost',
  破甲: 'armorPen',
  穿甲: 'armorPen',
  视野: 'visionRange',
  移动速度: 'speed',
  速度: 'speed',
};

function rowKey(name: string): string {
  const label = name.trim();
  return isTeamRow(label) ? 'team' : (ROW_ALIASES[label] ?? label);
}

const defaultRows = new Map(defaultPieces.rows.map((row, index) => [rowKey(row), index]));

/** 按默认顺序补齐新增兵种，保留已保存的列和值。 */
function insertMissingPieces(table: EditorTable, names: readonly string[]): void {
  const fields = table.rows.map(rowKey);
  for (const [sourceCol, name] of defaultPieces.columns.entries()) {
    if (!names.includes(name) || table.columns.includes(name)) continue;
    const nextName = defaultPieces.columns.slice(sourceCol + 1).find((next) => table.columns.includes(next));
    const col = nextName === undefined ? table.columns.length : table.columns.indexOf(nextName);
    table.columns.splice(col, 0, name);
    for (const [rowIndex, row] of table.cells.entries()) {
      const field = fields[rowIndex];
      const sourceRow = defaultRows.get(field);
      const empty = field === PIECE_TYPE_ROW || field === ATTACK_PRIORITY_ROW ? '' : 0;
      while (row.length < col) row.push(empty);
      row.splice(col, 0, sourceRow === undefined ? empty : defaultPieces.cells[sourceRow][sourceCol]);
    }
  }
}

/** 更新内置步兵名称、轻型坦克属性和新增炮兵。 */
function migrateV6Table(table: EditorTable): void {
  for (const [col, name] of table.columns.entries()) {
    const updated = V6_RENAMED_PIECES.get(name);
    if (updated && !table.columns.includes(updated)) table.columns[col] = updated;
  }

  const lightTankName = '15式轻型坦克';
  const lightTank = table.columns.indexOf(lightTankName);
  if (lightTank >= 0) {
    const sourceCol = defaultPieces.columns.indexOf(lightTankName);
    for (const field of [PIECE_TYPE_ROW, ATTACK_PRIORITY_ROW]) {
      const row = table.rows.findIndex((name) => name.trim() === field);
      const sourceRow = defaultRows.get(field);
      if (row >= 0 && sourceRow !== undefined && table.cells[row][lightTank] === '') {
        table.cells[row][lightTank] = defaultPieces.cells[sourceRow][sourceCol];
      }
    }
  }

  insertMissingPieces(table, V6_NEW_PIECES);
  if (!table.rows.some((row) => row.trim() === '备注')) {
    table.rows.push('备注');
    table.cells.push(table.columns.map(() => 0));
  }
}

/** 保留旧存档的自定义属性，为未改过的内置兵种应用新参数。 */
function migrateLegacyTable(table: EditorTable, fromV2: boolean): void {
  const legacyNames = ['列兵', fromV2 ? '步兵' : '新兵', '99式主战坦克', 'M1主战坦克', '04A式履带步战车', 'M2步兵战车'];
  if (!fromV2) legacyNames.push(...V3_NEW_PIECES);
  const legacyStats: Record<string, readonly number[]> = fromV2 ? {
    hp: [10, 10, 50, 50, 30, 30],
    damage: [3, 3, 9, 9, 5, 5],
    armor: [0, 0, 10, 10, 5, 5],
    armorPen: [0, 0, 11, 11, 6, 6],
  } : {
    armor: [0, 0, 10, 10, 5, 5, 3, 3],
    armorPen: [0, 0, 10, 10, 5, 5, 5, 5],
  };
  const teamRow = table.rows.findIndex(isTeamRow);
  const recruit = fromV2 ? table.columns.findIndex((name, col) => name === '步兵' && Number(table.cells[teamRow]?.[col]) === 1) : -1;

  table.columns.forEach((name, col) => {
    const legacyCol = legacyNames.indexOf(name);
    const newName = col === recruit && !table.columns.includes('新兵') ? '新兵' : name;
    const newCol = defaultPieces.columns.indexOf(V6_RENAMED_PIECES.get(newName) ?? newName);
    if (legacyCol < 0 || newCol < 0) return;
    table.columns[col] = newName;
    table.rows.forEach((row, index) => {
      const key = rowKey(row);
      const newRow = defaultRows.get(key);
      const unchangedValue = legacyStats[key]?.[legacyCol];
      if (newRow !== undefined && unchangedValue !== undefined && String(table.cells[index][col]) === String(unchangedValue)) {
        table.cells[index][col] = defaultPieces.cells[newRow][newCol];
      }
    });
  });

  const missing = fromV2 ? [...V3_NEW_PIECES, ...V4_NEW_PIECES, ...V5_NEW_PIECES] : [...V4_NEW_PIECES, ...V5_NEW_PIECES];
  insertMissingPieces(table, missing);
}

/** 把单表解析为两阵营的兵种列表（按「阵营」行拆分） */
export function unitDefsFromTable(t: EditorTable): { ally: UnitDef[]; enemy: UnitDef[] } {
  const teamRow = t.rows.findIndex(isTeamRow);
  const result: { ally: UnitDef[]; enemy: UnitDef[] } = { ally: [], enemy: [] };
  t.columns.forEach((_colName, ci) => {
    const def = buildUnitDef(t, ci);
    const teamVal = teamRow >= 0 ? Number(t.cells[teamRow]?.[ci] ?? 0) : 0;
    if (teamVal === 0) result.ally.push(def);
    else result.enemy.push(def);
  });
  return result;
}

function buildUnitDef(t: EditorTable, ci: number): UnitDef {
  const v: Record<string, number> = {};
  t.rows.forEach((rowName, ri) => {
    if (isTeamRow(rowName)) return;
    const key = ROW_ALIASES[String(rowName).trim()];
    if (key) {
      const num = Number(t.cells[ri]?.[ci] ?? 0);
      v[key] = Number.isFinite(num) ? num : 0;
    }
  });

  // 移动方向行（若存在）：0 = 左，1 = 右
  const moveRow = t.rows.findIndex(isMoveRow);
  const moveDir = moveRow >= 0 ? Number(t.cells[moveRow]?.[ci] ?? 0) : undefined;

  const colName = t.columns[ci] ?? '兵种';
  const model = resolvePieceDesign(colName);
  const isArmored = pieceFamily(model) !== 'infantry';
  const defaults = attackDefaults(model);
  const typeRow = t.rows.findIndex((name) => name.trim() === PIECE_TYPE_ROW);
  const priorityRow = t.rows.findIndex((name) => name.trim() === ATTACK_PRIORITY_ROW);

  return {
    id: colName,
    name: colName,
    cost: Math.max(0, v.cost ?? 1),
    hp: Math.max(1, v.hp ?? 10),
    damage: Math.max(0, v.damage ?? 1),
    armor: Math.max(0, v.armor ?? 0),
    armorPen: Math.max(0, v.armorPen ?? 0),
    range: Math.max(0.5, v.range ?? 1.5),
    attackSpeed: Math.max(0.1, v.attackSpeed ?? 1),
    deploymentTime: Math.max(0, v.deploymentTime ?? 0),
    visionRange: Math.max(1, v.visionRange ?? 5),
    pieceType: typeRow < 0 ? defaults.pieceType : String(t.cells[typeRow]?.[ci] ?? '').trim(),
    attackPriority: priorityRow < 0 ? defaults.attackPriority : String(t.cells[priorityRow]?.[ci] ?? '').trim(),
    model,
    scale: (isArmored ? 1 : 0.95) * 0.70,
    speed: Math.max(0.2, v.speed ?? (isArmored ? 1.8 : 2.6)),
    flying: false,
    moveDir,
  };
}

/** 导出 JSON 字符串（便于后期添加/备份） */
export function exportTableJson(t: EditorTable): string {
  return JSON.stringify(t, null, 2);
}

const TEXT_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** 简单 HTML 转义，防止名称注入 */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => TEXT_ESCAPE[ch] ?? ch);
}
