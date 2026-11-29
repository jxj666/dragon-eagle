// ============ 微数据库：龙方 / 鹰方棋子参数表 ============
// 结构：列 = 兵种棋子（可扩展），行 = 棋子属性（可扩展）。
// 数据自动保存到浏览器 localStorage，刷新不丢失。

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

const STORAGE_KEY = 'long-eagle-editor-v1';

/** 默认两张表：龙方 / 鹰方 */
export function defaultEditorTables(): EditorTable[] {
  const rows = ['生命', '攻击', '速度', '射程', '攻速', '费用'];
  const make = (id: string, name: string, team: 'ally' | 'enemy', values: number[]): EditorTable => ({
    id,
    name,
    team,
    columns: ['小兵'],
    rows: [...rows],
    cells: values.map((v) => [v]),
  });
  return [
    make('dragon', '龙方', 'ally', [300, 30, 2.6, 1.5, 1.1, 2]),
    make('eagle', '鹰方', 'enemy', [300, 30, 2.6, 1.5, 1.1, 2]),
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
