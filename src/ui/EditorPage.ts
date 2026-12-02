// ============ 棋子参数编辑页面（单表 + 阵营行） ============
// 一张表：列是兵种棋子，行是棋子属性，均可添加或删除。
// 「阵营」行：龙 / 鹰。单元格可直接编辑并自动保存。

import { EventBus } from '../core/EventBus';
import { icon } from './Icons';
import { bindTranslation, localized, localizedOption, teamNames, translate, translationAttrs } from './Language';
import {
  AIR_DEFENSE_DEPLOYMENT_TIME,
  AIR_DEFENSE_ROW,
  ATTACK_PRIORITY_ROW,
  DEPLOYMENT_TIME_ROW,
  EditorTable,
  FLIGHT_ALTITUDE_ROW,
  MAX_TARGET_ALTITUDE_ROW,
  LOGISTICS_ROWS,
  logisticsDefault,
  MAX_UNIT_STARS,
  PIECE_TYPE_ROW,
  STAR_LEVEL_ROW,
  clampDeploymentTime,
  clampUnitCost,
  clampUnitStars,
  escapeHtml,
  exportTableJson,
  isCostRow,
  isTeamRow,
  loadEditorTable,
  minimumUnitStars,
  saveEditorTable,
} from '../data/EditorData';
import { resolvePieceDesign } from '../models/PieceDesign';
import './EditorPage.css';

const logisticsLabels = {
  补给: 'Supply',
  移动耗补给: 'Supply per unit of travel',
  攻击耗补给: 'Supply per shot',
  雨天抗性: 'Rain resistance',
};

