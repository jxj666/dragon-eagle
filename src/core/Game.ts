// ============ 游戏主类：编排渲染、系统与输入 ============

import * as THREE from 'three';
import { ARENA_MAPS, BASE_PROGRESSION, MAP_SCALE, type AIDifficulty, ArenaMap, MatchResult, Team, getArenaViewScale, reloadUnitDefs } from '../config';
import { GameAudio } from '../audio/GameAudio';
import { EventBus } from './EventBus';
import type { GroundPoint } from './Arena';
import { OrbitCamera, type TouchViewAngle } from './OrbitCamera';
import { isEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import type { CardDef } from '../data/EffectCards';
import { BattleSystem } from '../systems/BattleSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { AISystem } from '../systems/AISystem';
import { HUD } from '../ui/HUD';
import { CardArtwork } from '../ui/CardArtwork';
import { buildGround, buildTree, buildRock, buildBush, buildArenaOutline } from '../models/ModelFactory';
import type { WeaponKind } from '../models/PieceDesign';
import { DeploymentIndicator } from '../entities/DeploymentIndicator';
import type { Tower } from '../entities/Tower';
import type { Unit } from '../entities/Unit';

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: OrbitCamera;
  private readonly sun = new THREE.DirectionalLight(0xfff2df, 1.4);
  private readonly arenaOutline = buildArenaOutline(ARENA_MAPS.small.width, ARENA_MAPS.small.depth);
  private readonly decor = new THREE.Group();
  private arena: ArenaMap = ARENA_MAPS.small;
  private events = new EventBus();
  private readonly audio = new GameAudio();
  private battle: BattleSystem;
  private readonly deploymentIndicator: DeploymentIndicator;
  private deploymentPointer: { x: number; y: number } | null = null;
  private inspectedUnit: Unit | null = null;
  private economy: EconomySystem;
  private ai: AISystem;
  private hud: HUD;
  private playerTeam: Team = 'ally';
  private startLevel = BASE_PROGRESSION.startLevel;
  private started = false;
  private paused = false;
  private minimapRefresh = 0;
  private shadowRefresh = 0;
  private clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // 渲染器
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 场景与光照
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x24383f);

    const hemi = new THREE.HemisphereLight(0xe3e9e7, 0x888675, 0.90);
    const sun = this.sun;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.autoUpdate = false;
    sun.shadow.normalBias = 0.025;
    this.updateArenaLighting();
    this.scene.add(hemi, sun);

    // 相机
    this.camera = new OrbitCamera(
      canvas,
      (x, y, touch) => this.deployAtScreenPoint(x, y, touch),
      (touch) => this.hud.showTouchView(touch),
    );
    this.camera.faceTeam(this.playerTeam, this.arena);

    // 地面
    const ground = buildGround(400 * MAP_SCALE);
    this.scene.add(ground);

    this.scene.add(this.arenaOutline, this.decor);

    // 装饰物（两侧树林）
    this.scatterDecor();

    // 系统
    this.battle = new BattleSystem(this.scene, this.events, this.arena);
    this.deploymentIndicator = new DeploymentIndicator(this.scene);
    this.economy = new EconomySystem(this.events);
    this.ai = new AISystem(this.events);

    // HUD
    this.hud = new HUD(
      document.getElementById('hud')!,
      this.events,
      this.camera.camera,
      new CardArtwork(this.renderer),
      (card, x, z) => {
        if (!this.started || this.paused) return false;
        if (!this.economy.canSpend(card.cost)) return false;
        return this.playCard(card, this.playerTeam, x, z);
      },
      this.audio,
    );
    this.hud.showTouchView(this.camera.touchView);

    const trackDeploymentPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') this.inspectedUnit = null;
      this.deploymentPointer = event.pointerType !== 'touch' && event.buttons === 0
        ? { x: event.clientX, y: event.clientY }
        : null;
    };
    const forgetDeploymentPointer = () => { this.deploymentPointer = null; };
    canvas.addEventListener('pointerenter', trackDeploymentPointer);
    canvas.addEventListener('pointermove', trackDeploymentPointer);
    canvas.addEventListener('pointerup', trackDeploymentPointer);
    canvas.addEventListener('pointerdown', forgetDeploymentPointer);
    canvas.addEventListener('pointerleave', forgetDeploymentPointer);
    canvas.addEventListener('pointercancel', forgetDeploymentPointer);

    const app = canvas.parentElement!;
    app.addEventListener('pointerup', () => this.audio.unlock(), { capture: true, passive: true });
    app.addEventListener('keydown', () => this.audio.unlock(), { capture: true });
    app.addEventListener('click', (event) => {
      const control = event.target instanceof Element ? event.target.closest('button, .map-option, summary') : null;
      if (!control || control.matches('#btn-audio, [data-team], #btn-restart, :disabled, [aria-disabled="true"]')) return;
      this.audio.unlock();
      this.audio.play('ui', 'ui');
    }, { capture: true });

    // 事件接线
    this.events.on('unit-spawned', (unit: Unit) => {
      if (unit.team === this.playerTeam) this.audio.play('deploy');
    });
    this.events.on('combat-shot', (weapon: WeaponKind) => this.audio.shot(weapon));
    this.events.on('combat-impact', (weapon: WeaponKind) => this.audio.impact(weapon));
    this.events.on('missile-flight', ({ duration }: { duration: number }) => this.audio.missileFlight(duration));
    this.events.on('missile-impact', () => this.audio.missileImpact());
    this.events.on('town-neutralized', () => this.audio.play('neutral'));
    this.events.on('town-captured', (town: Tower) => this.audio.play(town.team === this.playerTeam ? 'capture' : 'loseSite'));
    this.events.on('spend-elixir', (cost: number) => this.economy.spend(cost));
    this.events.on('toggle-test-mode', () => {
      if (this.started && !this.paused) this.economy.toggleUnlimited();
    });
    this.events.on('upgrade-base', () => {
      if (this.started && !this.paused) this.economy.upgradeBase();
    });
    this.events.on('ai-deploy', ({ card, x, z }: GroundPoint & { card: CardDef }) => {
      if (this.playCard(card, this.opponentTeam, x, z)) this.events.emit('ai-deploy-success', card);
    });
    const updateScore = () => this.updateScore();
    this.events.on('tower-destroyed', updateScore);
    this.events.on('town-neutralized', updateScore);
    this.events.on('town-captured', updateScore);
    this.updateScore();
    this.events.on('game-over', ({ winner }: MatchResult) => {
      this.started = false;
      this.audio.stopMusic();
      if (winner !== null) this.audio.play(winner === this.playerTeam ? 'victory' : 'defeat');
    });
    this.events.on('map-selected', (arena: ArenaMap) => this.selectMap(arena));
    this.events.on('difficulty-selected', (difficulty: AIDifficulty) => this.ai.setDifficulty(difficulty));
    this.events.on('start-level-selected', (level: number) => { this.startLevel = level; });
    this.events.on('game-start', (team: Team) => this.startMatch(team));
    this.events.on('view-angle', (angle: TouchViewAngle) => this.camera.setTouchViewAngle(angle));
    this.events.on('view-center', () => this.camera.focusOn({ x: 0, z: 0 }));
    this.events.on('view-main-base', () => {
      const position = this.battle.getMainBasePosition(this.playerTeam);
      if (position) this.camera.focusOn(position);
    });
    this.events.on('editor-closed', () => {
      // 编辑器关闭：重载兵种数据并刷新手牌
      reloadUnitDefs();
      this.hud.reloadCards();
      this.ai.refreshHand();
    });
    this.events.on('game-pause', (paused: boolean) => {
      this.paused = paused;
      this.audio.setMusicPaused(paused);
    });
    this.events.on('game-restart', () => {
      // 再来一局：重置战场并直接开始
      this.resetMatch();
      this.startMatch(this.playerTeam);
    });
    this.events.on('game-exit', () => {
      // 退出：停止对局并重置
      this.resetMatch();
    });

    // 跟随画布大小，兼顾移动端地址栏和屏幕方向变化。
    new ResizeObserver(() => this.onResize()).observe(canvas);
    this.onResize();

    // 开始循环
    this.renderer.setAnimationLoop(() => this.tick());
  }

  private get opponentTeam(): Team {
    return this.playerTeam === 'ally' ? 'enemy' : 'ally';
  }

  private playCard(card: CardDef, team: Team, x: number, z: number): boolean {
    return isEffectCard(card)
      ? this.battle.launchMissileStrike(card.id, team, x, z)
      : this.battle.deployUnit(card.id, team, x, z);
  }

  private planCardPlacement(card: CardDef, { x, z }: GroundPoint) {
    if (!isEffectCard(card)) return this.battle.planDeployment(card.id, this.playerTeam, x, z);
    const plan = this.battle.planMissileStrike(card.id, this.playerTeam, x, z);
    return plan && { ...plan, blastDiameter: MISSILE_BLAST_DIAMETER, maxDeviation: plan.card.maxDeviation };
  }

  private deployAtScreenPoint(x: number, y: number, touch = false): void {
    if (!this.started || this.paused) return;
    const card = this.hud.getSelectedCard();
    if (touch) this.inspectedUnit = card ? null : this.hud.pickUnitAt(x, y, true);
    if (!card) return;
    const hit = this.camera.raycastToGround(x, y, this.canvas);
    if (!hit) return;
    const placement = this.planCardPlacement(card, hit);
    if (this.hud.tryDeploy(hit.x, hit.z) && placement) this.deploymentIndicator.confirm(placement);
  }

  private updateDeploymentIndicator(dt: number): void {
    let preview = null;
    if (this.started && !this.paused) {
      const card = this.hud.getSelectedCard();
      const pointer = this.deploymentPointer;
      if (card && pointer) {
        const hit = this.camera.raycastToGround(pointer.x, pointer.y, this.canvas);
        if (hit) preview = this.planCardPlacement(card, hit);
      }
      this.deploymentIndicator.update(dt, preview);
    } else {
      this.deploymentIndicator.clear();
    }
    this.canvas.classList.toggle('deployment-preview', !!preview);
  }

  private startMatch(team: Team): void {
    this.audio.unlock();
    this.audio.play('start');
    this.audio.startMusic(team);
    this.playerTeam = team;
    this.economy.reset(this.arena.elixirCap, this.startLevel);
    this.ai.reset(this.startLevel);
    this.battle.setPlayerTeam(team);
    this.sun.shadow.needsUpdate = true;
    this.camera.faceTeam(team, this.arena);
    this.hud.showBattle(team);
    this.refreshMinimap();
    for (const site of this.battle.towers) {
      if (site.isMainBase) this.hud.registerMainBaseLabel(site);
    }
    this.started = true;
  }

  private selectMap(arena: ArenaMap): void {
    if (arena === this.arena) return;

    const scaleX = arena.width / this.arena.width;
    const scaleZ = arena.depth / this.arena.depth;
    for (const model of this.decor.children) {
      model.position.x *= scaleX;
      model.position.z *= scaleZ;
    }
    this.arena = arena;
    this.arenaOutline.scale.set(arena.width / ARENA_MAPS.small.width, 1, arena.depth / ARENA_MAPS.small.depth);
    this.updateArenaLighting();
    this.battle.reset(arena);
    this.economy.reset(arena.elixirCap);
    this.camera.faceTeam(this.playerTeam, arena);
    this.updateScore();
  }

  private updateArenaLighting(): void {
    const shadowScale = getArenaViewScale(this.arena);
    this.sun.position.set(10, 20, 8).multiplyScalar(shadowScale);
    const shadowCamera = this.sun.shadow.camera;
    shadowCamera.left = -20 * shadowScale;
    shadowCamera.right = 20 * shadowScale;
    shadowCamera.top = 25 * shadowScale;
    shadowCamera.bottom = -25 * shadowScale;
    shadowCamera.updateProjectionMatrix();
    this.sun.shadow.needsUpdate = true;
  }

  private updateScore(): void {
    this.hud.updateScore(this.battle.getTowerCount('ally'), this.battle.getTowerCount('enemy'));
  }

  private refreshMinimap(): void {
    this.hud.updateMinimap(this.arena, this.battle.getMinimapState(this.playerTeam));
    this.minimapRefresh = 0.1;
  }

  private resetMatch(): void {
    this.started = false;
    this.paused = false;
    this.inspectedUnit = null;
    this.audio.stopMusic();
    this.deploymentIndicator.clear();
    this.battle.reset();
    this.sun.shadow.needsUpdate = true;
    this.economy.reset();
    this.ai.reset();
    this.hud.resetToIntro();
    this.camera.faceTeam(this.playerTeam, this.arena);
    this.updateScore();
  }

  private scatterDecor(): void {
    const decors: Array<() => THREE.Group> = [buildTree, buildRock, buildBush];
    const positions: Array<[number, number]> = [];
    // 两侧树林区
    for (let i = 0; i < 20; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (this.arena.width / 2 - (0.65 + Math.random()) * MAP_SCALE);
      const z = (Math.random() - 0.5) * this.arena.depth;
      positions.push([x, z]);
    }
    // 角落
    const cornerMargin = 1.5 * MAP_SCALE;
    positions.push([-this.arena.width / 2 + cornerMargin, -this.arena.depth / 2 + cornerMargin]);
    positions.push([this.arena.width / 2 - cornerMargin, this.arena.depth / 2 - cornerMargin]);
    for (const [x, z] of positions) {
      const g = decors[Math.floor(Math.random() * decors.length)]();
      g.position.set(x, 0, z);
      const s = 0.8 + Math.random() * 0.6;
      g.scale.setScalar(s);
      g.rotation.y = Math.random() * Math.PI;
      this.decor.add(g);
    }
  }

  private onResize(): void {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w === 0 || h === 0) return;
    const compact = w <= 820 || window.matchMedia('(pointer: coarse)').matches;
    const ratio = Math.min(window.devicePixelRatio, compact ? 1.25 : 1.5);
    if (ratio !== this.renderer.getPixelRatio()) this.renderer.setPixelRatio(ratio);
    const shadow = this.sun.shadow;
    const shadowSize = compact ? 1024 : 2048;
    if (shadow.mapSize.width !== shadowSize) {
      shadow.mapSize.set(shadowSize, shadowSize);
      shadow.map?.dispose();
      shadow.map = null;
      shadow.needsUpdate = true;
    }
    this.renderer.setSize(w, h, false);
    this.camera.resize(w / h);
  }

  private tick(): void {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.camera.update();

    if (this.started && !this.paused) {
      const opponent = this.opponentTeam;
      this.economy.update(dt, this.battle.getElixirBonus(this.playerTeam));
      this.ai.update(
        dt, opponent, this.battle.getElixirBonus(opponent), this.arena,
        () => this.battle.getMinimapState(opponent),
        (card, { x, z }) => this.battle.planDeployment(card.id, opponent, x, z)?.destination,
      );
      this.battle.update(dt);
      this.minimapRefresh -= dt;
      if (this.minimapRefresh <= 0 || !this.started) this.refreshMinimap();
    }
    if (!this.paused) {
      this.battle.animateEnvironment(dt);
      const shadowInterval = 1 / 30;
      this.shadowRefresh += dt;
      if (this.shadowRefresh >= shadowInterval) {
        this.shadowRefresh %= shadowInterval;
        if (this.started) this.sun.shadow.needsUpdate = true;
      }
    }
    this.updateDeploymentIndicator(dt);

    // 血条投影（暂停时也保持显示）
    const pointer = this.deploymentPointer;
    if (this.inspectedUnit && (!this.inspectedUnit.alive() || !this.inspectedUnit.mesh.visible)) this.inspectedUnit = null;
    const unit = this.started && !this.paused
      ? pointer ? this.hud.pickUnitAt(pointer.x, pointer.y) : this.inspectedUnit
      : null;
    this.hud.showUnitName(unit);
    this.hud.updateProjected();
    this.renderer.render(this.scene, this.camera.camera);
  }
}
