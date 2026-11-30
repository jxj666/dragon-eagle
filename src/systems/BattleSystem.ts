// ============ 战斗系统 ============
// 管理单位、旗帜、弹道、共享视野和胜负判定。

import * as THREE from 'three';
import {
  ArenaMap, Team, MatchResult, UnitStats, OCCUPY, BATTLE, getUnitDef,
} from '../config';
import { pieceDB } from '../data/PieceDatabase';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, inArena, overlaps } from '../core/Arena';
import { Unit, UnitTarget } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Projectile } from '../entities/Projectile';
import { FogLayer, VisionCircle } from '../entities/FogLayer';
import { FlagModel } from '../models/FlagModel';
import { buildUnitModel, MUZZLE_NAME } from '../models/UnitModels';
import { pieceFamily } from '../models/PieceDesign';
import { EventBus } from '../core/EventBus';

interface DeploymentOrder {
  team: Team;
  stats: UnitStats;
  radius: number;
  entry: GroundPoint;
  destination: GroundPoint;
}

function flagLayout({ width, depth, flagRows, flagColumns }: ArenaMap) {
  const layout = [{ x: 0, z: -depth / 2 + 1.5, king: true }];
  const sideMargin = 5;
  const rowSpacing = 6;
  const columnSpacing = (width - sideMargin * 2) / (flagColumns - 1);
  for (let row = 0; row < flagRows; row++) {
    const z = -depth / 8 - row * rowSpacing;
    for (let column = 0; column < flagColumns; column++) {
      const x = (column - (flagColumns - 1) / 2) * columnSpacing;
      layout.push({ x, z, king: false });
    }
  }
  return layout;
}

export class BattleSystem {
  units: Unit[] = [];
  towers: Tower[] = [];
  projectiles: Projectile[] = [];
  scene: THREE.Scene;
  events: EventBus;
  private readonly vision: Record<Team, VisionCircle[]> = { ally: [], enemy: [] };
  private readonly visibleEnemies: Record<Team, Set<string>> = { ally: new Set(), enemy: new Set() };
  private fog: FogLayer;
  private environmentTime = 0;
  private nextId = 1;
  private playerTeam: Team = 'ally';
  private finished = false;
  private readonly pendingDeployments: DeploymentOrder[] = [];

  constructor(scene: THREE.Scene, events: EventBus, private arena: ArenaMap) {
    this.scene = scene;
    this.events = events;
    this.fog = new FogLayer(scene, arena);
    this.buildArena();
    // 开局即刷新视野/迷雾（开始对局前也能正确显示迷雾范围）
    this.updateVisibility();
  }

  // ---------- 场景搭建 ----------
  private buildArena(): void {
    const layout = flagLayout(this.arena);
    for (const team of ['ally', 'enemy'] as const) {
      for (const [index, { x, z, king }] of layout.entries()) {
        const mesh = new FlagModel(king, team);
        mesh.faceViewer(this.playerTeam);
        const flagDef = pieceDB.get('building', king ? 'flag-king' : 'flag-small');
        const hp = (flagDef?.hp as number) ?? (king ? 1400 : 900);
        const pos = new THREE.Vector3(x, 0, team === 'ally' ? z : -z);
        const tower = new Tower(`${team}-${king ? 'king' : 'tower'}-${index}`, team, pos, mesh, hp, 0, 0, 1, king);
        this.towers.push(tower);
        mesh.position.copy(pos);
        mesh.wave(this.environmentTime);
        this.scene.add(mesh);
      }
    }
  }

  // ---------- 出兵 ----------
  deployUnit(unitId: string, team: Team, x: number, z: number): boolean {
    const stats = getUnitDef(team, unitId);
    if (this.finished || !stats || !inArena({ x, z }, this.arena)) return false;
    const radius = stats.scale * (pieceFamily(stats.model) === 'infantry' ? 0.35 : 0.68);
    const destination = clampToArena({ x, z }, radius, this.arena);
    if (this.towers.some((tower) => tower.alive() && overlaps(destination, radius, tower))) return false;
    const entry = { x: destination.x, z: (team === 'ally' ? -1 : 1) * (this.arena.depth / 2 - radius) };

    this.pendingDeployments.push({ team, stats, radius, entry, destination });
    this.enterQueuedUnits();
    return true;
  }

  private enterQueuedUnits(): void {
    let index = 0;
    while (index < this.pendingDeployments.length) {
      const order = this.pendingDeployments[index];
      if (this.units.some((unit) => unit.alive() && overlaps(order.entry, order.radius, unit))) {
        index++;
        continue;
      }
      this.pendingDeployments.splice(index, 1);
      this.spawnUnit(order);
    }
  }

