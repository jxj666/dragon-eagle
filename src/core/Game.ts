// ============ 游戏主类：编排渲染、系统与输入 ============
// 作者 靳小健 228322991@qq.com

import * as THREE from 'three';
import { ARENA_MAPS, BASE_PROGRESSION, MAP_SCALE, type AIDifficulty, ArenaMap, MatchResult, Team, getArenaViewScale, reloadUnitDefs } from '../config';
import { GameAudio } from '../audio/GameAudio';
import { EventBus } from './EventBus';
import type { GroundPoint } from './Arena';
import { OrbitCamera, type PointerPosition, type ViewAngle } from './OrbitCamera';
import { isEffectCard, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import type { CardDef } from '../data/EffectCards';
import { BattleSystem } from '../systems/BattleSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { AISystem } from '../systems/AISystem';
import { HUD } from '../ui/HUD';
import { CardArtwork } from '../ui/CardArtwork';
import { buildArenaDecor, buildArenaOutline, buildGround, buildGroundGeometry } from '../models/ModelFactory';
import { ArenaWater } from '../models/ArenaWater';
import type { WeaponKind } from '../models/PieceDesign';
import { DeploymentIndicator } from '../entities/DeploymentIndicator';
import type { Tower } from '../entities/Tower';
import { Unit } from '../entities/Unit';
import { Rain } from '../entities/Rain';
import { gameplayStart, gameplayStop, requestMidgameAd } from '../platform/CrazyGames';

const groundSize = 400 * MAP_SCALE;
type CombatSound = { weapon: WeaponKind; position: THREE.Vector3 };

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: OrbitCamera;
  private readonly sun = new THREE.DirectionalLight(0xfff2df, 1.4);
  private readonly arenaOutline = buildArenaOutline(ARENA_MAPS.small.width, ARENA_MAPS.small.depth);
  private readonly ground: ReturnType<typeof buildGround>;
  private readonly water = new ArenaWater();
  private readonly rain: Rain;
  private readonly selectedUnits = new Set<Unit>();
  private selectionFromBox = false;
  private decor = new THREE.Group();
  private arena: ArenaMap = ARENA_MAPS.small;
  private events = new EventBus();
  private readonly audio = new GameAudio();
  private readonly soundFrustum = new THREE.Frustum();
  private readonly soundProjection = new THREE.Matrix4();
  private battle: BattleSystem;
  private readonly deploymentIndicator: DeploymentIndicator;
  private deploymentPointer: { x: number; y: number } | null = null;
  private inspectedTarget: Unit | Tower | null = null;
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
      (angle) => this.events.emit('view-angle-changed', angle),
      (start, end, complete) => this.selectInBox(start, end, complete),
      () => this.started && !this.paused,
    );
    this.camera.faceTeam(this.playerTeam, this.arena);

    // 系统
    this.battle = new BattleSystem(this.scene, this.events, this.arena);
    this.ground = buildGround(groundSize, this.battle.terrain);
    this.water.reset(this.battle.terrain.puddles);
    this.scene.add(this.ground.mesh, this.arenaOutline, this.water.mesh);
    this.rain = new Rain(this.scene);
    this.refreshArenaDecor();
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
        if (card.stars > this.economy.baseLevel || !this.economy.canSpend(card.cost)) return false;
        return this.playCard(card, this.playerTeam, x, z);
      },
      this.audio,
    );
    const trackDeploymentPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') this.inspectedTarget = null;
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
      if (unit.team === this.playerTeam) this.audio.play('deploy', 'signal', this.audibleAt(unit.mesh.position));
    });
    this.events.on('combat-shot', ({ weapon, position }: CombatSound) => this.audio.shot(weapon, this.audibleAt(position)));
    this.events.on('combat-impact', ({ weapon, position }: CombatSound) => this.audio.impact(weapon, this.audibleAt(position)));
    this.events.on('missile-impact', (position: THREE.Vector3) => this.audio.play('missileImpact', 'impact', this.audibleAt(position)));
    this.events.on('town-neutralized', (town: Tower) => this.audio.play('neutral', 'signal', this.audibleAt(town.pos)));
    this.events.on('town-captured', (town: Tower) => this.audio.play(town.team === this.playerTeam ? 'capture' : 'loseSite', 'signal', this.audibleAt(town.pos)));
    this.events.on('spend-elixir', (cost: number) => this.economy.spend(cost));
    this.events.on('unit-returned', (unit: Unit) => {
      const points = unit.stats.cost / 2;
      if (unit.team === this.playerTeam) this.economy.refund(points);
      else this.ai.refund(points);
    });
    this.events.on('toggle-touch-box-selection', () => {
      if (!this.started || this.paused) return;
      this.hud.clearSelectedCard();
      this.setTouchBoxSelection(!this.camera.touchBoxSelection);
    });
    this.events.on('card-selected', () => {
      this.setTouchBoxSelection(false);
      this.selectUnits([]);
    });
    canvas.ownerDocument.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !this.started || this.paused) return;
      this.setTouchBoxSelection(false);
      this.selectUnits([]);
      this.hud.clearSelectedCard();
    });
    this.events.on('toggle-test-mode', () => {
      if (this.started && !this.paused) this.economy.toggleUnlimited();
    });
    this.events.on('upgrade-base', () => {
      if (this.started && !this.paused && this.economy.upgradeBase()) {
        this.battle.setMainBaseLevel(this.playerTeam, this.economy.baseLevel);
      }
    });
    this.events.on('ai-base-upgraded', (level: number) => this.battle.setMainBaseLevel(this.opponentTeam, level));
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
      this.setTouchBoxSelection(false);
      this.selectUnits([]);
      this.audio.stopMusic();
      if (winner !== null) this.audio.play(winner === this.playerTeam ? 'victory' : 'defeat');
      gameplayStop();
      requestMidgameAd(() => this.audio.setSuspended(true), () => this.audio.setSuspended(false));
    });
    this.events.on('map-selected', (arena: ArenaMap) => this.selectMap(arena));
    this.events.on('difficulty-selected', (difficulty: AIDifficulty) => this.ai.setDifficulty(difficulty));
    this.events.on('start-level-selected', (level: number) => { this.startLevel = level; });
    this.events.on('game-start', (team: Team) => this.startMatch(team));
    this.events.on('view-angle', (angle: ViewAngle) => this.camera.setViewAngle(angle));
    this.events.on<GroundPoint>('minimap-activate', (point) => {
      if (this.started && !this.paused) this.camera.focusOn(point);
    });
    this.events.on('view-main-base', () => {
      const position = this.battle.getMainBasePosition(this.playerTeam);
      if (position) this.camera.focusOn(position);
    });
    this.events.on('editor-closed', () => {
      // 编辑器关闭：重载兵种数据及当前星级卡牌。
      reloadUnitDefs();
      this.hud.reloadCards();
    });
    this.events.on('game-pause', (paused: boolean) => {
      this.paused = paused;
      if (paused) this.setTouchBoxSelection(false);
      this.audio.setMusicPaused(paused);
      if (paused) gameplayStop();
      else if (this.started) gameplayStart();
    });
    this.events.on('game-restart', () => {
      // 再来一局：重置战场并直接开始
      this.resetMatch();
      this.startMatch(this.playerTeam);
    });
    this.events.on('game-exit', () => this.resetMatch());

    // 跟随画布大小，兼顾移动端地址栏和屏幕方向变化。
    new ResizeObserver(() => this.onResize()).observe(canvas);
    this.onResize();

    // 开始循环
    this.renderer.setAnimationLoop(() => this.tick());
  }

  private get opponentTeam(): Team {
    return this.playerTeam === 'ally' ? 'enemy' : 'ally';
  }

  private readonly inSoundViewport = (position: Readonly<THREE.Vector3>): boolean => this.soundFrustum.containsPoint(position);

  private audibleAt(position: THREE.Vector3): () => boolean {
    const point = position.clone();
    return () => this.started && !this.paused && this.inSoundViewport(point);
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
    const target = card ? null : this.hud.pickTargetAt(x, y, this.battle.towers, touch ? 'touch' : 'mouse');
    if (touch) this.inspectedTarget = target;
    if (target instanceof Unit && target.team === this.playerTeam && target.canReceiveOrders) {
      if (this.selectionFromBox && this.selectedUnits.has(target)) return;
      this.selectUnits(this.selectedUnits.size === 1 && this.selectedUnits.has(target) ? [] : [target]);
      return;
    }
    if (!card && this.selectedUnits.size === 0) return;
    const hit = this.camera.raycastToGround(x, y, this.canvas, this.battle.terrain);
    if (!hit) return;
    if (card) {
      const placement = this.planCardPlacement(card, hit);
      if (this.hud.tryDeploy(hit.x, hit.z) && placement) this.deploymentIndicator.confirm(placement);
      return;
    }
    const placement = this.battle.orderMovement([...this.selectedUnits], this.playerTeam, hit);
    if (placement) {
      this.deploymentIndicator.confirm(placement);
      this.selectUnits([]);
    }
  }

  private selectInBox(start: PointerPosition | null, end: PointerPosition, complete: boolean): void {
    const active = this.started && !this.paused;
    this.canvas.classList.toggle('box-selecting', active && start !== null && !complete);
    const units = this.hud.updateSelectionBox(active ? start : null, end, complete);
    if (!active || !complete) return;
    this.hud.clearSelectedCard();
    this.selectUnits(units, units.length > 0);
    if (units.length && this.camera.touchBoxSelection) this.setTouchBoxSelection(false);
  }

  private setTouchBoxSelection(enabled: boolean): void {
    this.camera.setTouchBoxSelection(enabled);
    this.hud.setTouchBoxSelection(enabled);
  }

  private selectUnits(units: readonly Unit[], fromBox = false): void {
    this.selectedUnits.clear();
    for (const unit of units) this.selectedUnits.add(unit);
    this.selectionFromBox = fromBox && units.length > 0;
    this.hud.showSelectedUnits(this.selectedUnits);
  }

  private updateDeploymentIndicator(dt: number): void {
    let preview = null;
    if (this.started && !this.paused) {
      const card = this.hud.getSelectedCard();
      const pointer = this.deploymentPointer;
      if ([...this.selectedUnits].some((unit) => !unit.canReceiveOrders)) {
        this.selectUnits([...this.selectedUnits].filter((unit) => unit.canReceiveOrders), this.selectionFromBox);
      }
      if (pointer && (card || this.selectedUnits.size)) {
        const hit = this.camera.raycastToGround(pointer.x, pointer.y, this.canvas, this.battle.terrain);
        if (hit) {
          preview = card ? this.planCardPlacement(card, hit)
            : this.battle.planMovement([...this.selectedUnits], this.playerTeam, hit);
        }
      }
      this.deploymentIndicator.update(dt, preview, this.battle.terrain.heightAt);
    } else {
      this.deploymentIndicator.clear();
    }
    this.canvas.classList.toggle('deployment-preview', !!preview);
  }

  private startMatch(team: Team): void {
    gameplayStart();
    this.audio.unlock();
    this.audio.play('start');
    this.audio.startMusic(team);
    this.playerTeam = team;
    this.economy.reset(this.arena, this.startLevel);
    this.ai.reset(this.startLevel);
    this.battle.setMainBaseLevel(team, this.startLevel);
    this.battle.setMainBaseLevel(this.opponentTeam, this.startLevel);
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

    this.arena = arena;
    this.arenaOutline.scale.set(arena.width / ARENA_MAPS.small.width, 1, arena.depth / ARENA_MAPS.small.depth);
    this.updateArenaLighting();
    this.battle.reset(arena);
    this.refreshTerrain();
    this.economy.reset(arena);
    this.camera.faceTeam(this.playerTeam, arena);
    this.updateScore();
  }

  private refreshTerrain(): void {
    this.ground.mesh.geometry.dispose();
    this.ground.mesh.geometry = buildGroundGeometry(groundSize, this.battle.terrain);
    this.water.reset(this.battle.terrain.puddles);
    this.refreshArenaDecor();
  }

  private refreshArenaDecor(): void {
    this.scene.remove(this.decor);
    for (const part of this.decor.children) {
      if (part instanceof THREE.InstancedMesh) part.dispose();
    }
    this.decor = buildArenaDecor(this.arena, this.battle.towers, this.battle.terrain);
    this.scene.add(this.decor);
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
    gameplayStop();
    this.started = false;
    this.paused = false;
    this.inspectedTarget = null;
    this.setTouchBoxSelection(false);
    this.selectUnits([]);
    this.rain.reset();
    this.ground.setWetness(0);
    this.audio.stopMusic();
    this.deploymentIndicator.clear();
    this.battle.reset();
    this.refreshTerrain();
    this.sun.shadow.needsUpdate = true;
    this.economy.reset(this.arena);
    this.ai.reset();
    this.hud.resetToIntro();
    this.camera.faceTeam(this.playerTeam, this.arena);
    this.updateScore();
  }

  private onResize(): void {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w === 0 || h === 0) return;
    this.deploymentPointer = null;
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
    this.camera.update(dt);

    if (this.started && !this.paused) {
      const view = this.camera.camera;
      view.updateMatrixWorld();
      this.soundFrustum.setFromProjectionMatrix(this.soundProjection.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse));
      const opponent = this.opponentTeam;
      const rainIntensity = this.rain.update(dt, this.camera.focus, view.position.distanceTo(this.camera.focus));
      this.ground.setWetness(rainIntensity);
      this.water.update(dt, rainIntensity);
      this.economy.update(dt, this.battle.getElixirBonus(this.playerTeam));
      this.ai.update(
        dt, opponent, this.battle.getElixirBonus(opponent), this.arena,
        () => this.battle.getMinimapState(opponent),
        (card, { x, z }) => {
          const plan = this.battle.planDeployment(card.id, opponent, x, z);
          return plan ? { destination: plan.destination, entry: plan.order.entry, radius: plan.order.radius } : undefined;
        },
        (id, point, preview) => {
          const unit = this.battle.units.find((piece) => piece.id === id && piece.team === opponent && piece.canReceiveOrders);
          if (!unit) return;
          const placement = preview ? this.battle.planMovement([unit], opponent, point) : this.battle.orderMovement([unit], opponent, point);
          return placement?.destination;
        },
        this.rain.active,
      );
      this.battle.update(dt, this.rain.active);
      if (this.started) this.audio.updateWorldSounds(this.battle.visibleMissileFlights(this.inSoundViewport));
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
    this.hud.updateMinimapViewport();

    // 血条投影（暂停时也保持显示）
    const pointer = this.deploymentPointer;
    if (this.inspectedTarget && (!this.inspectedTarget.alive() || !this.inspectedTarget.mesh.visible)) this.inspectedTarget = null;
    const target = this.started && !this.paused
      ? pointer ? this.hud.pickTargetAt(pointer.x, pointer.y, this.battle.towers) : this.inspectedTarget
      : null;
    this.hud.showInspection(target);
    this.hud.updateProjected();
    this.renderer.render(this.scene, this.camera.camera);
  }
}
