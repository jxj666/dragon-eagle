// ============ 战斗系统（格子制） ============
// 管理单位、旗帜、弹道；处理格子占用、视野迷雾、寻敌、破甲伤害、占领与胜负判定。

import * as THREE from 'three';
import {
  Team, OCCUPY, BATTLE, getUnitDef,
} from '../config';
import { pieceDB } from '../data/PieceDatabase';
import {
  Grid, GRID, Cell, cellCenter, cellKey, worldToCell, inBounds, neighborsOf, cellEqual,
} from '../core/Grid';
import { Unit, UnitTarget } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Projectile } from '../entities/Projectile';
import { FogLayer } from '../entities/FogLayer';
import { FlagModel } from '../models/FlagModel';
import { buildUnitModel } from '../models/UnitModels';
import { EventBus } from '../core/EventBus';

const DEPLOY_RADIUS = 3;

/** 塔的世界坐标（格子中心）：每方 1 主塔 + 6 副塔 */
function towerCells(): Array<{ cell: Cell; king: boolean; team: Team }> {
  // 交错网格奇数行右移 0.5：col 15 在奇数行 x=0（居中），偶数行 x=-0.5
  const ally: Array<{ col: number; row: number; king: boolean }> = [
    // 主塔（后方中央，col 15 row 1 → x=0 居中）
    { col: 15, row: 1, king: true },
    // 副塔前排（row 13 → z ≈ -4.5）：左中右
    { col: 5, row: 13, king: false },
    { col: 15, row: 13, king: false },
    { col: 26, row: 13, king: false },
    // 副塔后排（row 7 → z ≈ -10.5）：左中右（错开一列）
    { col: 3, row: 7, king: false },
    { col: 15, row: 7, king: false },
    { col: 28, row: 7, king: false },
  ];
  const enemy = ally.map((t) => ({ col: t.col, row: GRID.rows - 1 - t.row, king: t.king }));
  return [
    ...ally.map((t) => ({ cell: { col: t.col, row: t.row }, king: t.king, team: 'ally' as Team })),
    ...enemy.map((t) => ({ cell: { col: t.col, row: t.row }, king: t.king, team: 'enemy' as Team })),
  ];
}

export class BattleSystem {
  units: Unit[] = [];
  towers: Tower[] = [];
  projectiles: Projectile[] = [];
  scene: THREE.Scene;
  events: EventBus;
  grid: Grid = new Grid();
  /** 己方（龙方）共享视野格子 */
  visibleAlly = new Set<string>();
  /** 敌方（鹰方）共享视野格子 */
  visibleEnemy = new Set<string>();
  private fog: FogLayer;
  private environmentTime = 0;
  private nextId = 1;
  private playerTeam: Team = 'ally';
  private readonly deployCache = new Map<Team, { version: number; cells: Map<string, Cell> }>();

  constructor(scene: THREE.Scene, events: EventBus) {
    this.scene = scene;
    this.events = events;
    this.fog = new FogLayer(scene);
    this.buildArena();
    // 开局即刷新视野/迷雾（开始对局前也能正确显示迷雾范围）
    this.updateVisibility();
  }

  // ---------- 场景搭建 ----------
  private buildArena(): void {
    for (const t of towerCells()) {
      const mesh = new FlagModel(t.king, t.team);
      mesh.faceViewer(this.playerTeam);
      // 旗帜参数从数据库读取（可扩展维护）
      const flagDef = pieceDB.get('building', t.king ? 'flag-king' : 'flag-small');
      const hp = (flagDef?.hp as number) ?? (t.king ? 1400 : 900);
      const tower = new Tower(
        `${t.team}-${t.king ? 'king' : 'tower'}-${t.cell.col}-${t.cell.row}`,
        t.team,
        t.cell,
        mesh,
        hp,
        0,
        0,
        1.0,
      );
      this.towers.push(tower);
      mesh.position.copy(tower.pos);
      mesh.wave(this.environmentTime);
      this.scene.add(mesh);
      this.grid.occupy(t.cell, tower.id); // 旗帜占据格子
    }
  }

