// ============ 棋子参数编辑页面（单表 + 阵营行） ============
// 一张表：列是兵种棋子，行是棋子属性，均可添加或删除。
// 「阵营」行：龙 / 鹰；「移动」行：左 / 右。单元格可直接编辑并自动保存。

import { EventBus } from '../core/EventBus';
import { icon } from './Icons';
import {
  ATTACK_PRIORITY_ROW,
  DEPLOYMENT_TIME_ROW,
  EditorTable,
  PIECE_TYPE_ROW,
  escapeHtml,
  exportTableJson,
  isMoveRow,
  isTeamRow,
  loadEditorTable,
  saveEditorTable,
} from '../data/EditorData';

export class EditorPage {
  private root: HTMLElement;
  private events: EventBus;
  private table: EditorTable;
  private el: HTMLElement;

  constructor(root: HTMLElement, events: EventBus) {
    this.root = root;
    this.events = events;
    this.table = loadEditorTable();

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
    const scrollLeft = this.el.querySelector('.editor-table-scroll')?.scrollLeft ?? 0;
    this.el.innerHTML = `
      <div class="editor-head">
        <div>
          <h1 class="icon-label">${icon('settings')} <span>棋子参数数据库</span></h1>
          <div class="hint">点击兵种列头的加号可在该列左侧插入。「类型」填写兵、甲等标签。「优先攻击」留空时就近攻击。「部署时间」以秒计，用于架设和收起。修改自动保存。</div>
        </div>
        <div class="editor-actions">
          <button class="editor-export icon-label" id="editor-export" type="button">${icon('download')} <span>导出 JSON</span></button>
          <button class="editor-close icon-label" id="editor-close" type="button">${icon('close')} <span>关闭</span></button>
        </div>
      </div>
      <div class="editor-tables single">${this.tableHtml()}</div>
      <div class="editor-save-tip">数据保存在本地浏览器（localStorage），刷新不丢失；「导出 JSON」可下载全部参数</div>
    `;
    this.el.querySelector('.editor-table-scroll')!.scrollLeft = scrollLeft;
    this.bindEvents();
  }