function logisticsField(row: string): keyof typeof LOGISTICS_ROWS | undefined {
  const label = row.trim();
  return Object.hasOwn(LOGISTICS_ROWS, label) ? label as keyof typeof LOGISTICS_ROWS : undefined;
}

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
          <h1 class="icon-label">${icon('settings')} ${localized('棋子参数数据库', 'Unit Stats Database')}</h1>
          <div class="hint">${localized(
            `点击列头加号可插入兵种。费用为 1 点及以上的整数，星级决定解锁等级。防空架设时间为 ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max} 秒。射高是可攻击的目标高度上限。修改自动保存。`,
            `Use the plus button in a column header to insert a unit. Cost is a whole number starting at 1 AP. Stars set the unlock level. Air defense setup takes ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max}s. Target ceiling is the highest altitude a unit can attack. Changes save automatically.`,
          )}</div>
        </div>
        <div class="editor-actions">
          <button class="editor-export icon-label" id="editor-export" type="button">${icon('download')} ${localized('导出 JSON', 'Export JSON')}</button>
          <button class="editor-close icon-label" id="editor-close" type="button">${icon('close')} ${localized('关闭', 'Close')}</button>
        </div>
      </div>
      <div class="editor-tables single">${this.tableHtml()}</div>
      <div class="editor-save-tip">${localized('数据保存在本地浏览器。使用「导出 JSON」下载全部参数。', 'Data is saved in this browser. Use Export JSON to download the full table.')}</div>
    `;
    this.el.querySelector('.editor-table-scroll')!.scrollLeft = scrollLeft;
    this.bindEvents();
  }

  private tableHtml(): string {
    const t = this.table;
    const defenseRow = t.rows.findIndex((row) => row.trim() === AIR_DEFENSE_ROW);
    const head = t.columns
      .map(
        (c, ci) =>
          `<th class="col-head">
            <button class="editor-add-btn editor-insert-btn icon-label" type="button" data-add-col="${ci}" ${translationAttrs('title', '在此列左侧插入兵种', 'Insert a unit to the left')} ${translationAttrs('aria-label', `在「${c}」前插入兵种`, `Insert a unit before ${c}`)}>${icon('plus')}</button>
            <input class="name-input" data-col-name="${ci}" value="${escapeHtml(c)}">
            <button class="editor-del-btn icon-label" type="button" data-del-col="${ci}" ${translationAttrs('title', '删除该兵种', 'Delete this unit')} ${translationAttrs('aria-label', `删除兵种 ${c}`, `Delete unit ${c}`)}>${icon('close')}</button>
          </th>`,
      )
      .join('');
    const rowsHtml = t.rows
      .map((r, ri) => {
        const isTeam = isTeamRow(r);
        const logistics = logisticsField(r);
        const isType = r.trim() === PIECE_TYPE_ROW;
        const isPriority = r.trim() === ATTACK_PRIORITY_ROW;
        const isDeploymentTime = r.trim() === DEPLOYMENT_TIME_ROW;
        const isAltitude = r.trim() === FLIGHT_ALTITUDE_ROW || r.trim() === MAX_TARGET_ALTITUDE_ROW;
        const isCost = isCostRow(r);
        const isStarLevel = r.trim() === STAR_LEVEL_ROW;
        const isAirDefense = r.trim() === AIR_DEFENSE_ROW;
        const cellsHtml = t.columns
          .map((name, ci) => {
            const v = t.cells[ri]?.[ci] ?? (isType || isPriority ? '' : 0);
            if (isTeam) {
              return `<td><select data-cell="${ri},${ci}">${localizedOption('0', ...teamNames.ally, v === 0)}${localizedOption('1', ...teamNames.enemy, v === 1)}</select></td>`;
            }
            if (isType || isPriority) {
              const placeholder = isPriority ? translationAttrs('placeholder', '就近', 'Nearest target') : 'placeholder="兵 / 甲 / 空"';
              return `<td><input type="text" data-cell="${ri},${ci}" data-text-cell aria-label="${escapeHtml(`${name} ${r}`)}" ${placeholder} value="${escapeHtml(String(v))}"></td>`;
            }
            if (isAirDefense) {
              const enabled = Number(v) === 1;
              return `<td><select data-cell="${ri},${ci}" aria-label="${escapeHtml(`${name} ${r}`)}">${localizedOption('0', '否', 'No', !enabled)}${localizedOption('1', '是', 'Yes', enabled)}</select></td>`;
            }
            if (logistics) {
              const min = logistics === '雨天抗性' || logistics === '补给' ? 1 : 0;
              const max = logistics === '雨天抗性' ? ' max="10"' : '';
              const value = t.cells[ri]?.[ci] === '' ? '' : v;
              return `<td><input type="number" min="${min}"${max} step="any" data-cell="${ri},${ci}" ${translationAttrs('aria-label', `${name} ${logistics}`, `${name} ${logisticsLabels[logistics]}`)} value="${escapeHtml(String(value))}"></td>`;
            }
            if (isDeploymentTime || isAltitude || isCost || isStarLevel) {
              const airDefenseTime = isDeploymentTime && Number(t.cells[defenseRow]?.[ci]) === 1;
              const min = isCost ? 1 : isStarLevel ? minimumUnitStars(resolvePieceDesign(name)) : airDefenseTime ? AIR_DEFENSE_DEPLOYMENT_TIME.min : 0;
              const max = isStarLevel ? MAX_UNIT_STARS : airDefenseTime ? AIR_DEFENSE_DEPLOYMENT_TIME.max : undefined;
              const limit = max === undefined ? '' : ` max="${max}"`;
              return `<td><input type="number" min="${min}"${limit} step="${isStarLevel || isCost ? 1 : 'any'}" data-cell="${ri},${ci}" aria-label="${escapeHtml(`${name} ${r}`)}" value="${escapeHtml(String(v))}"></td>`;
            }
            return `<td><input type="text" data-cell="${ri},${ci}" value="${escapeHtml(String(v))}"></td>`;
          })
          .join('');
        const title = isTeam ? translationAttrs('title', '阵营：龙 / 鹰', 'Faction: Dragon or Eagle') : '';
        const rowHead = logistics ? localized(logistics, logisticsLabels[logistics]) : isType || isPriority || isDeploymentTime || isAltitude || isStarLevel || isAirDefense ? escapeHtml(r) :
          `<input class="name-input" data-row-name="${ri}" value="${escapeHtml(r)}" ${title}><button class="editor-del-btn icon-label" type="button" data-del-row="${ri}" ${translationAttrs('title', '删除该属性', 'Delete this stat')} ${translationAttrs('aria-label', `删除属性 ${r}`, `Delete stat ${r}`)}>${icon('close')}</button>`;
        return `<tr><th class="row-head" scope="row">${rowHead}</th>${cellsHtml}<td></td></tr>`;
      })
      .join('');
    return `
      <div class="editor-table-card">
        <div class="editor-table-scroll">
          <table class="editor-table">
            <thead>
              <tr>
                <th>${localized('属性 / 兵种', 'Stats / Units')}</th>
                ${head}
                <th><button class="editor-add-btn icon-label" type="button" data-add-col="${t.columns.length}" ${translationAttrs('aria-label', '新增兵种列', 'Add a unit column')}>${icon('plus')} ${localized('列', 'Column')}</button></th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr>
                <th class="row-head"><button class="editor-add-btn icon-label" type="button" data-add-row ${translationAttrs('aria-label', '新增属性行', 'Add a stat row')}>${icon('plus')} ${localized('行', 'Row')}</button></th>
                <td colspan="${t.columns.length + 1}"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    const defenseRow = this.table.rows.findIndex((row) => row.trim() === AIR_DEFENSE_ROW);
    const deploymentRow = this.table.rows.findIndex((row) => row.trim() === DEPLOYMENT_TIME_ROW);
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
        if (el instanceof HTMLInputElement && el.type === 'number' && this.table.cells[ri]) {
          const row = this.table.rows[ri];
          const logistics = logisticsField(row);
          if (logistics) {
            const min = Number(el.min);
            const max = el.max ? Number(el.max) : Infinity;
            const value = raw === '' ? '' : Math.min(max, Math.max(min, num));
            this.table.cells[ri][ci] = value;
            el.value = String(value);
            saveEditorTable(this.table);
            return;
          }
          const value = row.trim() === STAR_LEVEL_ROW ? clampUnitStars(num, resolvePieceDesign(this.table.columns[ci]))
            : ri === deploymentRow ? clampDeploymentTime(num, Number(this.table.cells[defenseRow]?.[ci]) === 1)
            : isCostRow(row) ? clampUnitCost(num) : Math.max(0, Number.isFinite(num) ? num : 0);
          this.table.cells[ri][ci] = value;
          el.value = String(value);
        } else if (this.table.cells[ri]) {
          // 能转数字则存数字，否则保留文本（兼容各种数据）
          this.table.cells[ri][ci] = !el.hasAttribute('data-text-cell') && raw !== '' && Number.isFinite(num) ? num : raw;
          if (ri === defenseRow) {
            const input = this.el.querySelector<HTMLInputElement>(`input[data-cell="${deploymentRow},${ci}"]`);
            if (input) {
              const enabled = num === 1;
              const time = clampDeploymentTime(Number(input.value), enabled);
              input.min = String(enabled ? AIR_DEFENSE_DEPLOYMENT_TIME.min : 0);
              input.max = enabled ? String(AIR_DEFENSE_DEPLOYMENT_TIME.max) : '';
              input.value = String(time);
              this.table.cells[deploymentRow][ci] = time;
            }
          }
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
          const add = inp.parentElement?.querySelector('[data-add-col]');
          const remove = inp.parentElement?.querySelector('[data-del-col]');
          if (add) bindTranslation(add, 'aria-label', `在「${name}」前插入兵种`, `Insert a unit before ${name}`);
          if (remove) bindTranslation(remove, 'aria-label', `删除兵种 ${name}`, `Delete unit ${name}`);
          const row = this.table.rows.findIndex((label) => label.trim() === STAR_LEVEL_ROW);
          const input = this.el.querySelector<HTMLInputElement>(`input[data-cell="${row},${ci}"]`);
          if (input) {
            const model = resolvePieceDesign(name);
            const stars = clampUnitStars(Number(input.value), model);
            this.table.cells[row][ci] = stars;
            input.min = String(minimumUnitStars(model));
            input.value = String(stars);
            input.setAttribute('aria-label', `${name} ${STAR_LEVEL_ROW}`);
          }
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
        const name = window.prompt(translate('新兵种名称', 'New unit name'))?.trim();
        if (!name) return;
        const ci = Number(btn.dataset.addCol);
        const stars = minimumUnitStars(resolvePieceDesign(name));
        this.table.columns.splice(ci, 0, name);
        this.table.cells.forEach((row, ri) => {
          const attribute = this.table.rows[ri].trim();
          const logistics = logisticsField(attribute);
          const initial = logistics ? logisticsDefault(resolvePieceDesign(name), LOGISTICS_ROWS[logistics])
            : attribute === PIECE_TYPE_ROW || attribute === ATTACK_PRIORITY_ROW ? '' : attribute === STAR_LEVEL_ROW ? stars : 0;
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
        const name = window.prompt(translate('新属性名称', 'New stat name'));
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
          window.alert(translate('至少保留一个兵种', 'Keep at least one unit'));
          return;
        }
        const ci = Number(btn.dataset.delCol);
        const name = this.table.columns[ci];
        if (!window.confirm(translate(`确定删除兵种「${name}」吗？`, `Delete the unit “${name}”?`))) return;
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
          window.alert(translate('至少保留一个属性', 'Keep at least one stat'));
          return;
        }
        const ri = Number(btn.dataset.delRow);
        const name = this.table.rows[ri];
        if (!window.confirm(translate(`确定删除属性「${name}」吗？`, `Delete the stat “${name}”?`))) return;
        this.table.rows.splice(ri, 1);
        this.table.cells.splice(ri, 1);
        saveEditorTable(this.table);
        this.render();
      });
    });
  }
}