  // ---------- 出兵 ----------
  /** 部署单位：x/z 为世界坐标，自动换算为格子并做占用/己方 3 圈检查 */
  deployUnit(unitId: string, team: Team, x: number, z: number): boolean {
    return this.deployAt(unitId, team, worldToCell(x, z));
  }

  /** 部署到指定格子 */
  deployAt(unitId: string, team: Team, cell: Cell): boolean {
    const stats = getUnitDef(team, unitId);
    if (!stats || !this.getDeployableCells(team).has(cellKey(cell))) return false;

    const mesh = buildUnitModel(stats.model, team);
    mesh.scale.setScalar(stats.scale);
    const unit = new Unit(`u${this.nextId++}`, team, stats, cell, mesh, this.grid);
    this.grid.occupy(cell, unit.id);
    mesh.position.copy(unit.pos);
    this.scene.add(mesh);
    this.units.push(unit);
    // 敌方单位在迷雾外暂不显示（下一帧视野更新会处理，这里先按视野隐藏）
    mesh.visible = team === this.playerTeam || this.visionFor(this.playerTeam).has(cellKey(cell));
    this.events.emit('unit-spawned', unit);
    return true;
  }

  /** 部署判定与格子显示共享可部署空格，棋子移动或旗帜易主时重新计算。 */
  getDeployableCells(team: Team): ReadonlyMap<string, Cell> {
    const cached = this.deployCache.get(team);
    if (cached?.version === this.grid.version) return cached.cells;

    const cells = new Map<string, Cell>();
    for (const piece of [...this.towers, ...this.units]) {
      if (piece.team !== team || !piece.alive()) continue;
      const origin = piece.cell;
      for (let row = origin.row - DEPLOY_RADIUS; row <= origin.row + DEPLOY_RADIUS; row++) {
        for (let col = origin.col - DEPLOY_RADIUS; col <= origin.col + DEPLOY_RADIUS; col++) {
          const cell = { col, row };
          if (inBounds(cell) && !this.grid.isOccupied(cell) && this.cellDist(origin, cell) <= DEPLOY_RADIUS) {
            cells.set(cellKey(cell), cell);
          }
        }
      }
    }
    this.deployCache.set(team, { version: this.grid.version, cells });
    return cells;
  }

  setPlayerTeam(team: Team): void {
    this.playerTeam = team;
    for (const tower of this.towers) tower.mesh.faceViewer(team);
    this.updateVisibility();
  }

  private visionFor(team: Team): Set<string> {
    return team === 'ally' ? this.visibleAlly : this.visibleEnemy;
  }

  animateEnvironment(dt: number): void {
    this.environmentTime += dt;
    this.fog.animate(dt);
    for (const tower of this.towers) tower.mesh.wave(this.environmentTime);
  }

  // ---------- 更新 ----------
  update(dt: number): void {
    this.updateVisibility();
    this.updateTowers(dt);
    this.updateOccupations(dt);
    this.updateTargets();
    this.updateUnits(dt);
    this.updateProjectiles(dt);
    this.cleanupDead();
  }

  /**
   * 视野/迷雾：
   * - 己方共享视野 = 所有己方棋子视野 + 己方旗帜视野（5 格）的并集
   * - 对手单位在玩家视野外时隐藏
   * - 迷雾层渲染玩家方视野
   */
  private updateVisibility(): void {
    this.visibleAlly.clear();
    this.visibleEnemy.clear();
    const addVision = (set: Set<string>, c: Cell, r: number) => {
      const rr = Math.max(1, Math.ceil(r));
      for (let dr = -rr; dr <= rr; dr++) {
        for (let dc = -rr; dc <= rr; dc++) {
          const cell = { col: c.col + dc, row: c.row + dr };
          if (inBounds(cell) && this.cellDist(c, cell) <= r) set.add(cellKey(cell));
        }
      }
    };
    for (const t of this.towers) {
      if (!t.alive()) continue;
      addVision(this.visionFor(t.team), t.cell, BATTLE.flagVision);
    }
    for (const u of this.units) {
      if (!u.alive()) continue;
      addVision(this.visionFor(u.team), u.cell, u.stats.visionRange);
    }
    // 迷雾渲染（玩家方视野）
    const visible = this.visionFor(this.playerTeam);
    this.fog.update(visible);
    // 敌方棋子在玩家视野外隐藏（迷雾中不可见）
    for (const u of this.units) {
      u.mesh.visible = u.team === this.playerTeam || visible.has(cellKey(u.cell));
    }
    // 旗帜始终隐约可见（透过半透明迷雾），仅记录是否在视野内（用于血条）
    for (const t of this.towers) {
      t.mesh.visible = true;
      t.inVision = t.team === this.playerTeam || visible.has(cellKey(t.cell));
    }
  }

