// ============ HUD 界面（DOM 覆盖层） ============
// 手牌、点数、血条、阵营选择、暂停和编辑器入口。

import * as THREE from 'three';
import { version as appVersion } from '../../package.json';
import { ARENA_MAPS, ArenaMap, BASE_PROGRESSION, DEFAULT_AI_DIFFICULTY, ELIXIR, HAND_REROLL_COST, getBaseUpgradeCost, getCardDefs, MatchResult, Team } from '../config';
import type { AIDifficulty, ArenaSize } from '../config';
import { EventBus } from '../core/EventBus';
import { drawHand } from '../core/Deck';
import { DEFAULT_VIEW_ANGLE, VIEW_ANGLES } from '../core/OrbitCamera';
import { getCardType, isEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import type { CardDef } from '../data/EffectCards';
import { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { EditorPage } from './EditorPage';
import { CardArtwork } from './CardArtwork';
import { compactEnglishRole, getCardDisplayName, getCardIdentity } from './CardIdentity';
import { mountFullscreenButton } from './Fullscreen';
import { mountGameGuide } from './GameGuide';
import { icon } from './Icons';
import {
  bindTranslation, cardTypeName, getLanguage, localized, mapNames, setLanguage, teamNames,
  translationAttrs, updateDocumentLanguage, type Translation,
} from './Language';
import { Minimap } from './Minimap';
import type { MinimapState } from './Minimap';
import { AIRCRAFT_PATROL_RADIUS, detectionMultiplier, isGroundAttackFighter, isPatrolAircraft, pieceFamily, unitDeploymentCount } from '../models/PieceDesign';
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

const difficultyOptions: Record<AIDifficulty, Translation> = {
  easy: ['简单的敌人', 'Easy'],
  normal: ['普通的敌人', 'Normal'],
  hard: ['冷酷的敌人', 'Hard'],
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
  private readonly exitDialog: HTMLDialogElement;
  private resumeAfterExitDialog = false;
  private gameOverOverlay!: HTMLDivElement;
  private introEl: HTMLElement;
  private labels = new Map<string, WorldLabel>();
  private readonly labelPosition = new THREE.Vector3();
  private readonly pickRay = new THREE.Raycaster();
  private readonly pickPosition = new THREE.Vector2();
  private readonly landmarkHits: THREE.Intersection[] = [];
  private readonly unitName = document.createElement('span');
  private readonly landmarkName = document.createElement('span');
  private namedUnit: Unit | null = null;
  private namedLandmark: TownModel['landmark'];
  private rerollBtn!: HTMLButtonElement;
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
    this.unitName.className = 'world-unit-name';
    this.landmarkName.className = 'world-landmark-name';

    // 顶部栏
    const top = document.createElement('div');
    top.className = 'hud-panel';
    top.id = 'top-bar';
    top.innerHTML = `
      <div class="team-label ally">${icon('dragon')} <span>${localized("龙", "Dragon")}</span><span class="tower-score" id="score-ally" ${translationAttrs("title", "据点总数（主基地与城镇）", "Total sites (HQ and towns)")}></span></div>
      <div class="score-title icon-label">${icon('flag')} <span>${localized("据点", "Sites")}</span></div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy" ${translationAttrs("title", "据点总数（主基地与城镇）", "Total sites (HQ and towns)")}></span><span>${localized("鹰", "Eagle")}</span> ${icon('eagle')}</div>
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
    this.upgradeBtn.innerHTML = `${icon('home')} <span></span>`;
    this.upgradeLabel = this.upgradeBtn.querySelector('span')!;
    this.upgradeBtn.addEventListener('click', () => this.events.emit('upgrade-base', undefined));
    const rerollBtn = document.createElement('button');
    rerollBtn.id = 'btn-reroll';
    rerollBtn.type = 'button';
    rerollBtn.className = 'icon-label';
    const rerollLabel = [`刷新手牌（消耗 ${HAND_REROLL_COST} 行动点）`, `Refresh hand (${HAND_REROLL_COST} AP)`] as const;
    bindTranslation(rerollBtn, 'title', ...rerollLabel);
    bindTranslation(rerollBtn, 'aria-label', ...rerollLabel);
    rerollBtn.innerHTML = `${icon('refresh')} <span>${localized(`刷新${HAND_REROLL_COST}`, `Refresh ${HAND_REROLL_COST}`)}</span>`;
    this.testBtn = document.createElement('button');
    this.testBtn.id = 'btn-test-mode';
    this.testBtn.type = 'button';
    this.testBtn.className = 'icon-label hidden';
    bindTranslation(this.testBtn, 'aria-label', '测试模式', 'Test mode');
    this.testBtn.innerHTML = `${icon('bolt')} <span>${localized("测试", "Test")}</span>`;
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
      <button class="icon-label" id="btn-audio" type="button" ${translationAttrs("aria-label", "游戏音效", "Game audio")}></button>
      <button id="btn-language" type="button"></button>
      <button class="icon-label hidden" id="btn-editor" type="button" ${translationAttrs("title", "棋子参数", "Unit stats")}>${icon('settings')} <span>${localized("编辑", "Edit")}</span></button>
      <button class="icon-label" id="btn-exit" type="button" ${translationAttrs("title", "退出", "Exit")} aria-haspopup="dialog">${icon('close')} <span>${localized("退出", "Exit")}</span></button>
    `;
    this.pauseBtn = ctrl.querySelector<HTMLButtonElement>('#btn-pause')!;
    this.updatePauseButton(false);
    this.root.appendChild(ctrl);
    const mapPanel = document.createElement('section');
    mapPanel.className = 'tactical-map';
    bindTranslation(mapPanel, 'aria-label', '战场地图', 'Battlefield map');
    this.minimap = new Minimap(mapPanel, this.camera);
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
      <button class="icon-label" id="btn-view-center" type="button" ${translationAttrs("title", "回到地图中心", "Center the map")}>${icon('center')} <span>${localized("视图居中", "Center map")}</span></button>
      <label class="view-angle-control" ${translationAttrs("title", "切换视角", "Change view angle")}>
        ${icon('eye')}
        <select id="view-angle" ${translationAttrs("aria-label", "俯视角度", "View angle")}></select>
      </label>
      <button class="icon-label" id="btn-view-main-base" type="button" ${translationAttrs("title", "聚焦己方主基地", "Center on your HQ")}>${icon('flag')} <span>${localized("主基地居中", "Center HQ")}</span></button>
    `;
    mapPanel.appendChild(viewControls);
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
    this.root.appendChild(mapPanel);
    viewControls.querySelector('#btn-view-center')!.addEventListener('click', () => this.events.emit('view-center', undefined));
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

    // 手牌容器
    const hand = document.createElement('div');
    hand.id = 'card-hand';
    hand.setAttribute('role', 'group');
    bindTranslation(hand, 'aria-label', '手牌', 'Hand');
    const consoleTools = document.createElement('div');
    consoleTools.className = 'tactical-console-tools';
    consoleTools.append(elixirWrap, handActions);
    const commandConsole = document.createElement('section');
    commandConsole.className = 'tactical-console';
    bindTranslation(commandConsole, 'aria-label', '作战控制台', 'Battle controls');
    commandConsole.append(consoleTools, hand);
    this.root.appendChild(commandConsole);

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
    const version = document.createElement('span');
    version.className = 'intro-version';
    version.textContent = `v${appVersion}`;
    this.root.append(intro, version);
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
    const detail: Translation = effect ? [
      `速度 ${def.speed}/s · 圆锥精度 ${def.maxDeviation} · 爆炸直径 ${MISSILE_BLAST_DIAMETER} · 地面友伤`,
      `Speed ${def.speed}/s · Accuracy cone ${def.maxDeviation} · Blast diameter ${MISSILE_BLAST_DIAMETER} · Ground friendly fire`,
    ] : family === 'recon' ? [
      `盘旋半径 ${AIRCRAFT_PATROL_RADIUS} · 视野 ${def.visionRange} · 无攻击`,
      `Patrol radius ${AIRCRAFT_PATROL_RADIUS} · Vision ${def.visionRange} · Unarmed`,
    ] : !effect && isGroundAttackFighter(def.model) ? [
      `盘旋半径 ${AIRCRAFT_PATROL_RADIUS} · 仅对地`, `Patrol radius ${AIRCRAFT_PATROL_RADIUS} · Ground targets only`,
    ] : family === 'fighter' ? [
      `盘旋半径 ${AIRCRAFT_PATROL_RADIUS} · 仅对空`, `Patrol radius ${AIRCRAFT_PATROL_RADIUS} · Air targets only`,
    ] : def.deploymentTime > 0 ? [`部署 ${def.deploymentTime} 秒`, `Setup ${def.deploymentTime}s`] : ['', ''];
    const [designationZh, weaponTypeZh] = getCardIdentity(def, 'zh');
    const [designationEn, weaponTypeEn] = getCardIdentity(def, 'en');
    const detection = effect ? 1 : detectionMultiplier(def.model);
    const zhStats = [designationZh, weaponTypeZh, cardTypeName(type, 'zh'), `${def.stars} 星`, `${def.cost} 行动点`, infantry ? `部署 ${count} 名步兵` : '', detail[0]];
    const enStats = [designationEn, weaponTypeEn, cardTypeName(type, 'en'), `${def.stars}★`, `${def.cost} AP`, infantry ? `Deploy ${count} ${count === 1 ? 'soldier' : 'soldiers'}` : '', detail[1]];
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
    const model = document.createElement('span');
    model.className = 'card-designation';
    const size = count > 1 ? ` ×${count}` : '';
    bindTranslation(model, 'text', designationZh + size, designationEn + size);
    const role = document.createElement('span');
    role.className = 'card-weapon-type';
    bindTranslation(role, 'text', weaponTypeZh, compactEnglishRole(weaponTypeEn));
    name.append(model, role);
    card.append(this.artwork.create(effect ? def.id : def.model, this.playerTeam), stars, cost, name);
    const entry = { def, el: card };
    card.addEventListener('click', () => this.selectCard(entry));
    document.getElementById('card-hand')!.appendChild(card);
    this.cards.push(entry);
  }

  private selectCard(card: CardUI): void {
    if (this.currentElixir < card.def.cost) {
      this.showToast('行动点不足', 'Not enough action points');
      return;
    }
    this.selected = this.selected === card ? null : card;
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

  private updateElixir({ points, cap, baseLevel, unlimited }: ElixirState): void {
    const upgraded = baseLevel > this.baseLevel && !this.root.classList.contains('choosing-team');
    this.baseLevel = baseLevel;
    this.currentElixir = unlimited ? Infinity : points;
    if (this.selected && this.selected.def.cost > this.currentElixir) this.selected = null;
    this.elixirFill.style.width = unlimited ? '100%' : `${points / cap * 100}%`;
    const balance = unlimited ? '∞' : `${Math.floor(points)} / ${cap}`;
    bindTranslation(this.elixirText, 'text', `行动点 ${balance}`, `AP ${balance}`);
    this.testBtn.setAttribute('aria-pressed', String(unlimited));
    if (unlimited) bindTranslation(this.testBtn, 'title', '关闭测试模式', 'Disable test mode');
    else bindTranslation(this.testBtn, 'title', '开启测试模式（无限行动点）', 'Enable test mode (unlimited action points)');
    this.rerollBtn.classList.toggle('disabled', this.currentElixir < HAND_REROLL_COST);
    const upgradeCost = getBaseUpgradeCost(baseLevel);
    const maxed = upgradeCost === undefined;
    this.upgradeBtn.disabled = maxed || this.currentElixir < upgradeCost;
    const upgradeTitle: Translation = maxed ? ['主基地已满级', 'HQ at maximum level']
      : [`花费 ${upgradeCost} 行动点升级主基地`, `Upgrade HQ for ${upgradeCost} AP`];
    bindTranslation(this.upgradeLabel, 'text', maxed ? '满级' : `升本${upgradeCost}`, maxed ? 'Max' : `Upgrade ${upgradeCost}`);
    bindTranslation(this.upgradeBtn, 'title', ...upgradeTitle);
    bindTranslation(this.upgradeBtn, 'aria-label', ...upgradeTitle);
    if (upgraded) {
      this.reloadCards();
      this.showToast(`升至${baseLevel}级，已换牌`, `HQ upgraded to level ${baseLevel}. Hand refreshed.`);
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

  pickTargetAt(clientX: number, clientY: number, towns: readonly Tower[], touch = false): Unit | Tower | null {
    const rect = this.root.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    if (!rect.width || !rect.height || x < 0 || x > 1 || y < 0 || y > 1) return null;
    this.camera.updateMatrixWorld();
    this.pickRay.setFromCamera(this.pickPosition.set(x * 2 - 1, 1 - y * 2), this.camera);
    const pixelRadius = (touch ? 15 : 5) * 2 / (rect.height * this.camera.projectionMatrix.elements[5]);
    return this.pickUnit(pixelRadius) ?? this.pickLandmark(towns);
  }

  private pickUnit(pixelRadius: number): Unit | null {
    const { ray } = this.pickRay;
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
      this.root.appendChild(this.landmarkName);
    } else {
      this.landmarkName.remove();
    }
  }

  private showUnitName(unit: Unit | null): void {
    if (unit === this.namedUnit) return;
    this.namedUnit = unit;
    const label = unit && this.labels.get(unit.id);
    if (!label) {
      this.unitName.remove();
      return;
    }
    bindTranslation(this.unitName, 'text', getCardDisplayName(unit.stats, 'zh'), getCardDisplayName(unit.stats, 'en'));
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
      const [chinese, english] = teamNames[team];
      bindTranslation(el, 'aria-label', `${chinese}方主基地生命`, `${english} HQ health`);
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

  /** 每帧更新血条与地标名称的投影。 */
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
      this.showToast('行动点不足，无法刷新手牌', 'Not enough action points to refresh your hand');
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
      if (effect) this.showToast('导弹已发射', 'Missile launched');
      else this.showToast('已下达部署指令', 'Deployment ordered');
    } else {
      if (effect) this.showToast('请选择战场内的导弹落点', 'Choose a missile target on the battlefield');
      else if (isPatrolAircraft(def.model)) this.showToast('请选择离边缘更远的盘旋点', 'Choose a patrol center farther from the edge');
      else if (def.flightAltitude > 0) this.showToast('请选择战场内的飞行落点', 'Choose a flight destination on the battlefield');
      else this.showToast('请选择战场内、避开主基地的落点', 'Choose a destination on the battlefield clear of the HQ');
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
    for (const cd of this.cards) cd.el.remove();
    this.cards = [];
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
