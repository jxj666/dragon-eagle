// ============ HUD 界面（DOM 覆盖层） ============
// 手牌、点数、血条、阵营选择、暂停和编辑器入口。

import * as THREE from 'three';
import { version as appVersion } from '../../package.json';
import { ARENA_MAPS, ArenaMap, BASE_PROGRESSION, DEFAULT_AI_DIFFICULTY, ELIXIR, getBaseUpgradeCost, getCardDefs, MatchResult, Team } from '../config';
import type { AIDifficulty, ArenaSize } from '../config';
import { EventBus } from '../core/EventBus';
import { DEFAULT_VIEW_ANGLE, VIEW_ANGLES, type PointerPosition } from '../core/OrbitCamera';
import { getCardType, isEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import type { CardDef } from '../data/EffectCards';
import { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { EditorPage } from './EditorPage';
import { CardArtwork } from './CardArtwork';
import { getCardDisplayName, getCardIdentity, getCardVariantSuffix } from './CardIdentity';
import { mountFullscreenButton } from './Fullscreen';
import { mountGameGuide } from './GameGuide';
import { icon } from './Icons';
import {
  bindTranslation, cardTypeName, getLanguage, localized, mapNames, setLanguage, teamNames,
  translationAttrs, updateDocumentLanguage, type Translation,
} from './Language';
import { Minimap } from './Minimap';
import type { MinimapState } from './Minimap';
import { aircraftPatrolRadius, detectionMultiplier, isGroundAttackFighter, pieceFamily, targetsOnlyVehicles, targetsVehiclesAndHelicopters } from '../models/PieceDesign';
import { TownModel } from '../models/TownModel';
import type { ElixirState } from '../systems/EconomySystem';
import type { GameAudio } from '../audio/GameAudio';
import './TacticalHUD.css';

interface CardUI {
  def: CardDef;
  el: HTMLButtonElement;
}

interface WorldLabel {
  el: HTMLElement;
  fill: HTMLElement | null;
  supplyFill: HTMLElement | null;
  displayedSupply: number;
  isMainBase: boolean;
  getPos: (out: THREE.Vector3) => THREE.Vector3;
  getHp: () => number;
  maxHp: number;
  getVisible: () => boolean;
  screenX: number;
  screenY: number;
  displayedHp: number;
  inspection?: { unit: Unit; centerHeight: number; radius: number; selected: boolean; name?: HTMLSpanElement };
}

const difficultyOptions: Record<AIDifficulty, Translation> = {
  easy: ['简单的敌人', 'Easy'],
  normal: ['中等的敌人', 'Normal'],
  hard: ['冷酷的敌人', 'Hard'],
};

export class HUD {
  private root: HTMLElement;
  private playerTeam: Team = 'ally';
  private events: EventBus;
  private camera: THREE.PerspectiveCamera;
  private elixirText: HTMLElement;
  private readonly cardList: HTMLElement;
  private readonly starButtons: HTMLButtonElement[] = [];
  private cardTier = BASE_PROGRESSION.startLevel;
  private cards: CardUI[] = [];
  private selected: CardUI | null = null;
  private readonly battlefieldOverlay = document.createElement('div');
  private readonly selectionBox = document.createElement('div');
  private readonly boxSelectButton: HTMLButtonElement;
  private toastEl: HTMLElement;
  private toastTimer: number | undefined;
  private onDeploy: (card: CardDef, x: number, z: number) => boolean;
  private scoreEls: { ally: HTMLElement; enemy: HTMLElement };
  private currentElixir = ELIXIR.start;
  private baseLevel = BASE_PROGRESSION.startLevel;
  private readonly pauseBtn: HTMLButtonElement;
  private pauseOverlay: HTMLDivElement;
  private readonly exitDialog: HTMLDialogElement;
  private resumeAfterExitDialog = false;
  private gameOverOverlay!: HTMLDivElement;
  private introEl: HTMLElement;
  private labels = new Map<string, WorldLabel>();
  private readonly labelPosition = new THREE.Vector3();
  private readonly pickRay = new THREE.Raycaster();
  private readonly pickPosition = new THREE.Vector2();
  private readonly landmarkHits: THREE.Intersection[] = [];
  private readonly landmarkName = document.createElement('span');
  private namedUnit: Unit | null = null;
  private namedLandmark: TownModel['landmark'];
  private readonly testBtn: HTMLButtonElement;
  private readonly upgradeBtn: HTMLButtonElement;
  private readonly upgradeLabel: HTMLElement;
  private readonly minimap: Minimap;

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
    updateDocumentLanguage();
    this.root.classList.add('tactical-hud', 'choosing-team');
    this.landmarkName.className = 'world-landmark-name';
    this.battlefieldOverlay.className = 'battlefield-overlay';
    const controls = document.createElement('div');
    controls.className = 'battle-controls';
    this.root.append(this.battlefieldOverlay, controls);

    // 据点比分
    const top = document.createElement('div');
    top.className = 'hud-panel';
    top.id = 'top-bar';
    top.innerHTML = `
      <div class="team-label ally">${icon('dragon')} <span>${localized("龙", "Dragon")}</span><span class="tower-score" id="score-ally" ${translationAttrs("title", "据点总数（主基地与城镇）", "Total sites (HQ and towns)")}></span></div>
      <div class="score-title icon-label">${icon('flag')} <span>${localized("据点", "Sites")}</span></div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy" ${translationAttrs("title", "据点总数（主基地与城镇）", "Total sites (HQ and towns)")}></span><span>${localized("鹰", "Eagle")}</span> ${icon('eagle')}</div>
    `;
    controls.appendChild(top);
    this.scoreEls = {
      ally: top.querySelector('#score-ally')!,
      enemy: top.querySelector('#score-enemy')!,
    };

    // 行动点余额
    const elixirWrap = document.createElement('div');
    elixirWrap.id = 'elixir-wrap';
    elixirWrap.innerHTML = `${icon('bolt')} <div id="elixir-text"></div>`;
    this.elixirText = elixirWrap.querySelector('#elixir-text')!;

    // 手牌与主基地操作
    const handActions = document.createElement('div');
    handActions.id = 'hand-actions';
    this.upgradeBtn = document.createElement('button');
    this.upgradeBtn.id = 'btn-upgrade-base';
    this.upgradeBtn.type = 'button';
    this.upgradeBtn.className = 'icon-label';
    this.upgradeBtn.innerHTML = `${icon('home')} <span></span>`;
    this.upgradeLabel = this.upgradeBtn.querySelector('span')!;
    this.upgradeBtn.addEventListener('click', () => this.events.emit('upgrade-base', undefined));
    this.testBtn = document.createElement('button');
    this.testBtn.id = 'btn-test-mode';
    this.testBtn.type = 'button';
    this.testBtn.className = 'icon-label hidden';
    bindTranslation(this.testBtn, 'aria-label', '测试模式', 'Test mode');
    this.testBtn.innerHTML = `${icon('bolt')} <span>${localized("测试", "Test")}</span>`;
    this.testBtn.addEventListener('click', () => this.events.emit('toggle-test-mode', undefined));
    this.boxSelectButton = document.createElement('button');
    this.boxSelectButton.id = 'btn-touch-box-select';
    this.boxSelectButton.type = 'button';
    this.boxSelectButton.className = 'icon-label';
    this.boxSelectButton.innerHTML = `${icon('box-select')} <span>${localized('框选', 'Box select')}</span>`;
    this.setTouchBoxSelection(false);
    this.boxSelectButton.addEventListener('click', () => this.events.emit('toggle-touch-box-selection', undefined));
    handActions.append(this.upgradeBtn, this.boxSelectButton, this.testBtn);

    // 对局和显示控制
    const ctrl = document.createElement('div');
    ctrl.className = 'hud-panel';
    ctrl.id = 'ctrl-bar';
    ctrl.innerHTML = `
      <button class="icon-label" id="btn-pause" type="button"></button>
      <button class="icon-label" id="btn-fullscreen" type="button"></button>
      <button class="icon-label" id="btn-audio" type="button" ${translationAttrs("aria-label", "游戏音效", "Game audio")}></button>
      <button id="btn-language" type="button"></button>
      <button class="icon-label hidden" id="btn-editor" type="button" ${translationAttrs("title", "棋子参数", "Unit stats")}>${icon('settings')} <span>${localized("编辑", "Edit")}</span></button>
      <button class="icon-label" id="btn-exit" type="button" ${translationAttrs("title", "退出", "Exit")} aria-haspopup="dialog">${icon('close')} <span>${localized("退出", "Exit")}</span></button>
    `;
    this.pauseBtn = ctrl.querySelector<HTMLButtonElement>('#btn-pause')!;
    this.updatePauseButton(false);
    controls.appendChild(ctrl);
    const mapPanel = document.createElement('section');
    mapPanel.className = 'tactical-map';
    bindTranslation(mapPanel, 'aria-label', '战场地图', 'Battlefield map');
    this.minimap = new Minimap(mapPanel, this.camera, (point) => this.events.emit('minimap-activate', point));
    const audioButton = ctrl.querySelector<HTMLButtonElement>('#btn-audio')!;
    const updateAudioButton = () => {
      if (audio.muted) bindTranslation(audioButton, 'title', '开启音效', 'Unmute audio');
      else bindTranslation(audioButton, 'title', '关闭音效', 'Mute audio');
      audioButton.setAttribute('aria-pressed', String(!audio.muted));
      audioButton.innerHTML = icon(audio.muted ? 'audio-off' : 'audio-on');
    };
    audioButton.addEventListener('click', () => {
      audio.setMuted(!audio.muted);
      updateAudioButton();
      audio.play('ui', 'ui');
    });
    updateAudioButton();
    const languageButton = ctrl.querySelector<HTMLButtonElement>('#btn-language')!;
    bindTranslation(languageButton, 'text', 'EN', '中');
    bindTranslation(languageButton, 'title', '切换至英文', 'Switch to Chinese');
    bindTranslation(languageButton, 'aria-label', '切换至英文', 'Switch to Chinese');
    languageButton.addEventListener('click', () => {
      setLanguage(getLanguage() === 'zh' ? 'en' : 'zh', this.root);
    });

    const viewControls = document.createElement('div');
    viewControls.className = 'hud-panel';
    viewControls.id = 'view-controls';
    viewControls.setAttribute('role', 'group');
    bindTranslation(viewControls, 'aria-label', '镜头定位', 'Camera controls');
    viewControls.innerHTML = `
      <label class="view-angle-control" ${translationAttrs("title", "切换视角", "Change view angle")}>
        ${icon('eye')}
        <select id="view-angle" ${translationAttrs("aria-label", "俯视角度", "View angle")}></select>
      </label>
      <button class="icon-label" id="btn-view-main-base" type="button" ${translationAttrs("title", "聚焦己方主基地", "Center on your HQ")}>${icon('flag')} <span>${localized("主基地居中", "Center HQ")}</span></button>
    `;
    this.selectionBox.className = 'unit-selection-box hidden';
    this.selectionBox.setAttribute('aria-hidden', 'true');
    this.battlefieldOverlay.appendChild(this.selectionBox);
    const viewAngle = viewControls.querySelector<HTMLSelectElement>('#view-angle')!;
    const customAngle = new Option('', '');
    customAngle.hidden = true;
    customAngle.disabled = true;
    viewAngle.add(customAngle);
    for (const angle of VIEW_ANGLES) {
      viewAngle.add(new Option(`${angle}°`, String(angle)));
    }
    viewAngle.value = String(DEFAULT_VIEW_ANGLE);
    viewAngle.addEventListener('change', () => {
      const angle = VIEW_ANGLES.find((value) => String(value) === viewAngle.value);
      if (angle !== undefined) this.events.emit('view-angle', angle);
    });
    this.events.on<number>('view-angle-changed', (angle) => {
      const preset = VIEW_ANGLES.find((value) => Math.abs(value - angle) < 1e-6);
      const value = preset === undefined ? '' : String(preset);
      if (preset === undefined) customAngle.text = `${Math.round(angle)}°`;
      if (viewAngle.value !== value) viewAngle.value = value;
    });
    controls.append(mapPanel, viewControls);
    viewControls.querySelector('#btn-view-main-base')!.addEventListener('click', () => this.events.emit('view-main-base', undefined));

    // 暂停遮罩
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.id = 'pause-overlay';
    this.pauseOverlay.className = 'hidden';
    this.pauseOverlay.innerHTML = `
      <div class="pause-box">
        <h2 class="icon-label">${icon('pause')} <span>${localized("已暂停", "Paused")}</span></h2>
        <button class="icon-label" id="btn-resume" type="button">${icon('play')} <span>${localized("继续对战", "Resume")}</span></button>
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

    this.exitDialog = document.createElement('dialog');
    this.exitDialog.id = 'exit-confirm';
    this.exitDialog.className = 'gameover-box';
    this.exitDialog.setAttribute('aria-labelledby', 'exit-title');
    this.exitDialog.setAttribute('aria-describedby', 'exit-description');
    this.exitDialog.innerHTML = `
      <h2 class="icon-label" id="exit-title">${localized("退出对局？", "Exit the match?")}</h2>
      <p id="exit-description">${localized("确认后将结束本局，返回主界面。", "This ends the current match and returns you to the main menu.")}</p>
      <form class="gameover-actions" method="dialog">
        <button id="exit-cancel" type="submit" value="cancel" autofocus>${localized("取消", "Cancel")}</button>
        <button id="exit-submit" type="submit" value="exit">${localized("确认退出", "Exit match")}</button>
      </form>
    `;
    this.root.appendChild(this.exitDialog);
    ctrl.querySelector('#btn-exit')!.addEventListener('click', () => {
      if (this.exitDialog.open) return;
      this.resumeAfterExitDialog = this.pauseOverlay.classList.contains('hidden');
      this.exitDialog.returnValue = 'cancel';
      this.exitDialog.showModal();
      if (this.resumeAfterExitDialog) this.events.emit('game-pause', true);
    });
    const dismissExit = (exit: boolean) => {
      const resume = this.resumeAfterExitDialog;
      this.resumeAfterExitDialog = false;
      this.exitDialog.close(exit ? 'exit' : 'cancel');
      if (exit) this.events.emit('game-exit', undefined);
      else if (resume) this.events.emit('game-pause', false);
    };
    this.exitDialog.querySelector('form')!.addEventListener('submit', (event) => {
      event.preventDefault();
      dismissExit(event.submitter?.getAttribute('value') === 'exit');
    });
    this.exitDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      dismissExit(false);
    });

    const stars = document.createElement('div');
    stars.className = 'card-tiers';
    stars.setAttribute('role', 'group');
    bindTranslation(stars, 'aria-label', '卡牌星级', 'Card tiers');
    for (let tier = 1; tier <= BASE_PROGRESSION.maxLevel; tier++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'icon-label';
      button.innerHTML = `${icon('star')} <span>${tier}</span>`;
      button.setAttribute('aria-controls', 'card-hand');
      bindTranslation(button, 'aria-label', `${tier} 星卡牌`, `${tier}-star cards`);
      button.addEventListener('click', () => {
        if (tier > this.baseLevel || tier === this.cardTier) return;
        this.cardTier = tier;
        this.reloadCards();
      });
      this.starButtons.push(button);
      stars.appendChild(button);
    }
    this.cardList = document.createElement('div');
    this.cardList.id = 'card-hand';
    this.cardList.setAttribute('role', 'group');
    bindTranslation(this.cardList, 'aria-label', '可部署卡牌', 'Available cards');
    const economyBar = document.createElement('div');
    economyBar.className = 'tactical-economy';
    economyBar.append(elixirWrap, handActions);
    const commandConsole = document.createElement('section');
    commandConsole.className = 'tactical-console';
    bindTranslation(commandConsole, 'aria-label', '作战控制台', 'Battle controls');
    commandConsole.append(stars, this.cardList);
    controls.append(economyBar, commandConsole);

    // Toast
    this.toastEl = document.createElement('div');
    this.toastEl.id = 'toast';
    this.toastEl.setAttribute('role', 'status');
    this.root.appendChild(this.toastEl);
    mountFullscreenButton(this.root.parentElement!, ctrl.querySelector<HTMLButtonElement>('#btn-fullscreen')!,
      (chinese, english) => this.showToast(chinese, english));

    // 对战设置
    const intro = document.createElement('section');
    intro.id = 'intro-panel';
    intro.setAttribute('aria-labelledby', 'intro-title');
    this.introEl = intro;
    const maps = Object.entries(ARENA_MAPS) as [ArenaSize, ArenaMap][];
    intro.innerHTML = `
      <header class="intro-brand">
        <div class="intro-insignia" aria-hidden="true">${icon('dragon')}${icon('eagle')}</div>
        <h1 id="intro-title">${localized("龙与鹰", "Long & Eagle")}</h1>
        <button class="guide-trigger icon-label" type="button" aria-haspopup="dialog">${icon('book')} <span>${localized("玩法字典", "Game Guide")}</span></button>
      </header>
      <div class="intro-config">
        <fieldset class="map-options">
          <legend>${localized("地图大小", "Map Size")}</legend>
          ${maps.map(([id]) => `
            <label class="map-option">
              <input type="radio" name="arena-size" value="${id}" ${id === 'small' ? 'checked' : ''}>
              <span class="map-option-name">${localized(...mapNames[id])}</span>
            </label>
          `).join('')}
        </fieldset>
        <fieldset class="map-options difficulty-options">
          <legend>${localized("对手难度", "AI Difficulty")}</legend>
          ${Object.entries(difficultyOptions).map(([id, name]) => `
            <label class="map-option">
              <input type="radio" name="opponent-difficulty" value="${id}" ${id === DEFAULT_AI_DIFFICULTY ? 'checked' : ''}>
              ${localized(...name)}
            </label>
          `).join('')}
        </fieldset>
        <fieldset class="map-options start-level-options">
          <legend>${localized("起步星级", "Starting Stars")}</legend>
          ${Array.from({ length: BASE_PROGRESSION.maxLevel }, (_, index) => {
            const level = index + 1;
            return `
              <label class="map-option">
                <input type="radio" name="start-level" value="${level}" ${level === BASE_PROGRESSION.startLevel ? 'checked' : ''}>
                <span>${localized(`${level}星`, `${level}★`)}</span>
              </label>`;
          }).join('')}
        </fieldset>
        <fieldset class="intro-factions">
          <legend>${localized("选择阵营开战", "Choose a Faction")}</legend>
          <div class="team-options">
            <button class="icon-label" type="button" data-team="ally">${icon('dragon')} <span>${localized("龙", "Dragon")}</span></button>
            <button class="icon-label" type="button" data-team="enemy">${icon('eagle')} <span>${localized("鹰", "Eagle")}</span></button>
          </div>
        </fieldset>
      </div>
    `;
    const footer = document.createElement('footer');
    footer.className = 'intro-footer';
    footer.innerHTML = `
      <ul class="intro-disclaimers" role="list">
        <li>${localized('对局情境均为虚构', 'Fictional battle scenarios')}</li>
        <li>${localized('数值按游戏机制设定', 'Stats tuned for gameplay')}</li>
        <li>${localized('本游戏仅供娱乐', 'For entertainment only')}</li>
      </ul>
      <span class="intro-version">v${appVersion}</span>
    `;
    this.root.append(intro, footer);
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
    mountGameGuide(this.root, intro.querySelector<HTMLButtonElement>('.guide-trigger')!);

    // 事件订阅
    this.updateElixir({
      points: ELIXIR.start, baseLevel: BASE_PROGRESSION.startLevel, unlimited: false,
      upgradeCost: getBaseUpgradeCost(ARENA_MAPS.small, BASE_PROGRESSION.startLevel),
    });
    this.events.on('elixir-changed', (state: ElixirState) => this.updateElixir(state));
    this.events.on('tower-destroyed', (t: Tower) => {
      const label = this.labels.get(t.id);
      if (label) {
        label.el.remove();
        this.labels.delete(t.id);
      }
      const side = t.team === null ? '中立' : t.team === this.playerTeam ? '我方' : '敌方';
      const team = t.team === null ? 'A neutral' : t.team === this.playerTeam ? 'Your' : 'An enemy';
      this.showToast(`${side}${t.isMainBase ? '主基地' : '城镇'}被摧毁`, `${team} ${t.isMainBase ? 'HQ' : 'town'} was destroyed`);
    });
    this.events.on('town-neutralized', () => {
      this.showToast('一座城镇已转为中立', 'A town became neutral');
    });
    this.events.on('town-captured', (t: Tower) => {
      const side = t.team === this.playerTeam ? '我方' : '敌方';
      this.showToast(`${side}占领了一座城镇`, t.team === this.playerTeam ? 'You captured a town' : 'The enemy captured a town');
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

  // ---------- 选牌 ----------
  reloadCards(): void {
    this.cardList.replaceChildren();
    this.cards = [];
    this.selected = null;
    for (const card of getCardDefs(this.playerTeam)) {
      if (card.stars === this.cardTier) this.drawCard(card);
    }
    if (!this.cards.length) {
      const message = document.createElement('p');
      message.className = 'card-tier-empty';
      bindTranslation(message, 'text', '该星级暂无卡牌', 'No cards in this tier');
      this.cardList.appendChild(message);
    }
    this.cardList.scrollLeft = 0;
    this.cardList.scrollTop = 0;
    this.refreshCardTiers();
    this.refreshCardStates();
  }

  private refreshCardTiers(): void {
    this.starButtons.forEach((button, index) => {
      const tier = index + 1;
      button.disabled = tier > this.baseLevel;
      button.setAttribute('aria-pressed', String(tier === this.cardTier && !button.disabled));
    });
  }

  private drawCard(def: CardDef): void {
    const card = document.createElement('button');
    const effect = isEffectCard(def);
    const family = effect ? 'effect' : pieceFamily(def.model);
    const type = getCardType(def);
    const infantry = family === 'infantry';
    card.type = 'button';
    card.className = `card card-${family}`;
    card.dataset.cardType = type;
    const patrolRadius = effect ? 0 : aircraftPatrolRadius(def);
    const detail: Translation = effect ? [
      `速度 ${def.speed}/s · 圆锥精度 ${def.maxDeviation} · 爆炸直径 ${MISSILE_BLAST_DIAMETER} · 地面友伤`,
      `Speed ${def.speed}/s · Accuracy cone ${def.maxDeviation} · Blast diameter ${MISSILE_BLAST_DIAMETER} · Ground friendly fire`,
    ] : family === 'recon' ? [
      `盘旋半径 ${patrolRadius} · 视野 ${def.visionRange} · 无攻击`,
      `Patrol radius ${patrolRadius} · Vision ${def.visionRange} · Unarmed`,
    ] : !effect && isGroundAttackFighter(def.model) ? [
      `盘旋半径 ${patrolRadius} · 仅对地`, `Patrol radius ${patrolRadius} · Ground targets only`,
    ] : family === 'fighter' ? [
      `盘旋半径 ${patrolRadius} · 仅对空`, `Patrol radius ${patrolRadius} · Air targets only`,
    ] : family === 'helicopter' && def.flightAltitude > 0 ? [
      '到达后悬停 · 滞空消耗自持力', 'Hovers on arrival · Endurance drains while airborne',
    ] : def.deploymentTime > 0 ? [`部署 ${def.deploymentTime} 秒`, `Setup ${def.deploymentTime}s`] : ['', ''];
    const [designationZh, weaponTypeZh] = getCardIdentity(def, 'zh');
    const [designationEn, weaponTypeEn] = getCardIdentity(def, 'en');
    const detection = effect ? 1 : detectionMultiplier(def.model);
    const zhStats = [getCardDisplayName(def, 'zh'), cardTypeName(type, 'zh'), `${def.stars} 星`, `${def.cost} 行动点`, infantry ? '部署 1 名步兵' : '', detail[0]];
    const enStats = [getCardDisplayName(def, 'en'), cardTypeName(type, 'en'), `${def.stars}★`, `${def.cost} AP`, infantry ? 'Deploy 1 soldier' : '', detail[1]];
    if (!effect && targetsOnlyVehicles(def.model)) {
      zhStats.push('仅攻击车辆');
      enStats.push('Vehicles only');
    } else if (!effect && targetsVehiclesAndHelicopters(def.model)) {
      zhStats.push('仅攻击车辆和直升机');
      enStats.push('Vehicles and helicopters only');
    }
    if (detection < 1) {
      zhStats.push(`隐身系数 ${detection}`);
      enStats.push(`Detection ×${detection}`);
    }
    const tooltip = [zhStats.filter(Boolean).join(' · '), enStats.filter(Boolean).join(' · ')] as const;
    bindTranslation(card, 'title', ...tooltip);
    bindTranslation(card, 'aria-label', ...tooltip);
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
    const designation = document.createElement('span');
    designation.className = 'card-designation';
    const model = document.createElement('span');
    model.className = 'card-model';
    bindTranslation(model, 'text', designationZh, designationEn);
    designation.append(model);
    const variantZh = getCardVariantSuffix(def, 'zh');
    if (variantZh) {
      const variant = document.createElement('span');
      variant.className = 'card-variant';
      bindTranslation(variant, 'text', variantZh, getCardVariantSuffix(def, 'en'));
      designation.append(variant);
    }
    const equipment = document.createElement('span');
    equipment.className = 'card-weapon-type';
    bindTranslation(equipment, 'text', `· ${weaponTypeZh}`, `· ${weaponTypeEn}`);
    name.append(designation, equipment);
    card.append(this.artwork.create(effect ? def.id : def.model, this.playerTeam), stars, cost, name);
    const entry = { def, el: card };
    card.addEventListener('click', () => this.selectCard(entry));
    this.cardList.appendChild(card);
    this.cards.push(entry);
  }

  private selectCard(card: CardUI): void {
    if (this.currentElixir < card.def.cost) {
      this.showToast('行动点不足', 'Not enough action points');
      return;
    }
    this.selected = this.selected === card ? null : card;
    if (this.selected) this.events.emit('card-selected', undefined);
    this.refreshCardStates();
    if (this.selected && isEffectCard(card.def)) {
      this.showToast('请选择导弹落点，爆炸会伤及地面友军和己方主基地', 'Choose a missile target. The blast can hit friendly ground units and your HQ.');
    }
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

  private updateElixir({ points, baseLevel, unlimited, upgradeCost }: ElixirState): void {
    const upgraded = baseLevel > this.baseLevel && !this.root.classList.contains('choosing-team');
    this.baseLevel = baseLevel;
    this.currentElixir = unlimited ? Infinity : points;
    if (this.selected && this.selected.def.cost > this.currentElixir) this.selected = null;
    const balance = unlimited ? '∞' : String(Math.floor(points));
    bindTranslation(this.elixirText, 'text', `行动点 ${balance}`, `AP ${balance}`);
    this.testBtn.setAttribute('aria-pressed', String(unlimited));
    if (unlimited) bindTranslation(this.testBtn, 'title', '关闭测试模式', 'Disable test mode');
    else bindTranslation(this.testBtn, 'title', '开启测试模式（无限行动点）', 'Enable test mode (unlimited action points)');
    const maxed = upgradeCost === undefined;
    this.upgradeBtn.disabled = maxed || this.currentElixir < upgradeCost;
    const upgradeTitle: Translation = maxed ? ['主基地已满级', 'HQ at maximum level']
      : [`花费 ${upgradeCost} 行动点升级主基地`, `Upgrade HQ for ${upgradeCost} AP`];
    bindTranslation(this.upgradeLabel, 'text', maxed ? '满级' : `升本${upgradeCost}`, maxed ? 'Max' : `Upgrade ${upgradeCost}`);
    bindTranslation(this.upgradeBtn, 'title', ...upgradeTitle);
    bindTranslation(this.upgradeBtn, 'aria-label', ...upgradeTitle);
    if (upgraded) {
      this.showToast(`已解锁 ${baseLevel} 星卡牌`, `${baseLevel}-star cards unlocked`);
    }
    this.refreshCardTiers();
    this.refreshCardStates();
  }

  // ---------- 选中与状态条 ----------
  setTouchBoxSelection(enabled: boolean): void {
    this.boxSelectButton.setAttribute('aria-pressed', String(enabled));
    if (enabled) bindTranslation(this.boxSelectButton, 'title', '取消框选', 'Cancel box selection');
    else bindTranslation(this.boxSelectButton, 'title', '开启框选，然后单指拖框', 'Enable box selection, then drag with one finger');
  }

  clearSelectedCard(): void {
    this.selected = null;
    this.refreshCardStates();
  }

  showSelectedUnits(selection: ReadonlySet<Unit>): void {
    for (const label of this.labels.values()) {
      const inspection = label.inspection;
      if (!inspection) continue;
      const selected = selection.has(inspection.unit);
      if (inspection.selected === selected) continue;
      inspection.selected = selected;
      this.updateUnitName(label);
    }
  }

  updateSelectionBox(start: PointerPosition | null, end: PointerPosition, complete: boolean): Unit[] {
    this.selectionBox.classList.toggle('hidden', !start || complete);
    if (!start) return [];
    const rect = this.battlefieldOverlay.getBoundingClientRect();
    const startX = THREE.MathUtils.clamp(start.x - rect.left, 0, rect.width);
    const endX = THREE.MathUtils.clamp(end.x - rect.left, 0, rect.width);
    const startY = THREE.MathUtils.clamp(start.y - rect.top, 0, rect.height);
    const endY = THREE.MathUtils.clamp(end.y - rect.top, 0, rect.height);
    const left = Math.min(startX, endX);
    const top = Math.min(startY, endY);
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);
    if (!complete) {
      Object.assign(this.selectionBox.style, {
        left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`,
      });
      return [];
    }
    const selected: Unit[] = [];
    this.camera.updateMatrixWorld();
    for (const { inspection } of this.labels.values()) {
      if (!inspection || inspection.unit.team !== this.playerTeam || !inspection.unit.canReceiveOrders) continue;
      const point = this.labelPosition.copy(inspection.unit.mesh.position);
      point.y += inspection.centerHeight;
      point.project(this.camera);
      const x = (point.x + 1) * rect.width / 2;
      const y = (1 - point.y) * rect.height / 2;
      if (Math.abs(point.z) <= 1 && x >= left && x <= left + width && y >= top && y <= top + height) selected.push(inspection.unit);
    }
    return selected;
  }

  /** 注册单位状态条 */
  registerUnitLabel(unit: Unit): void {
    const bounds = new THREE.Box3().setFromObject(unit.mesh);
    const y = bounds.max.y - unit.mesh.position.y + 0.20;
    const inspection = {
      unit,
      centerHeight: (bounds.min.y + bounds.max.y) / 2 - unit.mesh.position.y,
      radius: Math.max(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y, bounds.max.z - bounds.min.z) / 2,
      selected: false,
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

  pickTargetAt(clientX: number, clientY: number, towns: readonly Tower[], press?: 'mouse' | 'touch'): Unit | Tower | null {
    const rect = this.battlefieldOverlay.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    if (!rect.width || !rect.height || x < 0 || x > 1 || y < 0 || y > 1) return null;
    this.camera.updateMatrixWorld();
    this.pickRay.setFromCamera(this.pickPosition.set(x * 2 - 1, 1 - y * 2), this.camera);
    const anglePerPixel = 2 / (rect.height * this.camera.projectionMatrix.elements[5]);
    const nearbyMargin = press === 'touch' ? 18 : press === 'mouse' ? 16 : 0;
    const minimumHitRadius = press === 'touch' ? 15 : 5;
    return this.pickUnit(minimumHitRadius * anglePerPixel, nearbyMargin * anglePerPixel) ?? this.pickLandmark(towns);
  }

  private pickUnit(minimumRadius: number, nearbyMargin: number): Unit | null {
    const { ray } = this.pickRay;
    const center = this.labelPosition;
    let best: Unit | null = null;
    let bestAngle = Infinity;
    let nearby: Unit | null = null;
    let nearbyAngle = Infinity;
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
      const hitRadius = Math.max(minimumRadius, radius / depth);
      if (angle <= hitRadius ** 2) {
        if (angle < bestAngle) {
          best = unit;
          bestAngle = angle;
        }
      } else if (nearbyMargin && !inspection.selected && unit.team === this.playerTeam && unit.canReceiveOrders &&
          angle <= (hitRadius + nearbyMargin) ** 2 && angle < nearbyAngle) {
        nearby = unit;
        nearbyAngle = angle;
      }
    }
    return best ?? nearby;
  }

  private pickLandmark(towns: readonly Tower[]): Tower | null {
    let best: Tower | null = null;
    let nearest = Infinity;
    const hits = this.landmarkHits;
    for (const town of towns) {
      if (!(town.mesh instanceof TownModel) || !town.alive() || !town.mesh.visible) continue;
      const landmark = town.mesh.landmark?.mesh;
      if (!landmark?.visible) continue;
      landmark.updateWorldMatrix(true, false);
      hits.length = 0;
      const hit = this.pickRay.intersectObject(landmark, false, hits)[0];
      if (!hit || hit.distance >= nearest) continue;

      // 同一城镇的民房或旗帜挡在前面时，光线应命中前方的模型。
      town.mesh.updateWorldMatrix(true, true);
      hits.length = 0;
      if (this.pickRay.intersectObject(town.mesh, true, hits)[0]?.object !== landmark) continue;
      best = town;
      nearest = hit.distance;
    }
    hits.length = 0;
    return best;
  }

  showInspection(target: Unit | Tower | null): void {
    this.showUnitName(target instanceof Unit ? target : null);
    const landmark = target instanceof Tower && target.mesh instanceof TownModel ? target.mesh.landmark : undefined;
    if (landmark === this.namedLandmark) return;
    this.namedLandmark = landmark;
    if (landmark) {
      bindTranslation(this.landmarkName, 'text', landmark.name, landmark.englishName);
      this.battlefieldOverlay.appendChild(this.landmarkName);
    } else {
      this.landmarkName.remove();
    }
  }

  private showUnitName(unit: Unit | null): void {
    if (unit === this.namedUnit) return;
    const previous = this.namedUnit && this.labels.get(this.namedUnit.id);
    this.namedUnit = unit;
    const label = unit && this.labels.get(unit.id);
    if (previous) this.updateUnitName(previous);
    if (label) this.updateUnitName(label);
  }

  private updateUnitName(label: WorldLabel): void {
    const inspection = label.inspection;
    if (!inspection) return;
    const { unit, selected } = inspection;
    const shown = selected || unit === this.namedUnit;
    if (!inspection.name && shown) {
      const name = document.createElement('span');
      name.className = 'world-unit-name';
      bindTranslation(name, 'text', getCardDisplayName(unit.stats, 'zh'), getCardDisplayName(unit.stats, 'en'));
      label.el.appendChild(name);
      inspection.name = name;
    }
    inspection.name?.classList.toggle('hidden', !shown);
    inspection.name?.classList.toggle('world-unit-name--selected', selected);
  }

  registerMainBaseLabel(base: Tower): void {
    if (!base.isMainBase || base.team !== this.playerTeam) return;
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
    const showHealth = team === this.playerTeam;
    const hp = showHealth ? THREE.MathUtils.clamp(getHp(), 0, maxHp) : 0;
    const el = document.createElement('div');
    el.className = `world-label ${team}`;
    if (showHealth) {
      if (isMainBase) {
        el.innerHTML = `<div class="hp-bar" style="width:${maxHp / 10}px"><div class="hp-fill" style="width:${hp / 10}px"></div></div>`;
      } else {
        el.classList.add('world-label--unit');
        el.style.width = `${maxHp}px`;
        el.innerHTML = `<div class="hp-bar"><div class="hp-fill" style="width:${hp / maxHp * 100}%"></div></div>
          <div class="supply-bar"><div class="supply-fill"></div></div>`;
      }
    }
    if (isMainBase) {
      el.classList.add('world-label--base');
      el.setAttribute('role', 'meter');
      const [chinese, english] = teamNames[team];
      bindTranslation(el, 'aria-label', `${chinese}方主基地生命`, `${english} HQ health`);
      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', String(maxHp));
      el.setAttribute('aria-valuenow', String(hp));
    }
    this.battlefieldOverlay.appendChild(el);
    this.labels.set(id, {
      el, fill: el.querySelector('.hp-fill'), isMainBase, getPos, getHp, maxHp, getVisible,
      screenX: NaN, screenY: NaN, displayedHp: hp, inspection,
      supplyFill: el.querySelector('.supply-fill'), displayedSupply: NaN,
    });
  }

  /** 每帧更新血条与地标名称的投影。 */
  updateProjected(): void {
    const width = this.battlefieldOverlay.clientWidth;
    const height = this.battlefieldOverlay.clientHeight;
    const v = this.labelPosition;
    for (const label of this.labels.values()) {
      const unit = label.inspection?.unit;
      const changingDeployment = unit?.isChangingDeployment ?? false;
      label.el.classList.toggle('world-label--changing-deployment', changingDeployment);
      if ((!label.fill && unit !== this.namedUnit && !changingDeployment) || !label.getVisible()) {
        label.el.classList.add('hidden');
        continue;
      }
      label.getPos(v).project(this.camera);
      if (Math.abs(v.z) > 1) {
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
      if (!label.fill) continue;
      const hp = THREE.MathUtils.clamp(label.getHp(), 0, label.maxHp);
      if (label.displayedHp !== hp) {
        label.displayedHp = hp;
        if (label.isMainBase) {
          label.fill.style.width = `${hp / 10}px`;
          label.el.setAttribute('aria-valuenow', String(hp));
        } else {
          label.fill.style.width = `${hp / label.maxHp * 100}%`;
        }
      }
      if (label.supplyFill && unit) {
        const supply = Math.round(100 * unit.supply / unit.stats.supply);
        if (label.displayedSupply !== supply) {
          label.displayedSupply = supply;
          label.supplyFill.style.width = `${supply}%`;
        }
        label.el.classList.toggle('world-label--returning', unit.returning);
      }
    }
    if (this.namedLandmark) this.projectLandmarkName(this.namedLandmark.mesh, width, height);
  }

  private projectLandmarkName(mesh: THREE.Mesh, width: number, height: number): void {
    const bounds = mesh.geometry.boundingBox!;
    const v = this.labelPosition;
    this.camera.updateMatrixWorld();
    mesh.updateWorldMatrix(true, false);
    bounds.getCenter(v).applyMatrix4(mesh.matrixWorld).project(this.camera);
    const offscreen = !width || !height || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || Math.abs(v.z) > 1;
    this.landmarkName.classList.toggle('hidden', offscreen);
    if (offscreen) return;
    const screenX = Math.round((v.x + 1) * width / 2);
    const { min, max } = bounds;
    let top = -Infinity;
    for (const x of [min.x, max.x]) {
      for (const z of [min.z, max.z]) {
        // 取边界盒投影的上沿，正俯视时也能把标签放在模型上方。
        top = Math.max(top, v.set(x, max.y, z).applyMatrix4(mesh.matrixWorld).project(this.camera).y);
      }
    }
    const screenY = Math.max(25, Math.round((1 - top) * height / 2) - 6);
    this.landmarkName.style.transform = `translate(${screenX}px, ${screenY}px) translate(-50%, -100%)`;
  }

  // ---------- 部署 / 其他 ----------
  tryDeploy(x: number, z: number): boolean {
    const card = this.selected;
    if (!card) return false;
    const { def } = card;
    const effect = isEffectCard(def);
    const ok = this.onDeploy(def, x, z);
    if (ok) {
      this.events.emit('spend-elixir', def.cost);
      this.selected = null;
      this.refreshCardStates();
      if (effect) this.showToast('导弹已发射', 'Missile launched');
      else this.showToast('已下达部署指令', 'Deployment ordered');
    } else {
      if (effect) this.showToast('请选择战场内的导弹落点', 'Choose a missile target on the battlefield');
      else if (aircraftPatrolRadius(def)) this.showToast('请选择战场内的盘旋点', 'Choose a patrol center on the battlefield');
      else if (def.flightAltitude > 0) this.showToast('请选择战场内的飞行落点', 'Choose a flight destination on the battlefield');
      else this.showToast('请选择地面单位可到达的战场落点', 'Choose a reachable battlefield destination for the ground unit');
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

  updateMinimapViewport(): void {
    if (!this.root.classList.contains('choosing-team')) this.minimap.updateViewport();
  }

  private updatePauseButton(paused: boolean): void {
    const label: Translation = paused ? ['继续', 'Resume'] : ['暂停', 'Pause'];
    bindTranslation(this.pauseBtn, 'title', ...label);
    this.pauseBtn.innerHTML = `${icon(paused ? 'play' : 'pause')} ${localized(...label)}`;
  }

  /** 显示游戏结束结算界面 */
  private showGameOver({ winner }: MatchResult): void {
    const win = winner === this.playerTeam;
    const draw = winner === null;
    const title: Translation = draw ? ['平局', 'Draw'] : win ? ['胜利！', 'Victory!'] : ['失败…', 'Defeat'];
    const summary: Translation = draw ? ['双方主基地同时被摧毁。', 'Both HQs were destroyed at the same time.']
      : win ? ['对方主基地已被摧毁。', 'The enemy HQ was destroyed.'] : ['己方主基地已被摧毁。', 'Your HQ was destroyed.'];
    this.gameOverOverlay.innerHTML = `
      <div class="gameover-box">
        <h2 class="icon-label">${icon(draw ? 'battle' : win ? 'trophy' : 'defeat')} ${localized(...title)}</h2>
        <p>${localized(...summary)}</p>
        <div class="gameover-actions">
          <button class="icon-label" id="btn-restart" type="button">${icon('refresh')} <span>${localized("再来一局", "Play Again")}</span></button>
          <button class="icon-label" id="btn-home" type="button">${icon('home')} <span>${localized("返回主界面", "Main Menu")}</span></button>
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
    this.cardTier = this.baseLevel;
    this.root.dataset.playerTeam = team;
    this.root.classList.remove('choosing-team');
    this.introEl.classList.add('hidden');
    this.reloadCards();
  }

  /** 退出对局：回到开始界面并重置手牌 */
  resetToIntro(): void {
    this.resumeAfterExitDialog = false;
    if (this.exitDialog.open) this.exitDialog.close('cancel');
    this.pauseOverlay.classList.add('hidden');
    this.gameOverOverlay.classList.add('hidden');
    this.updatePauseButton(false);
    this.showInspection(null);
    // 清理全部血条标签
    for (const label of this.labels.values()) label.el.remove();
    this.labels.clear();
    this.cardList.replaceChildren();
    this.toastEl.classList.remove('show');
    this.cards = [];
    this.cardTier = BASE_PROGRESSION.startLevel;
    this.selected = null;
    this.introEl.classList.remove('hidden');
    this.root.classList.add('choosing-team');
    delete this.root.dataset.playerTeam;
    this.refreshCardStates();
  }

  private showToast(chinese: string, english: string): void {
    bindTranslation(this.toastEl, 'text', chinese, english);
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 2200);
  }
}