  /**
   * 占领判定：棋子站在旗帜邻近格且没有对手方棋子时推进占领。
   * - 10s：旗面变灰
   * - 20s：旗帜归占领方所有（变阵营色）
   * - 占领期间出现对手方棋子 → 打断，计时归零
   */
  private updateOccupations(dt: number): void {
    for (const tower of this.towers) {
      if (!tower.alive()) continue;
      const near = neighborsOf(tower.cell);
      const adjacentUnits = this.units.filter(
        (u) => u.alive() && near.some((n) => cellEqual(n, u.cell)),
      );
      const defenders = adjacentUnits.filter((u) => u.team === tower.team);
      const attackers = adjacentUnits.filter((u) => u.team !== tower.team);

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
          this.deployCache.clear();
          tower.occupyTeam = null;
          tower.occupyProgress = 0;
          tower.visualState = 'own';
          tower.mesh.setCloth(attackerTeam, false);
          this.events.emit('flag-captured', tower);
          this.checkFlagVictory();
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

  /** 占领制胜利判定：某方占领全部旗帜（所有旗帜归同一方）即游戏结束。 */
  private checkFlagVictory(): void {
    const allyFlags = this.getTowerCount('ally');
    const enemyFlags = this.getTowerCount('enemy');
    if (allyFlags === 0 && enemyFlags > 0) {
      this.events.emit('game-over', 'enemy');
    } else if (enemyFlags === 0 && allyFlags > 0) {
      this.events.emit('game-over', 'ally');
    }
  }

  private updateTowers(dt: number): void {
    for (const tower of this.towers) {
      if (!tower.alive()) continue;
      tower.update(dt);
    }
  }

  private cellDist(a: Cell, b: Cell): number {
    const pa = cellCenter(a.col, a.row);
    const pb = cellCenter(b.col, b.row);
    return Math.sqrt((pa.x - pb.x) ** 2 + (pa.z - pb.z) ** 2);
  }

  /**
   * 目标选择：
   * 1. 己方视野内、且距离 ≤ 最大追击距离（10）的敌方单位 → 优先攻击最近者
   * 2. 否则视野内最近的敌方旗帜（≤ 10）
   * 3. 否则最近的敌方旗帜（作为推进方向，进入视野后再交战）
   */
  private updateTargets(): void {
    for (const u of this.units) {
      if (!u.alive()) continue;
      const set = this.visionFor(u.team);

      // 1. 视野内的敌方单位（优先消灭附近敌人）
      let bestEnemy: UnitTarget | null = null;
      let bestEnemyD = Infinity;
      for (const o of this.units) {
        if (o === u || !o.alive() || o.team === u.team) continue;
        if (!set.has(cellKey(o.cell))) continue; // 视野外不可见
        const d = this.cellDist(u.cell, o.cell);
        if (d <= BATTLE.maxChase && d < bestEnemyD) {
          bestEnemyD = d;
          bestEnemy = this.toTarget(o);
        }
      }
      if (bestEnemy) {
        u.setTarget(bestEnemy);
        continue;
      }

      // 2. 灰旗夺回：己方旗帜正在被敌方占领 → 前往最近的这面
      let rescue: UnitTarget | null = null;
      let rescueD = Infinity;
      for (const t of this.towers) {
        if (!t.alive() || t.team !== u.team) continue;
        if (t.occupyTeam && t.occupyTeam !== u.team) {
          const d = this.cellDist(u.cell, t.cell);
          if (d < rescueD) {
            rescueD = d;
            rescue = this.toTarget(t);
          }
        }
      }
      if (rescue) {
        u.setTarget(rescue);
        continue;
      }

      // 3. 最近的敌方旗帜（含正在被占领的敌方灰旗）
      //    按「移动」属性偏好选择左侧(0) / 右侧(1) 的旗帜；该侧无旗时回退全局最近
      const wantSide = u.stats.moveDir;
      const sideOk = (t: Tower): boolean => {
        if (wantSide !== 0 && wantSide !== 1) return true;
        const x = cellCenter(t.cell.col, t.cell.row).x;
        return wantSide === 0 ? x < 0 : x > 0;
      };
      let nearestFlag: UnitTarget | null = null;
      let nearestD = Infinity;
      let sideFlag: UnitTarget | null = null;
      let sideD = Infinity;
      for (const t of this.towers) {
        if (!t.alive() || t.team === u.team) continue;
        const d = this.cellDist(u.cell, t.cell);
        if (d < nearestD) {
          nearestD = d;
          nearestFlag = this.toTarget(t);
        }
        if (sideOk(t) && d < sideD) {
          sideD = d;
          sideFlag = this.toTarget(t);
        }
      }
      u.setTarget(sideFlag ?? nearestFlag);
    }
  }

  private toTarget(o: Unit | Tower): UnitTarget {
    if (o instanceof Unit) {
      return {
        id: o.id, kind: 'unit', team: o.team,
        // 用 getter/setter 引用原单位血量（避免值拷贝导致攻击无效）
        get hp() { return o.hp; },
        set hp(v: number) { o.hp = v; },
        armor: o.stats.armor,
        getCell: () => o.getCell(), alive: () => o.alive(),
      };
    }
    return {
      id: o.id, kind: 'building', team: o.team,
      // 用 getter/setter 引用原旗帜血量
      get hp() { return o.hp; },
      set hp(v: number) { o.hp = v; },
      armor: 0, // 旗帜无装甲
      getCell: () => o.getCell(), alive: () => o.alive(),
    };
  }

  private updateUnits(dt: number): void {
    for (const u of this.units) {
      if (!u.alive()) continue;
      u.update(dt);
      u.mesh.position.set(u.pos.x, 0, u.pos.z);
      if (u.flying) u.mesh.position.y = 0.5 + Math.sin(performance.now() / 300) * 0.08;
    }
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      const done = p.update(dt);
      if (done) this.applyHit(p);
    }
  }

  private applyHit(p: Projectile): void {
    const unit = this.units.find((u) => u.id === p.getTargetId());
    const tower = this.towers.find((t) => t.id === p.getTargetId());
    if (unit && unit.alive()) unit.hp -= p.applyDamage();
    if (tower && tower.alive()) tower.hp -= p.applyDamage();
    this.scene.remove(p.mesh!);
    p.mesh = null;
  }

  private cleanupDead(): void {
    // 死亡单位：释放格子
    const deadUnits = this.units.filter((u) => !u.alive());
    for (const u of deadUnits) {
      this.grid.release(u.cell);
      this.scene.remove(u.mesh);
      this.events.emit('unit-dead', u);
    }
    this.units = this.units.filter((u) => u.alive());

    // 被摧毁的旗帜：释放格子
    const deadTowers = this.towers.filter((t) => !t.alive());
    for (const t of deadTowers) {
      if (!t.destroyed) {
        t.destroy();
        this.grid.release(t.cell);
        this.events.emit('tower-destroyed', t);
      }
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = this.towers.filter((t) => t.alive());
    if (deadTowers.length > 0) this.checkFlagVictory();

    this.projectiles = this.projectiles.filter((p) => p.mesh !== null);
  }

  getTowerCount(team: Team): number {
    return this.towers.filter((tower) => tower.team === team && tower.alive()).length;
  }

  /** 重置对局：清空单位/弹道并重建旗帜 */
  reset(): void {
    for (const u of this.units) this.scene.remove(u.mesh);
    this.units = [];
    for (const t of this.towers) {
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = [];
    for (const p of this.projectiles) {
      if (p.mesh) this.scene.remove(p.mesh);
    }
    this.projectiles = [];
    this.grid = new Grid();
    this.deployCache.clear();
    this.nextId = 1;
    this.visibleAlly.clear();
    this.visibleEnemy.clear();
    this.buildArena();
    this.updateVisibility();
  }
}
