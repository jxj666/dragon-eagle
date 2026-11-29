// ============ 微数据库：龙方 / 鹰方棋子参数表 ============
// 结构：列 = 兵种棋子（可扩展），行 = 棋子属性（可扩展）。
// 数据自动保存到浏览器 localStorage，刷新不丢失；可导出 JSON。

export interface EditorTable {
  id: string; // dragon / eagle
  name: string; // 龙方 / 鹰方
  team: 'ally' | 'enemy';
  /** 列：兵种棋子名称 */
  columns: string[];
  /** 行：棋子属性名称 */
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
}

const STORAGE_KEY = 'long-eagle-editor-v1';

/** 默认两张表：龙方 / 鹰方（属性行：生命、攻击、装甲、射程、攻速、费用、破甲、视野） */
export function defaultEditorTables(): EditorTable[] {
  const rows = ['生命', '攻击', '装甲', '射程', '攻速', '费用', '破甲', '视野'];
  const make = (
    id: string,
    name: string,
    team: 'ally' | 'enemy',
    rifleman: number[],
    tank: number[],
  ): EditorTable => ({
    id,
    name,
    team,
    columns: ['列兵', '坦克'],
    rows: [...rows],
    // cells[row][col]：每行依次是 [列兵值, 坦克值]
    cells: rifleman.map((v, i) => [v, tank[i]]),
  });
  return [
    make('dragon', '龙方', 'ally', [10, 3, 0, 2, 1, 1, 0, 5], [50, 9, 10, 5, 1, 5, 11, 5]),
    make('eagle', '鹰方', 'enemy', [10, 3, 0, 2, 1, 1, 0, 5], [50, 9, 10, 5, 1, 5, 11, 5]),
  ];
}

/** 读取本地保存的表；损坏或缺失时回退默认值 */
export function loadEditorTables(): EditorTable[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EditorTable[];
      if (Array.isArray(parsed) && parsed.length === 2 && parsed.every(validTable)) {
        return parsed;
      }
    }
  } catch {
    /* 解析失败回退默认 */
  }
  return defaultEditorTables();
}

/** 保存表到本地 */
export function saveEditorTables(tables: EditorTable[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
  } catch {
    /* 存储不可用时静默失败 */
  }
}

function validTable(t: unknown): t is EditorTable {
  if (!t || typeof t !== 'object') return false;
  const x = t as EditorTable;
  return (
    typeof x.id === 'string' &&
    typeof x.name === 'string' &&
    Array.isArray(x.columns) &&
    Array.isArray(x.rows) &&
    Array.isArray(x.cells) &&
    x.cells.length === x.rows.length
  );
}

/** 属性行名 -> 兵种字段（支持常见别名） */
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

/** 把一张棋子表解析为兵种定义列表（列 -> 兵种） */
export function unitDefsFromTable(t: EditorTable): UnitDef[] {
  const rowKeys: Array<keyof UnitDef | null> = t.rows.map(
    (r) => ROW_ALIASES[String(r).trim()] ?? null,
  );
  return t.columns.map((colName, ci) => {
    const v: Record<string, number> = {};
    rowKeys.forEach((key, ri) => {
      if (key) {
        const num = Number(t.cells[ri]?.[ci] ?? 0);
        v[key] = Number.isFinite(num) ? num : 0;
      }
    });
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
    };
  });
}

/** 按阵营取表（0 = 龙方 ally，1 = 鹰方 enemy） */
export function tableForTeam(tables: EditorTable[], team: 'ally' | 'enemy'): EditorTable {
  return tables.find((t) => t.team === team) ?? tables[team === 'ally' ? 0 : 1];
}

/** 导出 JSON 字符串（便于后期添加/备份） */
export function exportTablesJson(tables: EditorTable[]): string {
  return JSON.stringify(tables, null, 2);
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
