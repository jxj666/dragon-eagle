// ============ HUD 界面（DOM 覆盖层） ============
// 手牌、点数、血条、阵营选择、暂停和编辑器入口。

import * as THREE from 'three';
import { ARENA_MAPS, ArenaMap, BASE_PROGRESSION, DEFAULT_AI_DIFFICULTY, ELIXIR, HAND_REROLL_COST, getCardDefs, MatchResult, Team } from '../config';
import type { AIDifficulty } from '../config';
import { EventBus } from '../core/EventBus';
import { drawHand } from '../core/Deck';
import { DEFAULT_TOUCH_VIEW_ANGLE, TOUCH_VIEW_ANGLES } from '../core/OrbitCamera';
import { CARD_TYPE_LABELS, getCardType, isEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import type { CardDef } from '../data/EffectCards';
import { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { EditorPage } from './EditorPage';
import { CardArtwork } from './CardArtwork';
import { getCardDisplayName, getCardIdentity } from './CardIdentity';
import { mountFullscreenButton } from './Fullscreen';
import { mountGameGuide } from './GameGuide';
import { icon } from './Icons';
import { Minimap } from './Minimap';
import type { MinimapState } from './Minimap';
import { FIGHTER_PATROL_RADIUS, isFighterDesign, pieceFamily, unitDeploymentCount } from '../models/PieceDesign';
import type { ElixirState } from '../systems/EconomySystem';
import type { GameAudio } from '../audio/GameAudio';
import './TacticalHUD.css';

interface CardUI {
  def: CardDef;
  el: HTMLButtonElement;
}

interface WorldLabel {
  el: HTMLElement;
  fill: HTMLElement;
  isMainBase: boolean;
  getPos: (out: THREE.Vector3) => THREE.Vector3;
  getHp: () => number;
  maxHp: number;
  getVisible: () => boolean;
  screenX: number;
  screenY: number;
  displayedHp: number;
  inspection?: { unit: Unit; centerHeight: number; radius: number };
}

function healthBarWidth(hp: number, isMainBase: boolean): string {
  return `${isMainBase ? hp / 10 : hp}px`;
}

const difficultyOptions: Record<AIDifficulty, string> = {
  easy: '简单的敌人',
  normal: '普通的敌人',
  hard: '冷酷的敌人',
};

export class HUD {
  private root: HTMLElement;
  private playerTeam: Team = 'ally';
  private events: EventBus;
  private camera: THREE.PerspectiveCamera;
  private elixirFill: HTMLElement;
  private elixirText: HTMLElement;
  private cards: CardUI[] = [];
  private selected: CardUI | null = null;
  private toastEl: HTMLElement;
  private toastTimer: number | undefined;
  private onDeploy: (card: CardDef, x: number, z: number) => boolean;
  private scoreEls: { ally: HTMLElement; enemy: HTMLElement };
  private currentElixir = ELIXIR.start;
  private baseLevel = BASE_PROGRESSION.startLevel;
  private readonly pauseBtn: HTMLButtonElement;
  private pauseOverlay: HTMLDivElement;
  private gameOverOverlay!: HTMLDivElement;
  private introEl: HTMLElement;
  private labels = new Map<string, WorldLabel>();
  private readonly labelPosition = new THREE.Vector3();
  private readonly pickRay = new THREE.Raycaster();
  private readonly pickPosition = new THREE.Vector2();
  private readonly unitName = document.createElement('span');
  private namedUnit: Unit | null = null;
  private rerollBtn!: HTMLButtonElement;
  private readonly testBtn: HTMLButtonElement;
  private readonly upgradeBtn: HTMLButtonElement;
  private readonly upgradeLevel: HTMLElement;
  private readonly upgradeCost: HTMLElement;
  private readonly minimap: Minimap;
  private readonly viewAngle: HTMLSelectElement;

  constructor(
    root: HTMLElement,
    events: EventBus,
    camera: THREE.PerspectiveCamera,
    private readonly artwork: CardArtwork,
    onDeploy: (card: CardDef, x: number, z: number) => boolean,
    audio: GameAudio,
  ) {
    this.root = root;
    this.events = events;
    this.camera = camera;
    this.onDeploy = onDeploy;
    this.root.classList.add('tactical-hud', 'choosing-team');
    this.unitName.className = 'world-unit-name';

    // 顶部栏
    const top = document.createElement('div');
    top.className = 'hud-panel';
    top.id = 'top-bar';
    top.innerHTML = `
      <div class="team-label ally">${icon('dragon')} <span>龙</span><span class="tower-score" id="score-ally" title="据点总数（主基地与城镇）"></span></div>
      <div class="score-title icon-label">${icon('flag')} <span>据点</span></div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy" title="据点总数（主基地与城镇）"></span><span>鹰</span> ${icon('eagle')}</div>
    `;
    this.root.appendChild(top);
    this.scoreEls = {
      ally: top.querySelector('#score-ally')!,
      enemy: top.querySelector('#score-enemy')!,
    };

    // 行动点条
    const elixirWrap = document.createElement('div');
    elixirWrap.id = 'elixir-wrap';
    elixirWrap.innerHTML = `
      ${icon('bolt')}
      <div class="tactical-resource-track">
        <div id="elixir-text"></div>
        <div id="elixir-bar"><div id="elixir-fill"></div></div>
      </div>
    `;
    this.elixirFill = elixirWrap.querySelector('#elixir-fill')!;
    this.elixirText = elixirWrap.querySelector('#elixir-text')!;

    // 手牌与主基地操作
    const handActions = document.createElement('div');
    handActions.id = 'hand-actions';
    this.upgradeBtn = document.createElement('button');
    this.upgradeBtn.id = 'btn-upgrade-base';
    this.upgradeBtn.type = 'button';
    this.upgradeBtn.className = 'icon-label';
    this.upgradeBtn.innerHTML = `${icon('home')} <span class="upgrade-level"></span><span class="upgrade-cost"></span>`;
    this.upgradeLevel = this.upgradeBtn.querySelector('.upgrade-level')!;
    this.upgradeCost = this.upgradeBtn.querySelector('.upgrade-cost')!;
    this.upgradeBtn.addEventListener('click', () => this.events.emit('upgrade-base', undefined));
    const rerollBtn = document.createElement('button');
    rerollBtn.id = 'btn-reroll';
    rerollBtn.type = 'button';
    rerollBtn.className = 'icon-label';
    rerollBtn.title = `刷新手牌（消耗 ${HAND_REROLL_COST} 行动点）`;
    rerollBtn.setAttribute('aria-label', rerollBtn.title);
    rerollBtn.innerHTML = `${icon('refresh')} <span>刷新${HAND_REROLL_COST}</span>`;
    this.testBtn = document.createElement('button');
    this.testBtn.id = 'btn-test-mode';
    this.testBtn.type = 'button';
    this.testBtn.className = 'icon-label hidden';
    this.testBtn.setAttribute('aria-label', '测试模式');
    this.testBtn.innerHTML = `${icon('bolt')} <span>测试</span>`;
    this.testBtn.addEventListener('click', () => this.events.emit('toggle-test-mode', undefined));
    handActions.append(this.upgradeBtn, rerollBtn, this.testBtn);
    rerollBtn.addEventListener('click', () => this.rerollCards());
    this.rerollBtn = rerollBtn;

    // 右上角控制栏
    const ctrl = document.createElement('div');
    ctrl.className = 'hud-panel';
    ctrl.id = 'ctrl-bar';
    ctrl.innerHTML = `
      <button class="icon-label" id="btn-pause" type="button"></button>
      <button class="icon-label" id="btn-fullscreen" type="button"></button>
      <button class="icon-label" id="btn-audio" type="button" aria-label="游戏音效"></button>
      <button class="icon-label hidden" id="btn-editor" type="button" title="棋子参数">${icon('settings')} <span>编辑</span></button>
      <button class="icon-label" id="btn-exit" type="button" title="退出">${icon('close')} <span>退出</span></button>
    `;
    this.pauseBtn = ctrl.querySelector<HTMLButtonElement>('#btn-pause')!;
    this.updatePauseButton(false);
    this.root.appendChild(ctrl);
    const mapPanel = document.createElement('section');
    mapPanel.className = 'tactical-map';
    mapPanel.setAttribute('aria-label', '战场地图');
    mapPanel.innerHTML = '<div class="tactical-map-heading">小地图</div>';
    this.minimap = new Minimap(mapPanel);
    const audioButton = ctrl.querySelector<HTMLButtonElement>('#btn-audio')!;
    const updateAudioButton = () => {
      audioButton.title = audio.muted ? '开启音效' : '关闭音效';
      audioButton.setAttribute('aria-pressed', String(!audio.muted));
      audioButton.innerHTML = icon(audio.muted ? 'audio-off' : 'audio-on');
    };
    audioButton.addEventListener('click', () => {
      audio.setMuted(!audio.muted);
      updateAudioButton();
      audio.play('ui', 'ui');
    });
    updateAudioButton();

    const viewControls = document.createElement('div');
    viewControls.className = 'hud-panel';
    viewControls.id = 'view-controls';
    viewControls.setAttribute('role', 'group');
    viewControls.setAttribute('aria-label', '镜头定位');
    viewControls.innerHTML = `
      <button class="icon-label" id="btn-view-center" type="button" title="回到地图中心">${icon('center')} <span>视图居中</span></button>
      <button class="icon-label" id="btn-view-main-base" type="button" title="聚焦己方主基地">${icon('flag')} <span>主基地居中</span></button>
    `;
    mapPanel.appendChild(viewControls);
    this.viewAngle = document.createElement('select');
    this.viewAngle.id = 'view-angle';
    this.viewAngle.className = 'hidden';
    this.viewAngle.setAttribute('aria-label', '俯视角度');
    for (const angle of TOUCH_VIEW_ANGLES) {
      this.viewAngle.add(new Option(`视角 ${angle}°`, String(angle)));
    }
    this.viewAngle.value = String(DEFAULT_TOUCH_VIEW_ANGLE);
    this.viewAngle.addEventListener('change', () => {
      const angle = TOUCH_VIEW_ANGLES.find((value) => String(value) === this.viewAngle.value);
      if (angle !== undefined) this.events.emit('view-angle', angle);
    });
    mapPanel.appendChild(this.viewAngle);
    this.root.appendChild(mapPanel);
    viewControls.querySelector('#btn-view-center')!.addEventListener('click', () => this.events.emit('view-center', undefined));
    viewControls.querySelector('#btn-view-main-base')!.addEventListener('click', () => this.events.emit('view-main-base', undefined));

    // 暂停遮罩
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.id = 'pause-overlay';
    this.pauseOverlay.className = 'hidden';
    this.pauseOverlay.innerHTML = `
      <div class="pause-box">
        <h2 class="icon-label">${icon('pause')} <span>已暂停</span></h2>
        <button class="icon-label" id="btn-resume" type="button">${icon('play')} <span>继续对战</span></button>
      </div>
    `;
    this.root.appendChild(this.pauseOverlay);

    // 游戏结束结算遮罩
    this.gameOverOverlay = document.createElement('div');
    this.gameOverOverlay.id = 'gameover-overlay';
    this.gameOverOverlay.className = 'hidden';
    this.root.appendChild(this.gameOverOverlay);

    // 暂停 / 恢复
    const resumeBtn = this.pauseOverlay.querySelector('#btn-resume')!;
    const togglePause = () => {
      const isPaused = !this.pauseOverlay.classList.contains('hidden');
      if (isPaused) {
        this.pauseOverlay.classList.add('hidden');
        this.updatePauseButton(false);
        this.events.emit('game-pause', false);
      } else {
        this.pauseOverlay.classList.remove('hidden');
        this.updatePauseButton(true);
        this.events.emit('game-pause', true);
      }
    };
    this.pauseBtn.addEventListener('click', togglePause);
    resumeBtn.addEventListener('click', togglePause);

    // 棋子参数编辑器
    const editor = new EditorPage(this.root, this.events);
    ctrl.querySelector('#btn-editor')!.addEventListener('click', () => {
      this.pauseOverlay.classList.add('hidden');
      this.updatePauseButton(false);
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
    hand.setAttribute('role', 'group');
    hand.setAttribute('aria-label', '手牌');
    const consoleTools = document.createElement('div');
    consoleTools.className = 'tactical-console-tools';
    consoleTools.append(elixirWrap, handActions);
    const commandConsole = document.createElement('section');
    commandConsole.className = 'tactical-console';
    commandConsole.setAttribute('aria-label', '作战控制台');
    commandConsole.append(consoleTools, hand);
    this.root.appendChild(commandConsole);

    // Toast
    this.toastEl = document.createElement('div');
    this.toastEl.id = 'toast';
    this.toastEl.setAttribute('role', 'status');
    this.root.appendChild(this.toastEl);
    mountFullscreenButton(this.root.parentElement!, ctrl.querySelector<HTMLButtonElement>('#btn-fullscreen')!,
      (message) => this.showToast(message));

    // 对战设置
    const intro = document.createElement('section');
    intro.id = 'intro-panel';
    intro.setAttribute('aria-labelledby', 'intro-title');
    this.introEl = intro;
    const maps = Object.entries(ARENA_MAPS);
    intro.innerHTML = `
      <header class="intro-brand">
        <div class="intro-insignia" aria-hidden="true">${icon('dragon')}${icon('eagle')}</div>
        <h1 id="intro-title">龙与鹰</h1>
        <button class="guide-trigger icon-label" type="button" aria-haspopup="dialog">${icon('book')} <span>玩法字典</span></button>
      </header>
      <div class="intro-config">
        <fieldset class="map-options">
          <legend>地图大小</legend>
          ${maps.map(([id, map]) => `
            <label class="map-option">
              <input type="radio" name="arena-size" value="${id}" ${id === 'small' ? 'checked' : ''}>
              <span class="map-option-name">${map.name}</span>
            </label>
          `).join('')}
        </fieldset>
        <fieldset class="map-options difficulty-options">
          <legend>对手难度</legend>
          ${Object.entries(difficultyOptions).map(([id, name]) => `
            <label class="map-option">
              <input type="radio" name="opponent-difficulty" value="${id}" ${id === DEFAULT_AI_DIFFICULTY ? 'checked' : ''}>
              <span>${name}</span>
            </label>
          `).join('')}
        </fieldset>
        <fieldset class="map-options start-level-options">
          <legend>起步星级</legend>
          ${Array.from({ length: BASE_PROGRESSION.maxLevel }, (_, index) => {
            const level = index + 1;
            return `
              <label class="map-option">
                <input type="radio" name="start-level" value="${level}" ${level === BASE_PROGRESSION.startLevel ? 'checked' : ''}>
                <span>${level}星</span>
              </label>`;
          }).join('')}
        </fieldset>
        <fieldset class="intro-factions">
          <legend>选择阵营开战</legend>
          <div class="team-options">
            <button class="icon-label" type="button" data-team="ally">${icon('dragon')} <span>龙</span></button>
            <button class="icon-label" type="button" data-team="enemy">${icon('eagle')} <span>鹰</span></button>
          </div>
        </fieldset>
      </div>
    `;
    this.root.appendChild(intro);
    for (const [id, map] of maps) {
      intro.querySelector(`input[name="arena-size"][value="${id}"]`)!.addEventListener('change', () => {
        this.events.emit<ArenaMap>('map-selected', map);
      });
    }
    for (const id of Object.keys(difficultyOptions) as AIDifficulty[]) {
      intro.querySelector(`input[name="opponent-difficulty"][value="${id}"]`)!.addEventListener('change', () => {
        this.events.emit<AIDifficulty>('difficulty-selected', id);
      });
    }
    for (const option of intro.querySelectorAll<HTMLInputElement>('input[name="start-level"]')) {
      option.addEventListener('change', () => this.events.emit('start-level-selected', Number(option.value)));
    }
    intro.querySelector('[data-team="ally"]')!.addEventListener('click', () => this.events.emit<Team>('game-start', 'ally'));
    intro.querySelector('[data-team="enemy"]')!.addEventListener('click', () => this.events.emit<Team>('game-start', 'enemy'));
    mountGameGuide(this.root, intro.querySelector<HTMLButtonElement>('.guide-trigger')!, this.artwork);

    // 事件订阅
    this.updateElixir({
      points: ELIXIR.start, cap: ARENA_MAPS.small.elixirCap, baseLevel: BASE_PROGRESSION.startLevel, unlimited: false,
    });
    this.events.on('elixir-changed', (state: ElixirState) => this.updateElixir(state));
    this.events.on('tower-destroyed', (t: Tower) => {
      const label = this.labels.get(t.id);
      if (label) {
        label.el.remove();
        this.labels.delete(t.id);
      }
      const side = t.team === null ? '中立' : t.team === this.playerTeam ? '我方' : '敌方';
      this.showToast(`${side}${t.isMainBase ? '主基地' : '城镇'}被摧毁`);
    });
    this.events.on('town-neutralized', () => {
      this.showToast('一座城镇已转为中立');
    });
    this.events.on('town-captured', (t: Tower) => {
      const side = t.team === this.playerTeam ? '我方' : '敌方';
      this.showToast(`${side}占领了一座城镇`);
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
  reloadCards(): void {
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.selected = null;
    for (const card of drawHand(getCardDefs(this.playerTeam), this.baseLevel)) this.drawCard(card);
    this.refreshCardStates();
  }

  private drawCard(def: CardDef): void {
    const card = document.createElement('button');
    const effect = isEffectCard(def);
    const family = effect ? 'effect' : pieceFamily(def.model);
    const type = getCardType(def);
    const infantry = family === 'infantry';
    const count = effect ? 1 : unitDeploymentCount(def.model);
    card.type = 'button';
    card.className = `card card-${family}`;
    card.dataset.cardType = type;
    const detail = effect ? ` · 速度 ${def.speed}/s · 圆锥精度 ${def.maxDeviation} · 爆炸直径 ${MISSILE_BLAST_DIAMETER} · 地面友伤`
      : family === 'fighter' ? ` · 盘旋半径 ${FIGHTER_PATROL_RADIUS} · 仅对空`
      : def.deploymentTime > 0 ? ` · 部署 ${def.deploymentTime} 秒` : '';
    const quantity = infantry ? ` · 部署 ${count} 名步兵` : '';
    const [designation, weaponType] = getCardIdentity(def);
    card.title = `${designation} · ${weaponType} · ${CARD_TYPE_LABELS[type]} · ${def.stars} 星 · ${def.cost} 行动点${quantity}${detail}`;
    card.setAttribute('aria-label', card.title);
    const cost = document.createElement('span');
    cost.className = 'card-cost';
    cost.setAttribute('aria-hidden', 'true');
    cost.textContent = String(def.cost);
    const stars = document.createElement('span');
    stars.className = 'card-stars icon-label';
    stars.setAttribute('aria-hidden', 'true');
    stars.innerHTML = `${icon('star')}${def.stars}`;
    const name = document.createElement('span');
    name.className = 'card-name';
    name.setAttribute('aria-hidden', 'true');
    const model = document.createElement('span');
    model.className = 'card-designation';
    model.textContent = count > 1 ? `${designation} ×${count}` : designation;
    const role = document.createElement('span');
    role.className = 'card-weapon-type';
    role.textContent = weaponType;
    name.append(model, role);
    card.append(this.artwork.create(effect ? def.id : def.model, this.playerTeam), stars, cost, name);
    const entry = { def, el: card };
    card.addEventListener('click', () => this.selectCard(entry));
    document.getElementById('card-hand')!.appendChild(card);
    this.cards.push(entry);
  }

  private selectCard(card: CardUI): void {
    if (this.currentElixir < card.def.cost) {
      this.showToast('行动点不足');
      return;
    }
    this.selected = this.selected === card ? null : card;
    this.refreshCardStates();
    if (this.selected && isEffectCard(card.def)) this.showToast('请选择导弹落点，爆炸会伤及地面友军和己方主基地');
  }

  private refreshCardStates(): void {
    for (const c of this.cards) {
      const selected = this.selected === c;
      const unavailable = this.currentElixir < c.def.cost;
      c.el.classList.toggle('selected', selected);
      c.el.classList.toggle('disabled', unavailable);
      c.el.setAttribute('aria-pressed', String(selected));
      c.el.setAttribute('aria-disabled', String(unavailable));
    }
    document.getElementById('game-canvas')!.classList.toggle('deploying', this.selected !== null);
  }

  private updateElixir({ points, cap, baseLevel, unlimited }: ElixirState): void {
    const upgraded = baseLevel > this.baseLevel && !this.root.classList.contains('choosing-team');
    this.baseLevel = baseLevel;
    this.currentElixir = unlimited ? Infinity : points;
    if (this.selected && this.selected.def.cost > this.currentElixir) this.selected = null;
    this.elixirFill.style.width = unlimited ? '100%' : `${points / cap * 100}%`;
    this.elixirText.textContent = unlimited ? '行动点 ∞' : `行动点 ${Math.floor(points)} / ${cap}`;
    this.testBtn.setAttribute('aria-pressed', String(unlimited));
    this.testBtn.title = unlimited ? '关闭测试模式' : '开启测试模式（无限行动点）';
    this.rerollBtn.classList.toggle('disabled', this.currentElixir < HAND_REROLL_COST);
    const { maxLevel, upgradeCost } = BASE_PROGRESSION;
    this.upgradeBtn.disabled = baseLevel >= maxLevel || this.currentElixir < upgradeCost;
    this.upgradeLevel.textContent = `${baseLevel}级`;
    this.upgradeCost.textContent = baseLevel >= maxLevel ? '满级' : `升本${upgradeCost}`;
    this.upgradeBtn.title = baseLevel >= maxLevel
      ? `主基地 ${baseLevel} 级，已满级`
      : `主基地 ${baseLevel} 级，花费 ${upgradeCost} 行动点升至 ${baseLevel + 1} 级`;
    this.upgradeBtn.setAttribute('aria-label', this.upgradeBtn.title);
    if (upgraded) {
      this.reloadCards();
      this.showToast(`升至${baseLevel}级，已换牌`);
    } else {
      this.refreshCardStates();
    }
  }

  // ---------- 血条系统 ----------
  /** 注册单位血条 */
  registerUnitLabel(unit: Unit): void {
    const bounds = new THREE.Box3().setFromObject(unit.mesh);
    const y = bounds.max.y - unit.mesh.position.y + 0.20;
    const inspection = {
      unit,
      centerHeight: (bounds.min.y + bounds.max.y) / 2 - unit.mesh.position.y,
      radius: Math.max(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y, bounds.max.z - bounds.min.z) / 2,
    };
    this.addLabel(
      unit.id,
      (out) => out.set(unit.mesh.position.x, unit.mesh.position.y + y, unit.mesh.position.z),
      () => unit.hp,
      unit.stats.hp,
      unit.team,
      () => unit.mesh.visible,
      false,
      inspection,
    );
  }

  pickUnitAt(clientX: number, clientY: number, touch = false): Unit | null {
    const rect = this.root.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    if (!rect.width || !rect.height || x < 0 || x > 1 || y < 0 || y > 1) return null;
    this.camera.updateMatrixWorld();
    this.pickRay.setFromCamera(this.pickPosition.set(x * 2 - 1, 1 - y * 2), this.camera);
    const { ray } = this.pickRay;
    const pixelRadius = (touch ? 15 : 5) * 2 / (rect.height * this.camera.projectionMatrix.elements[5]);
    const center = this.labelPosition;
    let best: Unit | null = null;
    let bestAngle = Infinity;
    for (const { inspection } of this.labels.values()) {
      if (!inspection) continue;
      const { unit, centerHeight, radius } = inspection;
      if (!unit.mesh.visible || !unit.alive()) continue;
      center.copy(unit.mesh.position).y += centerHeight;
      const distanceSquared = ray.distanceSqToPoint(center);
      center.sub(ray.origin);
      const depth = center.dot(ray.direction);
      if (depth < this.camera.near || depth > this.camera.far) continue;
      const angle = distanceSquared / depth ** 2;
      if (angle <= Math.max(pixelRadius, radius / depth) ** 2 && angle < bestAngle) {
        best = unit;
        bestAngle = angle;
      }
    }
    return best;
  }

  showUnitName(unit: Unit | null): void {
    if (unit === this.namedUnit) return;
    this.namedUnit = unit;
    const label = unit && this.labels.get(unit.id);
    if (!label) {
      this.unitName.remove();
      return;
    }
    this.unitName.textContent = getCardDisplayName(unit.stats);
    label.el.appendChild(this.unitName);
  }

  registerMainBaseLabel(base: Tower): void {
    if (!base.isMainBase || !base.team) return;
    this.addLabel(
      base.id,
      (out) => out.set(base.pos.x, base.pos.y + 2.1, base.pos.z),
      () => base.hp,
      base.maxHp,
      base.team,
      () => base.alive(),
      true,
    );
  }

  private addLabel(
    id: string,
    getPos: (out: THREE.Vector3) => THREE.Vector3,
    getHp: () => number,
    maxHp: number,
    team: Team,
    getVisible: () => boolean,
    isMainBase = false,
    inspection?: WorldLabel['inspection'],
  ): void {
    if (this.labels.has(id)) return;
    const hp = THREE.MathUtils.clamp(getHp(), 0, maxHp);
    const el = document.createElement('div');
    el.className = `world-label ${team}`;
    el.innerHTML = `<div class="hp-bar" style="width:${healthBarWidth(maxHp, isMainBase)}"><div class="hp-fill" style="width:${healthBarWidth(hp, isMainBase)}"></div></div>`;
    if (isMainBase) {
      el.classList.add('world-label--base');
      el.setAttribute('role', 'meter');
      el.setAttribute('aria-label', `${team === 'ally' ? '龙' : '鹰'}主基地生命`);
      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', String(maxHp));
      el.setAttribute('aria-valuenow', String(hp));
    }
    this.root.appendChild(el);
    this.labels.set(id, {
      el, fill: el.querySelector('.hp-fill')!, isMainBase, getPos, getHp, maxHp, getVisible,
      screenX: NaN, screenY: NaN, displayedHp: hp, inspection,
    });
  }

  /** 每帧更新：血条投影到屏幕 */
  updateProjected(): void {
    const width = this.root.clientWidth;
    const height = this.root.clientHeight;
    const v = this.labelPosition;
    for (const label of this.labels.values()) {
      if (!label.getVisible()) {
        label.el.classList.add('hidden');
        continue;
      }
      label.getPos(v).project(this.camera);
      if (v.z > 1) {
        label.el.classList.add('hidden');
        continue;
      }
      label.el.classList.remove('hidden');
      const sx = Math.round((v.x + 1) * width) / 2;
      const sy = Math.round((1 - v.y) * height) / 2;
      if (label.screenX !== sx || label.screenY !== sy) {
        label.screenX = sx;
        label.screenY = sy;
        label.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`;
      }
      const hp = THREE.MathUtils.clamp(label.getHp(), 0, label.maxHp);
      if (label.displayedHp === hp) continue;
      label.displayedHp = hp;
      label.fill.style.width = healthBarWidth(hp, label.isMainBase);
      if (label.isMainBase) label.el.setAttribute('aria-valuenow', String(hp));
    }
  }

  // ---------- 部署 / 其他 ----------
  private onSpent(card: CardUI): void {
    card.el.remove();
    this.cards.splice(this.cards.indexOf(card), 1);
    this.selected = null;
    // 手牌用完 → 自动重新更新
    if (this.cards.length === 0) this.reloadCards();
    else this.refreshCardStates();
  }

  /** 消耗行动点刷新手牌 */
  private rerollCards(): void {
    if (this.currentElixir < HAND_REROLL_COST) {
      this.showToast('行动点不足，无法刷新手牌');
      return;
    }
    this.events.emit('spend-elixir', HAND_REROLL_COST);
    this.reloadCards();
  }

  tryDeploy(x: number, z: number): boolean {
    const card = this.selected;
    if (!card) return false;
    const { def } = card;
    const effect = isEffectCard(def);
    const ok = this.onDeploy(def, x, z);
    if (ok) {
      this.events.emit('spend-elixir', def.cost);
      this.onSpent(card);
      this.showToast(effect ? '导弹已发射' : '已下达部署指令');
    } else {
      this.showToast(effect ? '请选择战场内的导弹落点' : isFighterDesign(def.model) ? '请选择离边缘更远的盘旋点'
        : def.flightAltitude > 0 ? '请选择战场内的飞行落点'
        : getCardType(def) === 'stationary' || def.airDefense ? '请选择战场内、避开主基地的落点' : '请选择战场范围内、避开主基地和城镇的落点');
    }
    return ok;
  }

  getSelectedCard(): CardDef | null {
    return this.selected?.def ?? null;
  }

  updateScore(ally: number, enemy: number): void {
    this.scoreEls.ally.textContent = String(ally);
    this.scoreEls.enemy.textContent = String(enemy);
  }

  updateMinimap(arena: ArenaMap, state: MinimapState): void {
    if (!this.root.classList.contains('choosing-team')) this.minimap.update(arena, state, this.playerTeam);
  }

  showTouchView(touch: boolean): void {
    this.viewAngle.classList.toggle('hidden', !touch);
  }

  private updatePauseButton(paused: boolean): void {
    const label = paused ? '继续' : '暂停';
    this.pauseBtn.title = label;
    this.pauseBtn.innerHTML = `${icon(paused ? 'play' : 'pause')} <span>${label}</span>`;
  }

  /** 显示游戏结束结算界面 */
  private showGameOver({ winner }: MatchResult): void {
    const win = winner === this.playerTeam;
    const draw = winner === null;
    const title = draw ? '平局' : win ? '胜利！' : '失败…';
    const summary = draw ? '双方主基地同时被摧毁。' : win ? '对方主基地已被摧毁。' : '己方主基地已被摧毁。';
    this.gameOverOverlay.innerHTML = `
      <div class="gameover-box">
        <h2 class="icon-label">${icon(draw ? 'battle' : win ? 'trophy' : 'defeat')} <span>${title}</span></h2>
        <p>${summary}</p>
        <div class="gameover-actions">
          <button class="icon-label" id="btn-restart" type="button">${icon('refresh')} <span>再来一局</span></button>
          <button class="icon-label" id="btn-home" type="button">${icon('home')} <span>返回主界面</span></button>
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
    this.updatePauseButton(false);
    this.showUnitName(null);
    // 清理全部血条标签
    for (const label of this.labels.values()) label.el.remove();
    this.labels.clear();
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
    this.selected = null;
    this.introEl.classList.remove('hidden');
    this.root.classList.add('choosing-team');
    delete this.root.dataset.playerTeam;
    this.refreshCardStates();
  }

  private showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 2200);
  }
}
