// ============ 游戏主类：编排渲染、系统与输入 ============

import * as THREE from 'three';
import { ARENA, getUnitDef, reloadUnitDefs } from '../config';
import { EventBus } from './EventBus';
import { OrbitCamera } from './OrbitCamera';
import { BattleSystem } from '../systems/BattleSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { AISystem } from '../systems/AISystem';
import { HUD } from '../ui/HUD';
import { buildGround, buildTree, buildRock, buildBush, buildGridOverlay } from '../models/ModelFactory';
import { GRID } from './Grid';

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: OrbitCamera;
  private events = new EventBus();
  private battle: BattleSystem;
  private economy: EconomySystem;
  private ai: AISystem;
  private hud: HUD;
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

    // 场景与光照（背景淡绿，与棋盘一致）
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa5d6a7);
    this.scene.fog = new THREE.Fog(0xa5d6a7, 40, 70);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x8fd98f, 0.75);
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(10, 20, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 25;
    sun.shadow.camera.bottom = -25;
    this.scene.add(hemi, sun);

    // 相机
    this.camera = new OrbitCamera(canvas);

    // 地面
    const ground = buildGround(ARENA.width + 3, ARENA.depth + 3);
    this.scene.add(ground);

    // 交错格子线框（32×36 网格可视化）
    const overlay = buildGridOverlay(GRID.cols, GRID.rows);
    this.scene.add(overlay);

    // 装饰物（两侧树林）
    this.scatterDecor();

    // 系统
    this.battle = new BattleSystem(this.scene, this.events);
    this.economy = new EconomySystem(this.events);
    this.ai = new AISystem(this.events);

    // HUD
    this.hud = new HUD(
      document.getElementById('hud')!,
      this.events,
      this.camera.camera,
      (unitId, x, z) => {
        if (!this.started) return false;
        const cost = this.getUnitCost(unitId);
        if (!this.economy.canSpend(cost)) return false;
        // 仅负责部署校验与出兵；扣费由 HUD 的 spend-elixir 事件统一处理（避免重复扣费）
        return this.battle.deployUnit(unitId, 'ally', x, z);
      },
    );

    // 注册旗帜血条
    for (const t of this.battle.towers) this.hud.registerTowerLabel(t);

    // 事件接线
    this.events.on('spend-elixir', (cost: number) => this.economy.spend(cost));
    this.events.on('ai-deploy', (payload: { unitId: string; x: number; z: number }) => {
      const ok = this.battle.deployUnit(payload.unitId, 'enemy', payload.x, payload.z);
      if (ok) {
        const cost = getUnitDef('enemy', payload.unitId)?.cost ?? 0;
        this.events.emit('ai-deploy-success', cost);
      }
    });
    this.events.on('tower-destroyed', () => {
      const allyCount = this.battle.getTowerCount('ally');
      const enemyCount = this.battle.getTowerCount('enemy');
      this.hud.updateScore(allyCount, enemyCount);
    });
    this.events.on('game-over', () => {
      this.started = false;
    });
    this.events.on('game-start', () => {
      this.started = true;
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
      this.battle.reset();
      this.economy.reset();
      this.ai.reset();
      this.hud.resetToIntro();
      for (const t of this.battle.towers) this.hud.registerTowerLabel(t);
      this.started = true;
      this.paused = false;
      this.hud.hideIntroAndStart();
    });
    this.events.on('game-exit', () => {
      // 退出：停止对局并重置
      this.started = false;
      this.paused = false;
      this.battle.reset();
      this.economy.reset();
      this.ai.reset();
      this.hud.resetToIntro();
      // 重建旗帜后重新注册血条
      for (const t of this.battle.towers) this.hud.registerTowerLabel(t);
    });

    // 点击部署
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.started) return;
      if (e.button === 0 && this.hud.getSelectedCard()) {
        const hit = this.camera.raycastToGround(e.clientX, e.clientY, canvas);
        if (hit) this.hud.tryDeploy(hit.x, hit.z);
      }
    });

    // 窗口尺寸
    window.addEventListener('resize', () => this.onResize());
    this.onResize();

    // 开始循环
    this.renderer.setAnimationLoop(() => this.tick());
  }

  private getUnitCost(unitId: string): number {
    return getUnitDef('ally', unitId)?.cost ?? 0;
  }

  private scatterDecor(): void {
    const decors: Array<() => THREE.Group> = [buildTree, buildRock, buildBush];
    const positions: Array<[number, number]> = [];
    // 两侧树林区
    for (let i = 0; i < 20; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (ARENA.width / 2 - 1.2 - Math.random() * 2.4);
      const z = (Math.random() - 0.5) * ARENA.depth;
      positions.push([x, z]);
    }
    // 角落
    positions.push([-ARENA.width / 2 + 1.5, -ARENA.maxZ + 1.5]);
    positions.push([ARENA.width / 2 - 1.5, ARENA.maxZ - 1.5]);
    for (const [x, z] of positions) {
      const g = decors[Math.floor(Math.random() * decors.length)]();
      g.position.set(x, 0, z);
      const s = 0.8 + Math.random() * 0.6;
      g.scale.setScalar(s);
      g.rotation.y = Math.random() * Math.PI;
      this.scene.add(g);
    }
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
  }

  private tick(): void {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.update(aspect);

    if (this.started && !this.paused) {
      this.economy.update(dt);
      this.ai.update(dt);
      this.battle.update(dt);
    }

    // 血条投影（暂停时也保持显示）
    this.hud.updateProjected();
    this.renderer.render(this.scene, this.camera.camera);
  }
}
