// ============ HUD 界面（DOM 覆盖层） ============

import * as THREE from 'three';
import { DECK, ELIXIR, HAND_SIZE, Team, UNIT_DEFS } from '../config';
import { EventBus } from '../core/EventBus';
import { Tower } from '../entities/Tower';
import { EditorPage } from './EditorPage';

interface CardUI {
  id: string;
  el: HTMLDivElement;
  cost: number;
}

export class HUD {
  private root: HTMLElement;
  private events: EventBus;
  private camera: THREE.PerspectiveCamera;
  private elixirFill: HTMLElement;
  private elixirText: HTMLElement;
  private cards: CardUI[] = [];
  private handQueue: string[] = [];
  private selected: string | null = null;
  private toastEl: HTMLElement;
  private toastTimer: number | undefined;
  private onDeploy: (unitId: string, x: number, z: number) => boolean;
  private scoreEls: { ally: HTMLElement; enemy: HTMLElement };
  private currentElixir = ELIXIR.start;
  private pauseOverlay: HTMLDivElement;
  private introEl: HTMLElement;

  constructor(root: HTMLElement, events: EventBus, camera: THREE.PerspectiveCamera, onDeploy: (unitId: string, x: number, z: number) => boolean) {
    this.root = root;
    this.events = events;
    this.camera = camera;
    this.onDeploy = onDeploy;
    this.handQueue = [...DECK];

    // 顶部栏
    const top = document.createElement('div');
    top.className = 'hud-panel';
    top.id = 'top-bar';
    top.innerHTML = `
      <div class="team-label ally"><span class="dot"></span><span>我方</span><span class="tower-score" id="score-ally">7</span></div>
      <div style="font-size:16px">⚔️ 龙与鹰</div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy">7</span><span>敌方</span><span class="dot"></span></div>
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

    // 右上角控制栏（暂停/退出）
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
      // 打开编辑器时若在暂停中先收起暂停遮罩
      this.pauseOverlay.classList.add('hidden');
      pauseBtn.textContent = '⏸ 暂停';
      editor.open();
    });

    // 退出：回主界面
    ctrl.querySelector('#btn-exit')!.addEventListener('click', () => {
      this.pauseOverlay.classList.add('hidden');
      this.events.emit('game-exit', undefined);
    });

    // 手牌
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
    for (let i = 0; i < HAND_SIZE; i++) this.drawCard();

    // 事件订阅
    this.events.on('elixir-changed', (v: number) => this.updateElixir(v));
    this.events.on('tower-destroyed', (t: Tower) => this.onTowerDestroyed(t));
    this.events.on('flag-captured', (t: Tower) => {
      this.showToast(t.team === 'ally' ? '🚩 我方占领了一面旗帜！' : '🔵 敌方占领了一面旗帜…');
    });
    this.events.on('game-over', (winner: string) => this.showToast(winner === 'ally' ? '🎉 胜利！' : '😢 失败…'));
    this.events.on('unit-dead', () => undefined);
  }

  private drawCard(): void {
    if (this.handQueue.length === 0) this.handQueue = [...DECK];
    const id = this.handQueue.shift()!;
    const def = UNIT_DEFS[id];
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-cost">${def.cost}</div>
      <div class="card-icon">${def.icon}</div>
      <div class="card-name">${def.name}</div>
    `;
    card.addEventListener('click', () => this.selectCard(id));
    document.getElementById('card-hand')!.appendChild(card);
    this.cards.push({ id, el: card, cost: def.cost });
    this.refreshCardStates();
  }

  private selectCard(id: string): void {
    const def = UNIT_DEFS[id];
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
    this.refreshCardStates();
  }

  private onTowerDestroyed(t: Tower): void {
    this.showToast(t.team === 'enemy' ? '🚩 敌方旗帜被摧毁！' : '🏳️ 我方旗帜被摧毁…');
  }

  /** 注册建筑血条标签（已取消：旗帜不显示血量与图标） */
  registerTowerLabel(_tower: Tower): void {
    // 无操作：不再显示旗帜血条与图标
  }

  /** 每帧更新：建筑血条投影（已取消） */
  updateProjected(_dt: number): void {
    // 无操作
  }

  /** 手牌消费后替换卡牌 */
  onSpent(id: string): void {
    const idx = this.cards.findIndex((c) => c.id === id);
    if (idx >= 0) {
      this.cards[idx].el.remove();
      this.cards.splice(idx, 1);
      this.drawCard();
    }
    this.selected = null;
  }

  /** 尝试在 (x,z) 部署当前选中卡牌 */
  tryDeploy(x: number, z: number): boolean {
    if (!this.selected) return false;
    const ok = this.onDeploy(this.selected, x, z);
    if (ok) {
      const cost = UNIT_DEFS[this.selected].cost;
      this.events.emit('spend-elixir', cost);
      this.onSpent(this.selected);
      this.refreshCardStates();
    } else {
      this.showToast('⚠️ 这里不能部署（需在自己棋子周围 3 圈内的空格子）');
    }
    return ok;
  }

  getSelectedCard(): string | null {
    return this.selected;
  }

  /** 更新顶部双方剩余旗帜数 */
  updateScore(ally: number, enemy: number): void {
    this.scoreEls.ally.textContent = String(ally);
    this.scoreEls.enemy.textContent = String(enemy);
  }

  /** 退出对局：回到开始界面并重置手牌 */
  resetToIntro(): void {
    // 隐藏暂停遮罩
    if (this.pauseOverlay) this.pauseOverlay.classList.add('hidden');
    // 重置手牌
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.handQueue = [...DECK];
    this.selected = null;
    for (let i = 0; i < HAND_SIZE; i++) this.drawCard();
    // 显示引导面板（开始按钮的绑定在构造时已建立）
    if (this.introEl) {
      this.introEl.classList.remove('hidden');
    }
    // 计分归位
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