  private spawnUnit({ team, stats, radius, entry, destination }: DeploymentOrder): void {
    const mesh = buildUnitModel(stats.model, team);
    mesh.scale.setScalar(stats.scale);
    const unit = new Unit(`u${this.nextId++}`, team, stats, radius, mesh, entry, destination, this.arena);
    mesh.position.copy(unit.pos);
    this.scene.add(mesh);
    this.units.push(unit);
    // 敌方单位在迷雾外暂不显示（下一帧视野更新会处理，这里先按视野隐藏）
    mesh.visible = team === this.playerTeam || this.inVision(this.playerTeam, entry);
    this.events.emit('unit-spawned', unit);
  }

  setPlayerTeam(team: Team): void {
    this.playerTeam = team;
    for (const tower of this.towers) tower.mesh.faceViewer(team);
    this.updateVisibility();
  }

  private inVision(team: Team, point: GroundPoint): boolean {
    return this.vision[team].some((circle) => groundDistanceSquared(circle, point) <= circle.radius ** 2);
  }

  animateEnvironment(dt: number): void {
    this.environmentTime += dt;
    this.fog.animate(dt);
    for (const tower of this.towers) tower.mesh.wave(this.environmentTime);
    this.updateProjectiles(dt);
  }

  // ---------- 更新 ----------
  update(dt: number): void {
    if (this.finished) return;
    // 统一推进保护计时，保证被攻击时的结果与单位更新顺序无关。
    for (const unit of this.units) unit.advanceSpawnProtection(dt);
    this.updateVisibility();
    this.updateTowers(dt);
    this.updateOccupations(dt);
    if (this.finished) return;
    this.updateTargets();
    this.updateUnits(dt);
    this.cleanupDead();
    if (!this.finished) this.enterQueuedUnits();
  }

  /**
   * 视野/迷雾：
   * - 每一方共享己方棋子和旗帜的圆形视野
   * - 对手单位在玩家视野外时隐藏
   * - 迷雾层渲染玩家方视野
   */
  private updateVisibility(): void {
    this.vision.ally.length = 0;
    this.vision.enemy.length = 0;
    this.visibleEnemies.ally.clear();
    this.visibleEnemies.enemy.clear();
    const maxVisionRange = Math.hypot(this.arena.width, this.arena.depth);
    const addVision = (team: Team, { x, z }: GroundPoint, range: number) => {
      this.vision[team].push({ x, z, radius: Math.min(range, maxVisionRange) });
    };
    for (const t of this.towers) {
      if (!t.alive()) continue;
      addVision(t.team, t.pos, BATTLE.flagVision);
    }
    for (const u of this.units) {
      if (!u.alive()) continue;
      addVision(u.team, u.pos, u.stats.visionRange);
    }
    // 迷雾渲染（玩家方视野）
    this.fog.update(this.vision[this.playerTeam]);
    // 敌方棋子在玩家视野外隐藏（迷雾中不可见）
    for (const u of this.units) {
      const observer = u.team === 'ally' ? 'enemy' : 'ally';
      const visible = this.inVision(observer, u.pos);
      if (visible) this.visibleEnemies[observer].add(u.id);
      u.mesh.visible = u.team === this.playerTeam || visible;
    }
    // 旗帜始终隐约可见（透过半透明迷雾），仅记录是否在视野内（用于血条）
    for (const t of this.towers) {
      t.mesh.visible = true;
      t.inVision = t.team === this.playerTeam || this.inVision(this.playerTeam, t.pos);
    }
  }

  /**
   * 占领判定：进攻方棋子进入旗帜范围且没有防守棋子时推进占领。
   * - 10s：旗面变灰
   * - 20s：旗帜归占领方所有（变阵营色）
   * - 占领期间出现对手方棋子 → 打断，计时归零
   */
  private updateOccupations(dt: number): void {
    for (const tower of this.towers) {
      if (!tower.alive()) continue;
      const adjacentUnits = this.units.filter(
        (u) => u.alive() && groundDistanceSquared(u.pos, tower.pos) <= OCCUPY.radius ** 2,
      );
      const defenders = adjacentUnits.filter((u) => u.team === tower.team);
      const attackers = adjacentUnits.filter((u) => u.team !== tower.team && !u.isDeploying);

      if (defenders.length === 0 && attackers.length > 0) {
        const attackerTeam = attackers[0].team;
        if (tower.occupyTeam !== attackerTeam) {
          tower.occupyTeam = attackerTeam;
          tower.occupyProgress = 0;
        }
        tower.occupyProgress += dt;

        if (tower.occupyProgress >= OCCUPY.grayTime && tower.visualState !== 'gray') {
          tower.visualState = 'gray';
          tower.mesh.setCloth(tower.team, true);
        }

        if (tower.occupyProgress >= OCCUPY.totalTime) {
          tower.team = attackerTeam;
          tower.occupyTeam = null;
          tower.occupyProgress = 0;
          tower.visualState = 'own';
          tower.mesh.setCloth(attackerTeam, false);
          this.events.emit('flag-captured', tower);
          if (tower.isMainFlag) {
            this.finishMatch({ winner: attackerTeam, reason: 'main-flag-captured' });
            return;
          }
          this.checkFlagVictory();
          if (this.finished) return;
        }
      } else {
        if (tower.occupyTeam !== null) {
          tower.occupyTeam = null;
          tower.occupyProgress = 0;
        }
        if (tower.visualState === 'gray') {
          tower.visualState = 'own';
          tower.mesh.setCloth(tower.team, false);
        }
      }
    }
  }

