// ============ 微数据库：单表棋子参数（含阵营区分） ============
// 单张表格：列 = 兵种棋子（可扩展），行 = 棋子属性（可扩展）。
// 其中「阵营」行区分归属：0 = 龙方(ally)，1 = 鹰方(enemy)。
// 数据自动保存到浏览器 localStorage，刷新不丢失；可导出 JSON。

export interface EditorTable {
  /** 列：兵种棋子名称 */
  columns: string[];
  /** 行：棋子属性名称（包含「阵营」行） */
  rows: string[];
  /** 单元格：cells[rowIndex][colIndex] */
  cells: number[][];
}

/** 由表格解析出的兵种定义（供游戏使用） */
export interface UnitDef {
  id: string;
  name: string;
  icon: string;
  cost: number;
  hp: number;
  damage: number;
  armor: number; // 装甲（防御）
  armorPen: number; // 破甲（穿透）
  range: number; // 射程（格）
  attackSpeed: number; // 攻速：每秒攻击次数
  visionRange: number; // 视野（格）
  model: 'rifleman' | 'tank';
  scale: number;
  speed?: number; // 移动速度（格/秒），默认按模型赋值
  flying?: boolean;
  moveDir?: number; // 移动方向偏好：0 = 左，1 = 右
}

const STORAGE_KEY = 'long-eagle-editor-v1';

/** 阵营行的名称（支持常见别名） */
const TEAM_ROW_NAMES = ['阵营', '所属阵营', '阵营归属', 'team'];

export function isTeamRow(name: string): boolean {
  return TEAM_ROW_NAMES.includes(String(name).trim());
}

/** 移动方向行的名称（左 / 右） */
const MOVE_ROW_NAMES = ['移动', '移动方向', '方向', 'move'];

export function isMoveRow(name: string): boolean {
  return MOVE_ROW_NAMES.includes(String(name).trim());
}

/** 默认单表：阵营行在第一行；4 个兵种列；含移动方向行 */
export function defaultEditorTable(): EditorTable {
  const rows = ['阵营', '生命', '攻击', '装甲', '射程', '攻速', '费用', '破甲', '视野', '移动'];
  const columns = ['龙方列兵', '龙方坦克', '鹰方列兵', '鹰方坦克'];
  const values: Record<string, number[]> = {
    阵营: [0, 0, 1, 1],
    生命: [10, 50, 10, 50],
    攻击: [3, 9, 3, 9],
    装甲: [0, 10, 0, 10],
    射程: [2, 5, 2, 5],
    攻速: [1, 1, 1, 1],
    费用: [1, 5, 1, 5],
    破甲: [0, 11, 0, 11],
    视野: [5, 5, 5, 5],
    移动: [0, 0, 1, 1],
  };
  return { columns, rows, cells: rows.map((r) => [...values[r]]) };
}

/** 规范化单表：阵营行置于第一行，并确保存在移动行 */
export function normalizeTable(t: EditorTable): EditorTable {
  const teamIdx = t.rows.findIndex(isTeamRow);
  if (teamIdx > 0) {
    const row = t.rows.splice(teamIdx, 1)[0];
    const cells = t.cells.splice(teamIdx, 1)[0];
    t.rows.unshift(row);
    t.cells.unshift(cells);
  }
  if (!t.rows.some(isMoveRow)) {
    t.rows.push('移动');
    t.cells.push(new Array(t.columns.length).fill(0));
  }
  return t;
}

/** 读取本地保存的单表；旧版双表会自动迁移；损坏时回退默认值 */
export function loadEditorTable(): EditorTable {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      // 旧版：两张表数组 → 迁移为单表（合并列 + 补充阵营行）
      if (Array.isArray(parsed) && parsed.length === 2 && parsed.every(isLegacyTable)) {
        const migrated = migrateLegacy(parsed);
        saveEditorTable(migrated);
        return migrated;
      }
      if (isValidTable(parsed)) return normalizeTable(parsed);
    }
  } catch {
    /* 解析失败回退默认 */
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

function isLegacyTable(t: unknown): t is { columns: string[]; rows: string[]; cells: number[][] } {
  if (!t || typeof t !== 'object') return false;
  const x = t as { columns: unknown; rows: unknown; cells: unknown };
  return Array.isArray(x.columns) && Array.isArray(x.rows) && Array.isArray(x.cells);
}

function isValidTable(t: unknown): t is EditorTable {
  if (!isLegacyTable(t)) return false;
  return (t as EditorTable).cells.length === (t as EditorTable).rows.length;
}

/** 旧版双表 → 单表：合并列，补充阵营行（0 龙方 / 1 鹰方） */
function migrateLegacy(legacy: Array<{ columns: string[]; rows: string[]; cells: number[][] }>): EditorTable {
  const [a, b] = legacy;
  const rows = [...a.rows];
  if (!rows.some(isTeamRow)) rows.push('阵营');

  const columns: string[] = [];
  const seen = new Set<string>();
  const sources: Array<{ table: typeof a; ci: number; team: number }> = [];
  const add = (table: typeof a, team: number) => {
    table.columns.forEach((name, ci) => {
      let colName = String(name);
      if (seen.has(colName)) colName = (team === 0 ? '龙方' : '鹰方') + colName;
      seen.add(colName);
      columns.push(colName);
      sources.push({ table, ci, team });
    });
  };
  add(a, 0);
  add(b, 1);

  const cells = rows.map((rowName) =>
    sources.map((src) => {
      if (isTeamRow(rowName)) return src.team;
      const r = src.table.rows.indexOf(rowName);
      return r >= 0 ? Number(src.table.cells[r]?.[src.ci] ?? 0) : 0;
    }),
  );
  return normalizeTable({ columns, rows, cells });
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
  费用: 'cost',
  圣水: 'cost',
  破甲: 'armorPen',
  穿甲: 'armorPen',
  视野: 'visionRange',
};

/** 把单表解析为两阵营的兵种列表（按「阵营」行拆分） */
export function unitDefsFromTable(t: EditorTable): { ally: UnitDef[]; enemy: UnitDef[] } {
  const teamRow = t.rows.findIndex(isTeamRow);
  const result: { ally: UnitDef[]; enemy: UnitDef[] } = { ally: [], enemy: [] };
  t.columns.forEach((colName, ci) => {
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
  // 移动方向行：0 = 左，1 = 右
  const moveRow = t.rows.findIndex(isMoveRow);
  const moveDir = moveRow >= 0 ? Number(t.cells[moveRow]?.[ci] ?? 0) : undefined;

  const colName = t.columns[ci] ?? '兵种';
  const isTank = /坦克|tank/i.test(colName);
  return {
    id: colName,
    name: colName,
    icon: isTank ? '🛡️' : '🔫',
    cost: Math.max(0, v.cost ?? 1),
    hp: Math.max(1, v.hp ?? 10),
    damage: Math.max(0, v.damage ?? 1),
    armor: Math.max(0, v.armor ?? 0),
    armorPen: Math.max(0, v.armorPen ?? 0),
    range: Math.max(0.5, v.range ?? 1.5),
    attackSpeed: Math.max(0.1, v.attackSpeed ?? 1),
    visionRange: Math.max(1, v.visionRange ?? 5),
    model: isTank ? 'tank' : 'rifleman',
    scale: isTank ? 1.15 : 0.95,
    speed: isTank ? 1.8 : 2.6,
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