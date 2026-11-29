// ============ HUD 界面（DOM 覆盖层） ============
// 手牌（龙方兵种动态生成）、圣水条、血条系统（单位+旗帜）、暂停/退出、编辑器入口。

import * as THREE from 'three';
import { ELIXIR, HAND_SIZE, getUnitDefs, UnitDef } from '../config';
import { EventBus } from '../core/EventBus';
import { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { EditorPage } from './EditorPage';

interface CardUI {
  id: string;
  el: HTMLDivElement;
  cost: number;
}

interface WorldLabel {
  el: HTMLElement;
  fill: HTMLElement;
  getPos: () => THREE.Vector3;
  getHp: () => number;
  getMax: () => number;
  getVisible: () => boolean;
}

export class HUD {
  private root: HTMLElement;
  private events: EventBus;
  private camera: THREE.PerspectiveCamera;
  private elixirFill: HTMLElement;
  private elixirText: HTMLElement;
  private cards: CardUI[] = [];
  private deck: UnitDef[] = [];
  private cardCursor = 0;
  private selected: string | null = null;
  private toastEl: HTMLElement;
  private toastTimer: number | undefined;
  private onDeploy: (unitId: string, x: number, z: number) => boolean;
  private scoreEls: { ally: HTMLElement; enemy: HTMLElement };
  private currentElixir = ELIXIR.start;
  private pauseOverlay: HTMLDivElement;
  private gameOverOverlay!: HTMLDivElement;
  private introEl: HTMLElement;
  private labels = new Map<string, WorldLabel>();
  private rerollBtn!: HTMLButtonElement;

  constructor(root: HTMLElement, events: EventBus, camera: THREE.PerspectiveCamera, onDeploy: (unitId: string, x: number, z: number) => boolean) {
    this.root = root;
    this.events = events;
    this.camera = camera;
    this.onDeploy = onDeploy;
    this.deck = getUnitDefs('ally');

    // 顶部栏
    const top = document.createElement('div');
    top.className = 'hud-panel';
    top.id = 'top-bar';
    top.innerHTML = `
      <div class="team-label ally"><span class="dot"></span><span>龙方</span><span class="tower-score" id="score-ally">7</span></div>
      <div style="font-size:16px">⚔️ 龙与鹰</div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy">7</span><span>鹰方</span><span class="dot"></span></div>
    `;
    this.root.appendChild(top);
    this.scoreEls = {
      ally: top.querySelector('#score-ally')!,
      enemy: top.querySelector('#score-enemy')!,
    };

    // 圣水条
    const elixirWrap = document.createElement('div');
    elixirWrap.id = 'elixir-wrap';
    elixirWrap.innerHTML = `
      <div id="elixir-bar"><div id="elixir-fill"></div><div id="elixir-text">5 / 10</div></div>
    `;
    this.root.appendChild(elixirWrap);
    this.elixirFill = elixirWrap.querySelector('#elixir-fill')!;
    this.elixirText = elixirWrap.querySelector('#elixir-text')!;

    // 刷新手牌按钮（消耗 2 圣水）
    const rerollBtn = document.createElement('button');
    rerollBtn.id = 'btn-reroll';
    rerollBtn.className = 'hud-panel';
    rerollBtn.title = '刷新手牌（消耗 2 圣水）';
    rerollBtn.textContent = '🔄 刷新手牌 (2💧)';
    this.root.appendChild(rerollBtn);
    rerollBtn.addEventListener('click', () => this.rerollCards());
    this.rerollBtn = rerollBtn;

    // 右上角控制栏（暂停/编辑/退出）
    const ctrl = document.createElement('div');
    ctrl.className = 'hud-panel';
    ctrl.id = 'ctrl-bar';
    ctrl.innerHTML = `
      <button id="btn-pause" title="暂停">⏸ 暂停</button>
      <button id="btn-editor" title="棋子参数">⚙ 编辑</button>
      <button id="btn-exit" title="退出">✕ 退出</button>
    `;
    this.root.appendChild(ctrl);

    // 暂停遮罩
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.id = 'pause-overlay';
    this.pauseOverlay.className = 'hidden';
    this.pauseOverlay.innerHTML = `
      <div class="pause-box">
        <h2>⏸ 已暂停</h2>
        <button id="btn-resume">继续对战</button>
      </div>
    `;
    this.root.appendChild(this.pauseOverlay);

    // 游戏结束结算遮罩
    this.gameOverOverlay = document.createElement('div');
    this.gameOverOverlay.id = 'gameover-overlay';
    this.gameOverOverlay.className = 'hidden';
    this.root.appendChild(this.gameOverOverlay);

    // 暂停 / 恢复
    const pauseBtn = ctrl.querySelector('#btn-pause')!;
    const resumeBtn = this.pauseOverlay.querySelector('#btn-resume')!;
    const togglePause = () => {
      const isPaused = !this.pauseOverlay.classList.contains('hidden');
      if (isPaused) {
        this.pauseOverlay.classList.add('hidden');
        pauseBtn.textContent = '⏸ 暂停';
        this.events.emit('game-pause', false);
      } else {
        this.pauseOverlay.classList.remove('hidden');
        pauseBtn.textContent = '▶ 继续';
        this.events.emit('game-pause', true);
      }
    };
    pauseBtn.addEventListener('click', togglePause);
    resumeBtn.addEventListener('click', togglePause);

    // 棋子参数编辑器
    const editor = new EditorPage(this.root, this.events);
    ctrl.querySelector('#btn-editor')!.addEventListener('click', () => {
      this.pauseOverlay.classList.add('hidden');
      pauseBtn.textContent = '⏸ 暂停';
      editor.open();
    });

    // 退出：回主界面
    ctrl.querySelector('#btn-exit')!.addEventListener('click', () => {
      this.pauseOverlay.classList.add('hidden');
      this.events.emit('game-exit', undefined);
    });

    // 手牌容器
    const hand = document.createElement('div');
    hand.id = 'card-hand';
    this.root.appendChild(hand);

    // Toast
    this.toastEl = document.createElement('div');
    this.toastEl.id = 'toast';
    this.root.appendChild(this.toastEl);

    // 引导面板
    const intro = document.createElement('div');
    intro.id = 'intro-panel';
    this.introEl = intro;
    intro.innerHTML = `
      <h1>🐉 龙与鹰 🦅</h1>
      <p>可爱 3D 兵棋对战 · 旗帜占领<br/>
      点击卡牌选中，再点击己方棋子周围 3 圈内的空格子部署，占领全部旗帜即可获胜！<br/>
      <small>拖动视角：按住右键旋转 · 滚轮缩放</small></p>
      <button id="btn-start">开始对战</button>
    `;
    this.root.appendChild(intro);
    intro.querySelector('#btn-start')!.addEventListener('click', () => {
      intro.classList.add('hidden');
      this.events.emit('game-start', undefined);
    });

    // 初始手牌
    this.reloadCards();

    // 事件订阅
    this.events.on('elixir-changed', (v: number) => this.updateElixir(v));
    this.events.on('tower-destroyed', (t: Tower) => {
      const label = this.labels.get(t.id);
      if (label) {
        label.el.remove();
        this.labels.delete(t.id);
      }
      this.showToast(t.team === 'enemy' ? '🚩 敌方旗帜被摧毁！' : '🏳️ 我方旗帜被摧毁…');
    });
    this.events.on('flag-captured', (t: Tower) => {
      this.showToast(t.team === 'ally' ? '🚩 我方占领了一面旗帜！' : '🔵 敌方占领了一面旗帜…');
    });
    this.events.on('unit-spawned', (u: Unit) => this.registerUnitLabel(u));
    this.events.on('unit-dead', (u: Unit) => {
      const label = this.labels.get(u.id);
      if (label) {
        label.el.remove();
        this.labels.delete(u.id);
      }
    });
    this.events.on('game-over', (winner: string) => this.showGameOver(winner === 'ally'));
  }

  // ---------- 手牌 ----------
  /** 重新加载卡牌（编辑器数据变更后调用） */
  reloadCards(): void {
    this.deck = getUnitDefs('ally');
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.cardCursor = 0;
    this.selected = null;
    for (let i = 0; i < HAND_SIZE; i++) this.drawCard();
    this.refreshCardStates();
  }

  /** 根据兵种名称返回卡牌样式类 */
  private cardStyleClass(name: string): string {
    if (/坦克/.test(name)) return 'card-tank';
    if (/步战车|装甲车|战车/.test(name)) return 'card-veh';
    return 'card-inf';
  }

  private drawCard(): void {
    const defs = this.deck.length > 0 ? this.deck : getUnitDefs('ally');
    if (defs.length === 0) return;
    const def = defs[this.cardCursor % defs.length];
    this.cardCursor++;
    const card = document.createElement('div');
    card.className = 'card ' + this.cardStyleClass(def.id);
    card.innerHTML = `
      <div class="card-cost">${def.cost}</div>
      <div class="card-icon">${def.icon}</div>
      <div class="card-name">${def.name}</div>
    `;
    card.addEventListener('click', () => this.selectCard(def.id));
    document.getElementById('card-hand')!.appendChild(card);
    this.cards.push({ id: def.id, el: card, cost: def.cost });
    this.refreshCardStates();
  }

  private selectCard(id: string): void {
    const def = getUnitDefs('ally').find((u) => u.id === id);
    if (!def) return;
    if (!this.economyCanSpend(def.cost)) {
      this.showToast('圣水不足 💧');
      return;
    }
    this.selected = this.selected === id ? null : id;
    this.refreshCardStates();
  }

  private economyCanSpend(cost: number): boolean {
    return this.currentElixir >= cost;
  }

  private refreshCardStates(): void {
    for (const c of this.cards) {
      c.el.classList.toggle('selected', this.selected === c.id);
      c.el.classList.toggle('disabled', this.currentElixir < c.cost);
    }
    document.getElementById('game-canvas')!.classList.toggle('deploying', this.selected !== null);
  }

  private updateElixir(v: number): void {
    this.currentElixir = v;
    const pct = (v / ELIXIR.cap) * 100;
    this.elixirFill.style.width = `${pct}%`;
    this.elixirText.textContent = `${Math.floor(v)} / ${ELIXIR.cap}`;
    if (this.rerollBtn) {
      this.rerollBtn.classList.toggle('disabled', v < 2);
    }
    this.refreshCardStates();
  }

  // ---------- 血条系统 ----------
  /** 注册旗帜血条 */
  registerTowerLabel(tower: Tower): void {
    this.addLabel(
      tower.id,
      () => tower.pos.clone().add(new THREE.Vector3(0, 2.5, 0)),
      () => tower.hp,
      () => tower.maxHp,
      tower.team,
      () => tower.inVision,
    );
  }

  /** 注册单位血条 */
  registerUnitLabel(unit: Unit): void {
    const y = unit.stats.model === 'tank' ? 1.15 : 1.25;
    this.addLabel(
      unit.id,
      () => unit.pos.clone().add(new THREE.Vector3(0, y, 0)),
      () => unit.hp,
      () => unit.stats.hp,
      unit.team,
      () => unit.mesh.visible,
    );
  }

  private addLabel(
    id: string,
    getPos: () => THREE.Vector3,
    getHp: () => number,
    getMax: () => number,
    team: string,
    getVisible: () => boolean,
  ): void {
    if (this.labels.has(id)) return;
    const el = document.createElement('div');
    el.className = `world-label ${team}`;
    el.innerHTML = `<div class="hp-bar"><div class="hp-fill" style="width:100%"></div></div>`;
    this.root.appendChild(el);
    this.labels.set(id, { el, fill: el.querySelector('.hp-fill')!, getPos, getHp, getMax, getVisible });
  }

  /** 每帧更新：血条投影到屏幕 */
  updateProjected(): void {
    const width = this.root.clientWidth;
    const height = this.root.clientHeight;
    const v = new THREE.Vector3();
    for (const label of this.labels.values()) {
      if (!label.getVisible()) {
        label.el.classList.add('hidden');
        continue;
      }
      const p = label.getPos();
      v.set(p.x, p.y, p.z).project(this.camera);
      const sx = (v.x * 0.5 + 0.5) * width;
      const sy = (-v.y * 0.5 + 0.5) * height;
      const max = label.getMax();
      const ratio = max > 0 ? Math.max(0, Math.min(1, label.getHp() / max)) : 0;
      if (v.z > 1) {
        label.el.classList.add('hidden');
        continue;
      }
      label.el.classList.remove('hidden');
      label.el.style.left = `${sx}px`;
      label.el.style.top = `${sy}px`;
      label.fill.style.width = `${ratio * 100}%`;
    }
  }

  // ---------- 部署 / 其他 ----------
  onSpent(id: string): void {
    const idx = this.cards.findIndex((c) => c.id === id);
    if (idx >= 0) {
      this.cards[idx].el.remove();
      this.cards.splice(idx, 1);
    }
    this.selected = null;
    // 手牌用完 → 自动重新更新
    if (this.cards.length === 0) this.reloadCards();
    else this.refreshCardStates();
  }

  /** 刷新手牌（消耗 2 圣水） */
  private rerollCards(): void {
    const REROLL_COST = 2;
    if (this.currentElixir < REROLL_COST) {
      this.showToast('圣水不足，无法刷新手牌');
      return;
    }
    this.events.emit('spend-elixir', REROLL_COST);
    this.reloadCards();
  }

  tryDeploy(x: number, z: number): boolean {
    if (!this.selected) return false;
    const ok = this.onDeploy(this.selected, x, z);
    if (ok) {
      const def = getUnitDefs('ally').find((u) => u.id === this.selected);
      this.events.emit('spend-elixir', def?.cost ?? 0);
      this.onSpent(this.selected);
      this.refreshCardStates();
    } else {
      this.showToast('⚠️ 不能部署在这里（需在己方棋子周围 3 圈内），卡牌与圣水已保留');
    }
    return ok;
  }

  getSelectedCard(): string | null {
    return this.selected;
  }

  updateScore(ally: number, enemy: number): void {
    this.scoreEls.ally.textContent = String(ally);
    this.scoreEls.enemy.textContent = String(enemy);
  }

  /** 显示游戏结束结算界面 */
  private showGameOver(win: boolean): void {
    this.gameOverOverlay.innerHTML = `
      <div class="gameover-box">
        <h2>${win ? '🎉 胜利！' : '😢 失败…'}</h2>
        <p>${win ? '你占领了全部旗帜，赢下了对局！' : '敌方占领了全部旗帜…'}</p>
        <div class="gameover-actions">
          <button id="btn-restart">🔄 再来一局</button>
          <button id="btn-home">🏠 返回主界面</button>
        </div>
      </div>
    `;
    this.gameOverOverlay.classList.remove('hidden');
    this.gameOverOverlay.querySelector('#btn-restart')!.addEventListener('click', () => {
      this.gameOverOverlay.classList.add('hidden');
      this.events.emit('game-restart', undefined);
    });
    this.gameOverOverlay.querySelector('#btn-home')!.addEventListener('click', () => {
      this.gameOverOverlay.classList.add('hidden');
      this.events.emit('game-exit', undefined);
    });
  }

  /** 隐藏开始面板并直接开始（用于再来一局） */
  hideIntroAndStart(): void {
    if (this.introEl) this.introEl.classList.add('hidden');
    this.events.emit('game-start', undefined);
  }

  /** 退出对局：回到开始界面并重置手牌 */
  resetToIntro(): void {
    if (this.pauseOverlay) this.pauseOverlay.classList.add('hidden');
    // 清理全部血条标签（旗帜会重建）
    for (const label of this.labels.values()) label.el.remove();
    this.labels.clear();
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.selected = null;
    this.reloadCards();
    if (this.introEl) this.introEl.classList.remove('hidden');
    this.updateScore(7, 7);
    this.refreshCardStates();
  }

  private showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 2200);
  }
}