  /** 一方失去所有旗帜时结束对局。 */
  private checkFlagVictory(): void {
    const allyFlags = this.getTowerCount('ally');
    const enemyFlags = this.getTowerCount('enemy');
    if (allyFlags === 0 && enemyFlags > 0) {
      this.finishMatch({ winner: 'enemy', reason: 'flags-lost' });
    } else if (enemyFlags === 0 && allyFlags > 0) {
      this.finishMatch({ winner: 'ally', reason: 'flags-lost' });
    }
  }

  private finishMatch(result: MatchResult): void {
    if (this.finished) return;
    this.finished = true;
    this.events.emit('game-over', result);
  }

  private updateTowers(dt: number): void {
    for (const tower of this.towers) {
      if (!tower.alive()) continue;
      tower.update(dt);
    }
  }

  /**
   * 目标选择：
   * 移动依次考虑最近的可追击敌人、需要支援的己方旗帜和敌旗。
   */
  private updateTargets(): void {
    for (const u of this.units) {
      if (!u.alive() || u.isDeploying) continue;
      const visible = this.visibleEnemies[u.team];

      // 1. 视野内的敌方单位（优先消灭附近敌人）
      let bestEnemy: UnitTarget | null = null;
      let bestEnemyD = Infinity;
      for (const o of this.units) {
        if (o === u || !o.alive() || o.team === u.team) continue;
        if (!visible.has(o.id)) continue;
        const d = groundDistanceSquared(u.pos, o.pos);
        if (d <= BATTLE.maxChase ** 2 && d < bestEnemyD) {
          bestEnemyD = d;
          bestEnemy = this.toTarget(o);
        }
      }
      if (bestEnemy) {
        u.target = bestEnemy;
        continue;
      }

      // 2. 灰旗夺回：己方旗帜正在被敌方占领 → 前往最近的这面
      let rescue: UnitTarget | null = null;
      let rescueD = Infinity;
      for (const t of this.towers) {
        if (!t.alive() || t.team !== u.team) continue;
        if (t.occupyTeam && t.occupyTeam !== u.team) {
          const d = groundDistanceSquared(u.pos, t.pos);
          if (d < rescueD) {
            rescueD = d;
            rescue = this.toTarget(t);
          }
        }
      }
      if (rescue) {
        u.target = rescue;
        continue;
      }

      // 3. 最近的敌方旗帜（含正在被占领的敌方灰旗）
      //    按「移动」属性偏好选择左侧(0) / 右侧(1) 的旗帜；该侧无旗时回退全局最近
      const wantSide = u.stats.moveDir;
      const sideOk = (t: Tower): boolean => {
        if (wantSide !== 0 && wantSide !== 1) return true;
        return wantSide === 0 ? t.pos.x < 0 : t.pos.x > 0;
      };
      let nearestFlag: UnitTarget | null = null;
      let nearestD = Infinity;
      let sideFlag: UnitTarget | null = null;
      let sideD = Infinity;
      for (const t of this.towers) {
        if (!t.alive() || t.team === u.team) continue;
        const d = groundDistanceSquared(u.pos, t.pos);
        if (d < nearestD) {
          nearestD = d;
          nearestFlag = this.toTarget(t);
        }
        if (sideOk(t) && d < sideD) {
          sideD = d;
          sideFlag = this.toTarget(t);
        }
      }
      u.target = sideFlag ?? nearestFlag;
    }
  }

  private toTarget(o: Unit | Tower): UnitTarget {
    if (o instanceof Unit) {
      return {
        id: o.id, kind: 'unit', team: o.team,
        armor: o.stats.armor,
        takeDamage: (damage) => o.takeDamage(damage),
        pos: o.pos, radius: o.radius,
        getHitPosition: () => o.mesh.localToWorld(new THREE.Vector3(0, 0.50, 0)),
        alive: () => o.alive(),
      };
    }
    return {
      id: o.id, kind: 'building', team: o.team,
      armor: 0, // 旗帜无装甲
      takeDamage: (damage) => { o.hp -= damage; },
      pos: o.pos, radius: o.radius,
      getHitPosition: () => o.mesh.localToWorld(new THREE.Vector3(0, 0.50, 0)),
      alive: () => o.alive(),
    };
  }