  private tableHtml(): string {
    const t = this.table;
    const head = t.columns
      .map(
        (c, ci) =>
          `<th class="col-head">
            <button class="editor-add-btn editor-insert-btn icon-label" type="button" data-add-col="${ci}" title="在此列左侧插入兵种" aria-label="${escapeHtml(`在「${c}」前插入兵种`)}">${icon('plus')}</button>
            <input class="name-input" data-col-name="${ci}" value="${escapeHtml(c)}">
            <button class="editor-del-btn icon-label" type="button" data-del-col="${ci}" title="删除该兵种" aria-label="${escapeHtml(`删除兵种 ${c}`)}">${icon('close')}</button>
          </th>`,
      )
      .join('');
    const rowsHtml = t.rows
      .map((r, ri) => {
        const isTeam = isTeamRow(r);
        const isMove = isMoveRow(r);
        const isType = r.trim() === PIECE_TYPE_ROW;
        const isPriority = r.trim() === ATTACK_PRIORITY_ROW;
        const isDeploymentTime = r.trim() === DEPLOYMENT_TIME_ROW;
        const cellsHtml = t.columns
          .map((name, ci) => {
            const v = t.cells[ri]?.[ci] ?? (isType || isPriority ? '' : 0);
            if (isTeam) {
              return `<td><select data-cell="${ri},${ci}"><option value="0"${v === 0 ? ' selected' : ''}>龙</option><option value="1"${v === 1 ? ' selected' : ''}>鹰</option></select></td>`;
            }
            if (isMove) {
              return `<td><select data-cell="${ri},${ci}"><option value="0"${v === 0 ? ' selected' : ''}>左</option><option value="1"${v === 1 ? ' selected' : ''}>右</option></select></td>`;
            }
            if (isType || isPriority) {
              return `<td><input type="text" data-cell="${ri},${ci}" data-text-cell aria-label="${escapeHtml(`${name} ${r}`)}" placeholder="${isPriority ? '就近' : '兵 / 甲'}" value="${escapeHtml(String(v))}"></td>`;
            }
            if (isDeploymentTime) {
              return `<td><input type="number" min="0" step="any" data-cell="${ri},${ci}" aria-label="${escapeHtml(`${name} 部署时间（秒）`)}" value="${escapeHtml(String(v))}"></td>`;
            }
            return `<td><input type="text" data-cell="${ri},${ci}" value="${escapeHtml(String(v))}"></td>`;
          })
          .join('');
        const title = isTeam ? ' title="阵营：龙 / 鹰"' : isMove ? ' title="移动方向：左 / 右"' : '';
        const rowHead = isType || isPriority || isDeploymentTime ? escapeHtml(r) :
          `<input class="name-input" data-row-name="${ri}" value="${escapeHtml(r)}"${title}><button class="editor-del-btn icon-label" type="button" data-del-row="${ri}" title="删除该属性" aria-label="${escapeHtml(`删除属性 ${r}`)}">${icon('close')}</button>`;
        return `<tr><th class="row-head" scope="row">${rowHead}</th>${cellsHtml}<td></td></tr>`;
      })
      .join('');
    return `
      <div class="editor-table-card">
        <div class="editor-table-scroll">
          <table class="editor-table">
            <thead>
              <tr>
                <th>属性 \\ 兵种</th>
                ${head}
                <th><button class="editor-add-btn icon-label" type="button" data-add-col="${t.columns.length}" aria-label="新增兵种列">${icon('plus')} <span>列</span></button></th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr>
                <th class="row-head"><button class="editor-add-btn icon-label" type="button" data-add-row aria-label="新增属性行">${icon('plus')} <span>行</span></button></th>
                <td colspan="${t.columns.length + 1}"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.el.querySelector('#editor-close')!.addEventListener('click', () => this.close());

    // 导出 JSON
    this.el.querySelector('#editor-export')!.addEventListener('click', () => {
      const json = exportTableJson(this.table);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'long-eagle-pieces.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    // 单元格编辑（数字输入 + 下拉选择）
    this.el.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-cell]').forEach((el) => {
      el.addEventListener('change', () => {
        const [ri, ci] = String(el.dataset.cell).split(',').map(Number);
        const raw = el.value.trim();
        const num = Number(raw);
        if (this.table.cells[ri]) {
          // 能转数字则存数字，否则保留文本（兼容各种数据）
          this.table.cells[ri][ci] = !el.hasAttribute('data-text-cell') && raw !== '' && Number.isFinite(num) ? num : raw;
        }
        saveEditorTable(this.table);
      });
    });

    // 列名编辑（兵种名称）
    this.el.querySelectorAll<HTMLInputElement>('input[data-col-name]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const ci = Number(inp.dataset.colName);
        const name = inp.value.trim();
        if (name) {
          this.table.columns[ci] = name;
          inp.parentElement?.querySelector('[data-add-col]')?.setAttribute('aria-label', `在「${name}」前插入兵种`);
          inp.parentElement?.querySelector('[data-del-col]')?.setAttribute('aria-label', `删除兵种 ${name}`);
        }
        saveEditorTable(this.table);
      });
    });

    // 行名编辑（属性名称）
    this.el.querySelectorAll<HTMLInputElement>('input[data-row-name]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const ri = Number(inp.dataset.rowName);
        const name = inp.value.trim();
        if (name) this.table.rows[ri] = name;
        saveEditorTable(this.table);
      });
    });

    // 在指定列的位置新增兵种（默认阵营 0 = 龙方）。
    this.el.querySelectorAll<HTMLButtonElement>('[data-add-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = window.prompt('新兵种（棋子）名称：')?.trim();
        if (!name) return;
        const ci = Number(btn.dataset.addCol);
        this.table.columns.splice(ci, 0, name);
        this.table.cells.forEach((row, ri) => {
          const attribute = this.table.rows[ri].trim();
          const initial = attribute === PIECE_TYPE_ROW || attribute === ATTACK_PRIORITY_ROW ? '' : 0;
          while (row.length < ci) row.push(initial);
          row.splice(ci, 0, initial);
        });
        saveEditorTable(this.table);
        this.render();
        this.el.querySelector<HTMLInputElement>(`[data-col-name="${ci}"]`)?.focus();
      });
    });

    // + 行：增加棋子属性
    this.el.querySelectorAll<HTMLButtonElement>('[data-add-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = window.prompt('新属性名称：');
        if (!name) return;
        this.table.rows.push(name);
        this.table.cells.push(new Array(this.table.columns.length).fill(0));
        saveEditorTable(this.table);
        this.render();
      });
    });

    // 删列：删除兵种
    this.el.querySelectorAll<HTMLButtonElement>('[data-del-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.table.columns.length <= 1) {
          window.alert('至少保留一个兵种');
          return;
        }
        const ci = Number(btn.dataset.delCol);
        const name = this.table.columns[ci];
        if (!window.confirm(`确定删除兵种「${name}」吗？`)) return;
        this.table.columns.splice(ci, 1);
        for (const row of this.table.cells) row.splice(ci, 1);
        saveEditorTable(this.table);
        this.render();
      });
    });

    // 删行：删除属性
    this.el.querySelectorAll<HTMLButtonElement>('[data-del-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.table.rows.length <= 1) {
          window.alert('至少保留一个属性');
          return;
        }
        const ri = Number(btn.dataset.delRow);
        const name = this.table.rows[ri];
        if (!window.confirm(`确定删除属性「${name}」吗？`)) return;
        this.table.rows.splice(ri, 1);
        this.table.cells.splice(ri, 1);
        saveEditorTable(this.table);
        this.render();
      });
    });
  }
}
