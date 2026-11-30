// ============ 游戏主类：编排渲染、系统与输入 ============

import * as THREE from 'three';
import { ARENA_MAPS, MAP_SCALE, ArenaMap, Team, getArenaViewScale, getUnitDef, reloadUnitDefs } from '../config';
import { EventBus } from './EventBus';
import { OrbitCamera } from './OrbitCamera';
import { BattleSystem } from '../systems/BattleSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { AISystem } from '../systems/AISystem';
import { HUD } from '../ui/HUD';
import { CardArtwork } from '../ui/CardArtwork';
import { buildGround, buildTree, buildRock, buildBush, buildArenaOutline } from '../models/ModelFactory';

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: OrbitCamera;
  private readonly sun = new THREE.DirectionalLight(0xffffff, 1.4);
  private readonly arenaOutline = buildArenaOutline(ARENA_MAPS.small.width, ARENA_MAPS.small.depth);
  private readonly decor = new THREE.Group();
  private arena: ArenaMap = ARENA_MAPS.small;
  private events = new EventBus();
  private battle: BattleSystem;
  private economy: EconomySystem;
  private ai: AISystem;
  private hud: HUD;
  private playerTeam: Team = 'ally';
  private started = false;
  private paused = false;
  private clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // 渲染器
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 场景与光照
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x24383f);

    const hemi = new THREE.HemisphereLight(0xe0f0ff, 0x82917a, 0.90);
    const sun = this.sun;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.025;
    this.updateArenaLighting();
    this.scene.add(hemi, sun);

    // 相机
    this.camera = new OrbitCamera(canvas, (x, y) => this.deployAtScreenPoint(x, y));
    this.camera.faceTeam(this.playerTeam, this.arena);

    // 地面
    const ground = buildGround(400 * MAP_SCALE);
    this.scene.add(ground);

    this.scene.add(this.arenaOutline, this.decor);

    // 装饰物（两侧树林）
    this.scatterDecor();

    // 系统
    this.battle = new BattleSystem(this.scene, this.events, this.arena);
    this.economy = new EconomySystem(this.events);
    this.ai = new AISystem(this.events);

    // HUD
    this.hud = new HUD(
      document.getElementById('hud')!,
      this.events,
      this.camera.camera,
      new CardArtwork(this.renderer),
      (unitId, x, z) => {
        if (!this.started || this.paused) return false;
        const cost = getUnitDef(this.playerTeam, unitId)?.cost ?? 0;
        if (!this.economy.canSpend(cost)) return false;
        // 仅负责部署校验与出兵；扣费由 HUD 的 spend-elixir 事件统一处理（避免重复扣费）
        return this.battle.deployUnit(unitId, this.playerTeam, x, z);
      },
    );


    // 事件接线
    this.events.on('spend-elixir', (cost: number) => this.economy.spend(cost));
    this.events.on('ai-deploy', (payload: { unitId: string; x: number; z: number }) => {
      const team = this.opponentTeam;
      const ok = this.battle.deployUnit(payload.unitId, team, payload.x, payload.z);
      if (ok) {
        const cost = getUnitDef(team, payload.unitId)?.cost ?? 0;
        this.events.emit('ai-deploy-success', cost);
      }
    });
    const updateScore = () => this.updateScore();
    this.events.on('tower-destroyed', updateScore);
    this.events.on('town-neutralized', updateScore);
    this.events.on('town-captured', updateScore);
    this.updateScore();
    this.events.on('game-over', () => {
      this.started = false;
    });
    this.events.on('map-selected', (arena: ArenaMap) => this.selectMap(arena));
    this.events.on('game-start', (team: Team) => this.startMatch(team));
    this.events.on('view-center', () => this.camera.focusOn({ x: 0, z: 0 }));
    this.events.on('view-main-base', () => {
      const position = this.battle.getMainBasePosition(this.playerTeam);
      if (position) this.camera.focusOn(position);
    });
    this.events.on('editor-closed', () => {
      // 编辑器关闭：重载兵种数据并刷新手牌
      reloadUnitDefs();
      this.hud.reloadCards();
    });
    this.events.on('game-pause', (paused: boolean) => {
      this.paused = paused;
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

  private deployAtScreenPoint(x: number, y: number): void {
    if (!this.started || this.paused || !this.hud.getSelectedCard()) return;
    const hit = this.camera.raycastToGround(x, y, this.canvas);
    if (hit) this.hud.tryDeploy(hit.x, hit.z);
  }

  private startMatch(team: Team): void {
    this.playerTeam = team;
    this.battle.setPlayerTeam(team);
    this.camera.faceTeam(team, this.arena);
    this.hud.showBattle(team);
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
  }

  private updateScore(): void {
    this.hud.updateScore(this.battle.getTowerCount('ally'), this.battle.getTowerCount('enemy'));
  }

  private resetMatch(): void {
    this.started = false;
    this.paused = false;
    this.battle.reset();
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
    this.renderer.setSize(w, h, false);
    this.camera.resize(w / h);
  }

  private tick(): void {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.camera.update();

    if (this.started && !this.paused) {
      const opponent = this.opponentTeam;
      this.economy.update(dt, this.battle.getElixirBonus(this.playerTeam));
      this.ai.update(dt, opponent, this.battle.getElixirBonus(opponent), this.arena);
      this.battle.update(dt);
    }
    if (!this.paused) this.battle.animateEnvironment(dt);

    // 血条投影（暂停时也保持显示）
    this.hud.updateProjected();
    this.renderer.render(this.scene, this.camera.camera);
  }
}
