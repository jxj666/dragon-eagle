// ============ 棋子参数编辑页面 ============
// 全屏覆盖层：龙方 / 鹰方两张表，行列均可扩展。
// 列 = 兵种棋子（+ 列），行 = 棋子属性（+ 行），单元格可直接编辑并自动保存。

import { EventBus } from '../core/EventBus';
import {
  EditorTable,
  escapeHtml,
  exportTablesJson,
  loadEditorTables,
  saveEditorTables,
} from '../data/EditorData';

export class EditorPage {
  private root: HTMLElement;
  private events: EventBus;
  private tables: EditorTable[];
  private el: HTMLElement;

  constructor(root: HTMLElement, events: EventBus) {
    this.root = root;
    this.events = events;
    this.tables = loadEditorTables();

    this.el = document.createElement('div');
    this.el.id = 'editor-overlay';
    this.el.className = 'hidden';
    this.root.appendChild(this.el);
    this.render();
  }

  /** 打开编辑器（暂停游戏逻辑） */
  open(): void {
    this.el.classList.remove('hidden');
    this.events.emit('game-pause', true);
  }

  /** 关闭编辑器（恢复游戏逻辑） */
  close(): void {
    this.el.classList.add('hidden');
    this.events.emit('game-pause', false);
    this.events.emit('editor-closed', undefined);
  }

  private render(): void {
    const tablesHtml = this.tables.map((t) => this.tableHtml(t)).join('');
    this.el.innerHTML = `
      <div class="editor-head">
        <div>
          <h1>⚙ 棋子参数数据库</h1>
          <div class="hint">列 = 兵种棋子（点「+ 列」增加兵种）；行 = 棋子属性（点「+ 行」增加属性）；修改自动保存</div>
        </div>
        <div class="editor-actions">
          <button class="editor-export" id="editor-export">⬇ 导出 JSON</button>
          <button class="editor-close" id="editor-close">关闭 ✕</button>
        </div>
      </div>
      <div class="editor-tables">${tablesHtml}</div>
      <div class="editor-save-tip">数据保存在本地浏览器（localStorage），刷新不丢失；「导出 JSON」可下载全部参数</div>
    `;
    this.bindEvents();
  }

  private tableHtml(t: EditorTable): string {
    // 列名可直接编辑
    const head = t.columns
      .map(
        (c, ci) =>
          `<th><input class="name-input" data-col-name="${t.id}" data-col-index="${ci}" value="${escapeHtml(c)}"></th>`,
      )
      .join('');
    const rowsHtml = t.rows
      .map((r, ri) => {
        const cellsHtml = t.columns
          .map((_c, ci) => {
            const v = t.cells[ri]?.[ci] ?? 0;
            return `<td><input type="number" step="any" data-table="${t.id}" data-row="${ri}" data-col="${ci}" value="${v}"></td>`;
          })
          .join('');
        // 行名可直接编辑
        return `<tr><th class="row-head"><input class="name-input" data-row-name="${t.id}" data-row-index="${ri}" value="${escapeHtml(r)}"></th>${cellsHtml}<td></td></tr>`;
      })
      .join('');
    const teamColor = t.team === 'ally' ? '#e63946' : '#3a86ff';
    return `
      <div class="editor-table-card">
        <h2><span class="team-dot" style="background:${teamColor}"></span>${escapeHtml(t.name)}</h2>
        <table class="editor-table">
          <thead>
            <tr>
              <th>属性 \\ 兵种</th>
              ${head}
              <th><button class="editor-add-btn" data-add-col="${t.id}">+ 列</button></th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr>
              <th class="row-head"><button class="editor-add-btn" data-add-row="${t.id}">+ 行</button></th>
              <td colspan="${t.columns.length}"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  private bindEvents(): void {
    this.el.querySelector('#editor-close')!.addEventListener('click', () => this.close());

    // 导出 JSON：下载全部棋子参数
    this.el.querySelector('#editor-export')!.addEventListener('click', () => {
      const json = exportTablesJson(this.tables);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'long-eagle-pieces.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    // 单元格编辑
    this.el.querySelectorAll<HTMLInputElement>('input[data-table]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const t = this.tables.find((x) => x.id === inp.dataset.table);
        if (!t) return;
        const ri = Number(inp.dataset.row);
        const ci = Number(inp.dataset.col);
        if (t.cells[ri]) t.cells[ri][ci] = Number(inp.value) || 0;
        saveEditorTables(this.tables);
      });
    });

    // 列名编辑（兵种名称）
    this.el.querySelectorAll<HTMLInputElement>('input[data-col-name]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const t = this.tables.find((x) => x.id === inp.dataset.colName);
        if (!t) return;
        const ci = Number(inp.dataset.colIndex);
        const name = inp.value.trim();
        if (name) t.columns[ci] = name;
        saveEditorTables(this.tables);
      });
    });

    // 行名编辑（属性名称）
    this.el.querySelectorAll<HTMLInputElement>('input[data-row-name]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const t = this.tables.find((x) => x.id === inp.dataset.rowName);
        if (!t) return;
        const ri = Number(inp.dataset.rowIndex);
        const name = inp.value.trim();
        if (name) t.rows[ri] = name;
        saveEditorTables(this.tables);
      });
    });

    // + 列：增加兵种棋子
    this.el.querySelectorAll<HTMLButtonElement>('[data-add-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = this.tables.find((x) => x.id === btn.dataset.addCol);
        if (!t) return;
        const name = window.prompt('新兵种（棋子）名称：');
        if (!name) return;
        t.columns.push(name);
        for (const row of t.cells) row.push(0);
        saveEditorTables(this.tables);
        this.render();
      });
    });

    // + 行：增加棋子属性
    this.el.querySelectorAll<HTMLButtonElement>('[data-add-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = this.tables.find((x) => x.id === btn.dataset.addRow);
        if (!t) return;
        const name = window.prompt('新属性名称：');
        if (!name) return;
        t.rows.push(name);
        t.cells.push(new Array(t.columns.length).fill(0));
        saveEditorTables(this.tables);
        this.render();
      });
    });
  }
}
