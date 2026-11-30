// ============ HUD 界面（DOM 覆盖层） ============
// 手牌、点数、血条、阵营选择、暂停和编辑器入口。

import * as THREE from 'three';
import { ELIXIR, HAND_SIZE, getUnitDefs, MatchResult, Team, UnitDef } from '../config';
import { EventBus } from '../core/EventBus';
import { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { EditorPage } from './EditorPage';
import { CardArtwork } from './CardArtwork';
import { pieceFamily } from '../models/PieceDesign';

interface CardUI {
  id: string;
  el: HTMLButtonElement;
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
  private playerTeam: Team = 'ally';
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

  constructor(
    root: HTMLElement,
    events: EventBus,
    camera: THREE.PerspectiveCamera,
    private readonly artwork: CardArtwork,
    onDeploy: (unitId: string, x: number, z: number) => boolean,
  ) {
    this.root = root;
    this.events = events;
    this.camera = camera;
    this.onDeploy = onDeploy;
    this.root.classList.add('choosing-team');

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

    // 点数条
    const elixirWrap = document.createElement('div');
    elixirWrap.id = 'elixir-wrap';
    elixirWrap.innerHTML = `
      <div id="elixir-bar"><div id="elixir-fill"></div><div id="elixir-text">5 / 10</div></div>
    `;
    this.root.appendChild(elixirWrap);
    this.elixirFill = elixirWrap.querySelector('#elixir-fill')!;
    this.elixirText = elixirWrap.querySelector('#elixir-text')!;

    // 刷新手牌按钮（消耗 2 点数）
    const rerollBtn = document.createElement('button');
    rerollBtn.id = 'btn-reroll';
    rerollBtn.className = 'hud-panel';
    rerollBtn.title = '刷新手牌（消耗 2 点数）';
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
      <p>选择阵营开始对战</p>
      <div class="team-options">
        <button type="button" data-team="ally"><span aria-hidden="true">🐉</span> 龙方</button>
        <button type="button" data-team="enemy"><span aria-hidden="true">🦅</span> 鹰方</button>
      </div>
      <p class="intro-help">选牌后点击战场指定落点。棋子从己方边缘对齐落点入场，抵达后开始作战。<br/>
        <small>左键旋转 · 右键平移 · 滚轮缩放</small>
      </p>
    `;
    this.root.appendChild(intro);
    intro.querySelector('[data-team="ally"]')!.addEventListener('click', () => this.events.emit<Team>('game-start', 'ally'));
    intro.querySelector('[data-team="enemy"]')!.addEventListener('click', () => this.events.emit<Team>('game-start', 'enemy'));

    // 事件订阅
    this.events.on('elixir-changed', (v: number) => this.updateElixir(v));
    this.events.on('tower-destroyed', (t: Tower) => {
      const label = this.labels.get(t.id);
      if (label) {
        label.el.remove();
        this.labels.delete(t.id);
      }
      this.showToast(t.team === this.playerTeam ? '🏳️ 我方旗帜被摧毁…' : '🚩 敌方旗帜被摧毁！');
    });
    this.events.on('flag-captured', (t: Tower) => {
      this.showToast(t.team === this.playerTeam ? '🚩 我方占领了一面旗帜！' : '🏳️ 敌方占领了一面旗帜…');
    });
    this.events.on('unit-spawned', (u: Unit) => this.registerUnitLabel(u));
    this.events.on('unit-dead', (u: Unit) => {
      const label = this.labels.get(u.id);
      if (label) {
        label.el.remove();
        this.labels.delete(u.id);
      }
    });
    this.events.on('game-over', (result: MatchResult) => this.showGameOver(result));
  }

  // ---------- 手牌 ----------
  /** 重新加载卡牌（编辑器数据变更后调用） */
  reloadCards(): void {
    this.deck = getUnitDefs(this.playerTeam);
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.cardCursor = 0;
    this.selected = null;
    for (let i = 0; i < HAND_SIZE; i++) this.drawCard();
    this.refreshCardStates();
  }

  private drawCard(): void {
    if (this.deck.length === 0) return;
    const def = this.deck[this.cardCursor % this.deck.length];
    this.cardCursor++;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `card card-${pieceFamily(def.model)}`;
    card.title = `${def.name} · ${def.cost} 点`;
    card.setAttribute('aria-label', card.title);
    const cost = document.createElement('span');
    cost.className = 'card-cost';
    cost.setAttribute('aria-hidden', 'true');
    cost.textContent = String(def.cost);
    const name = document.createElement('span');
    name.className = 'card-name';
    name.setAttribute('aria-hidden', 'true');
    name.textContent = def.name;
    card.append(this.artwork.create(def.model, this.playerTeam), cost, name);
    card.addEventListener('click', () => this.selectCard(def.id));
    document.getElementById('card-hand')!.appendChild(card);
    this.cards.push({ id: def.id, el: card, cost: def.cost });
    this.refreshCardStates();
  }

  private selectCard(id: string): void {
    const def = this.deck.find((u) => u.id === id);
    if (!def) return;
    if (!this.economyCanSpend(def.cost)) {
      this.showToast('点数不足 💧');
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
      const selected = this.selected === c.id;
      const unavailable = this.currentElixir < c.cost;
      c.el.classList.toggle('selected', selected);
      c.el.classList.toggle('disabled', unavailable);
      c.el.setAttribute('aria-pressed', String(selected));
      c.el.setAttribute('aria-disabled', String(unavailable));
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
  /** 注册单位血条 */
  registerUnitLabel(unit: Unit): void {
    const y = (pieceFamily(unit.stats.model) === 'tank' ? 1.30 : 1.24) * unit.mesh.scale.y;
    this.addLabel(
      unit.id,
      () => unit.mesh.position.clone().add(new THREE.Vector3(0, y, 0)),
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
    team: Team,
    getVisible: () => boolean,
  ): void {
    if (this.labels.has(id)) return;
    const el = document.createElement('div');
    el.className = `world-label ${team === this.playerTeam ? 'ally' : 'enemy'}`;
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

  /** 刷新手牌（消耗 2 点数） */
  private rerollCards(): void {
    const REROLL_COST = 2;
    if (this.currentElixir < REROLL_COST) {
      this.showToast('点数不足，无法刷新手牌');
      return;
    }
    this.events.emit('spend-elixir', REROLL_COST);
    this.reloadCards();
  }

  tryDeploy(x: number, z: number): boolean {
    if (!this.selected) return false;
    const ok = this.onDeploy(this.selected, x, z);
    if (ok) {
      const def = this.deck.find((u) => u.id === this.selected);
      this.events.emit('spend-elixir', def?.cost ?? 0);
      this.onSpent(this.selected);
      this.refreshCardStates();
      this.showToast('已下达部署指令');
    } else {
      this.showToast('请选择战场范围内、避开旗座的落点');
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
  private showGameOver({ winner, reason }: MatchResult): void {
    const win = winner === this.playerTeam;
    const summary = reason === 'main-flag-captured'
      ? (win ? '你攻占了对方主旗。' : '己方主旗已被对手攻占。')
      : (win ? '对方已失去所有旗帜。' : '己方已失去所有旗帜。');
    this.gameOverOverlay.innerHTML = `
      <div class="gameover-box">
        <h2>${win ? '🎉 胜利！' : '😢 失败…'}</h2>
        <p>${summary}</p>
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

  showBattle(team: Team): void {
    this.playerTeam = team;
    this.root.dataset.playerTeam = team;
    this.root.classList.remove('choosing-team');
    this.introEl.classList.add('hidden');
    this.reloadCards();
  }

  /** 退出对局：回到开始界面并重置手牌 */
  resetToIntro(): void {
    this.pauseOverlay.classList.add('hidden');
    this.gameOverOverlay.classList.add('hidden');
    this.root.querySelector('#btn-pause')!.textContent = '⏸ 暂停';
    // 清理全部血条标签（旗帜会重建）
    for (const label of this.labels.values()) label.el.remove();
    this.labels.clear();
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.selected = null;
    this.introEl.classList.remove('hidden');
    this.root.classList.add('choosing-team');
    delete this.root.dataset.playerTeam;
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