  private readonly findPreferredTarget = (shooter: Unit): UnitTarget | null => {
    const priority = shooter.stats.attackPriority;
    if (!priority) return null;

    const visible = this.visibleEnemies[shooter.team];
    let nearest: Unit | null = null;
    let nearestDistance = Infinity;
    for (const unit of this.units) {
      if (unit.team === shooter.team || !unit.alive() || unit.stats.pieceType !== priority || !visible.has(unit.id)) continue;
      const distance = groundDistanceSquared(shooter.pos, unit.pos);
      if (distance <= shooter.stats.range ** 2 && distance < nearestDistance) {
        nearest = unit;
        nearestDistance = distance;
      }
    }
    return nearest && this.toTarget(nearest);
  };

  private updateUnits(dt: number): void {
    const obstacles: Footprint[] = [...this.units, ...this.towers].filter((piece) => piece.alive());
    for (const u of this.units) {
      if (!u.alive()) continue;
      const target = u.update(dt, obstacles, this.findPreferredTarget);
      u.mesh.position.set(u.pos.x, 0, u.pos.z);
      if (u.flying) u.mesh.position.y = 0.5 + Math.sin(performance.now() / 300) * 0.08;
      if (target) this.showShot(u, target);
    }
  }

  private showShot(shooter: Unit, target: UnitTarget): void {
    // 雾外单位不会通过枪口闪光或命中特效暴露位置。
    if (!shooter.mesh.visible || (target.team !== this.playerTeam && !this.visibleEnemies[this.playerTeam].has(target.id))) return;
    const muzzle = shooter.mesh.getObjectByName(MUZZLE_NAME);
    if (!muzzle) return;

    const origin = shooter.mesh.position;
    const from = muzzle.getWorldPosition(new THREE.Vector3());
    const to = target.getHitPosition();
    const aim = new THREE.Vector3(to.x - origin.x, 0, to.z - origin.z);
    const barrel = new THREE.Vector3(from.x - origin.x, 0, from.z - origin.z);
    const reach = barrel.dot(aim);
    const limit = aim.lengthSq() * 0.84;
    // 近距离交火时收短弹道起点，避免炮弹向后飞。
    if (reach > limit) {
      from.x = origin.x + barrel.x * limit / reach;
      from.z = origin.z + barrel.z * limit / reach;
    }

    const shot = new Projectile(from, to, pieceFamily(shooter.stats.model));
    this.projectiles.push(shot);
    this.scene.add(shot.mesh);
  }

  private updateProjectiles(dt: number): void {
    if (this.projectiles.length === 0) return;
    this.projectiles = this.projectiles.filter((shot) => {
      if (!shot.update(dt)) return true;
      this.removeProjectile(shot);
      return false;
    });
  }

  private removeProjectile(shot: Projectile): void {
    this.scene.remove(shot.mesh);
    shot.dispose();
  }

  private cleanupDead(): void {
    // 移除死亡单位
    const deadUnits = this.units.filter((u) => !u.alive());
    for (const u of deadUnits) {
      this.scene.remove(u.mesh);
      this.events.emit('unit-dead', u);
    }
    this.units = this.units.filter((u) => u.alive());

    // 移除被摧毁的旗帜
    const deadTowers = this.towers.filter((t) => !t.alive());
    for (const t of deadTowers) {
      if (!t.destroyed) {
        t.destroy();
        this.events.emit('tower-destroyed', t);
      }
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = this.towers.filter((t) => t.alive());
    if (deadTowers.length > 0) this.checkFlagVictory();
  }

  getTowerCount(team: Team): number {
    return this.towers.filter((tower) => tower.team === team && tower.alive()).length;
  }

  getSmallFlagCount(team: Team): number {
    return this.towers.filter((tower) => !tower.isMainFlag && tower.team === team && tower.alive()).length;
  }

  /** 重置对局：清空单位/弹道并重建旗帜 */
  reset(arena = this.arena): void {
    this.finished = false;
    for (const u of this.units) this.scene.remove(u.mesh);
    this.units = [];
    for (const t of this.towers) {
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = [];
    for (const shot of this.projectiles) this.removeProjectile(shot);
    this.projectiles = [];
    this.pendingDeployments.length = 0;
    this.nextId = 1;
    if (arena !== this.arena) {
      this.arena = arena;
      this.fog.resize(arena);
    }
    this.buildArena();
    this.updateVisibility();
  }
}
