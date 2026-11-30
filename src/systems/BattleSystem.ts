// ============ 战斗系统 ============
// 管理单位、旗帜、弹道、共享视野和胜负判定。

import * as THREE from 'three';
import {
  ArenaMap, Team, MatchResult, UnitStats, OCCUPY, BATTLE, ELIXIR, MAP_SCALE, getUnitDef,
} from '../config';
import { pieceDB } from '../data/PieceDatabase';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, inArena, overlaps } from '../core/Arena';
import { AttackTarget, Unit, UnitTarget } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Projectile } from '../entities/Projectile';
import { FogLayer, VisionCircle } from '../entities/FogLayer';
import { MainCampModel } from '../models/MainCampModel';
import { TownModel } from '../models/TownModel';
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

function siteLayout({ width, depth, townRows, townColumns }: ArenaMap) {
  const layout = [{ x: 0, z: -depth / 2 + 1.5 * MAP_SCALE, king: true }];
  const outerColumn = width / 2 - (3 * MAP_SCALE + width * 0.055);
  const horizontalLimit = outerColumn + MAP_SCALE;
  const frontRow = 4.1 * MAP_SCALE + depth * 0.025;
  const rowGap = (depth / 2 - 8 * MAP_SCALE - frontRow) / Math.max(1, townRows - 1);
  const columnGap = 2 * outerColumn / (townColumns - 1);
  const horizontalJitter = Math.min(4 * MAP_SCALE, columnGap * 0.25);
  for (let row = 0; row < townRows; row++) {
    for (let column = 0; column < townColumns; column++) {
      const columnX = -outerColumn + column * columnGap;
      const minX = Math.max(-horizontalLimit, columnX - horizontalJitter);
      const maxX = Math.min(horizontalLimit, columnX + horizontalJitter);
      const x = minX + Math.random() * (maxX - minX);
      const z = -frontRow - row * rowGap + (Math.random() - 0.5) * 2 * MAP_SCALE;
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
    const layout = siteLayout(this.arena);
    for (const team of ['ally', 'enemy'] as const) {
      for (const [index, { x, z, king }] of layout.entries()) {
        const mesh = king ? new MainCampModel(team) : new TownModel(team);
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
    this.updateTowers(dt);
    this.updateVisibility();
    this.updateTargets();
    const fightingSites = this.updateUnits(dt);
    if (this.updateOccupations(dt, fightingSites)) this.updateVisibility();
    if (this.finished) return;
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
      if (!t.alive() || !t.team) continue;
      addVision(t.team, t.pos, t.isMainFlag ? BATTLE.mainFlagVision : this.arena.townVision);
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

  /** 交火或争夺会清空当前阶段的计时，已经完成的归属转换保留。 */
  private updateOccupations(dt: number, fightingSites: ReadonlySet<Tower>): boolean {
    let ownerChanged = false;
    for (const tower of this.towers) {
      if (!tower.alive()) continue;
      if (fightingSites.has(tower)) {
        tower.resetOccupation();
        continue;
      }
      const adjacentUnits = this.units.filter(
        (u) => u.alive() && groundDistanceSquared(u.pos, tower.pos) <= tower.occupyRadius ** 2,
      );
      const attacker = adjacentUnits.find((u) => !u.isDeploying && u.team !== tower.team);
      if (!attacker || adjacentUnits.some((u) => u.team !== attacker.team)) {
        tower.resetOccupation();
        continue;
      }

      const transition = tower.advanceOccupation(attacker.team, dt);
      if (!transition) continue;
      ownerChanged = true;
      if (transition === 'neutralized') {
        this.events.emit('town-neutralized', tower);
        continue;
      }

      this.events.emit('flag-captured', tower);
      if (tower.isMainFlag) {
        this.finishMatch({ winner: attacker.team, reason: 'main-flag-captured' });
        break;
      }
      this.checkFlagVictory();
      if (this.finished) break;
    }
    return ownerChanged;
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

  /** 敌军必须比最近的可占领据点更近，方向偏好只用于选择推进的据点。 */
  private updateTargets(): void {
    for (const u of this.units) {
      if (!u.alive() || u.isDeploying) continue;
      const visible = this.visibleEnemies[u.team];

      let bestEnemy: Unit | null = null;
      let bestEnemyD = Infinity;
      for (const o of this.units) {
        if (o.team === u.team || !o.alive() || !visible.has(o.id)) continue;
        const d = groundDistanceSquared(u.pos, o.pos);
        if (d <= BATTLE.maxChase ** 2 && d < bestEnemyD) {
          bestEnemyD = d;
          bestEnemy = o;
        }
      }

      let rescue: Tower | null = null;
      let rescueD = Infinity;
      let nearestFlag: Tower | null = null;
      let nearestFlagD = Infinity;
      let sideFlag: Tower | null = null;
      let sideFlagD = Infinity;
      let townInRange: Tower | null = null;
      let townInRangeD = Infinity;
      let engagementTown: Tower | null = null;
      const wantSide = u.stats.moveDir;
      for (const t of this.towers) {
        if (!t.alive()) continue;
        const d = groundDistanceSquared(u.pos, t.pos);
        if (t.team === u.team) {
          if (t.occupyTeam && t.occupyTeam !== u.team && d < rescueD) {
            rescueD = d;
            rescue = t;
          }
          continue;
        }
        if (t.id === u.townEngagementId) engagementTown = t;
        if (!t.isMainFlag && d <= t.occupyRadius ** 2 && d < townInRangeD) {
          townInRange = t;
          townInRangeD = d;
        }
        if (d < nearestFlagD) {
          nearestFlagD = d;
          nearestFlag = t;
        }
        const onPreferredSide = (wantSide === 0 && t.pos.x < 0) || (wantSide === 1 && t.pos.x > 0);
        if (onPreferredSide && d < sideFlagD) {
          sideFlagD = d;
          sideFlag = t;
        }
      }

      const closerEnemy = bestEnemyD < nearestFlagD ? bestEnemy : null;
      const contestedTown = townInRange ?? engagementTown;
      if (contestedTown) {
        const nearbyEnemy = bestEnemyD < OCCUPY.townEngageDistance ** 2 ? closerEnemy : null;
        // 短程接敌可能跨出占领范围，保留原城镇以免在范围边缘反复切换目标。
        u.townEngagementId = nearbyEnemy || !townInRange ? contestedTown.id : null;
        u.target = this.toTarget(nearbyEnemy ?? contestedTown);
        continue;
      }
      u.townEngagementId = null;

      const flag = sideFlag ?? nearestFlag;
      const goal = closerEnemy ?? (bestEnemy ? flag : (rescue ?? flag));
      u.target = goal ? this.toTarget(goal) : null;
    }
  }

  private toTarget(o: Unit): AttackTarget;
  private toTarget(o: Unit | Tower): UnitTarget;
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
      pos: o.pos, radius: o.radius, occupyRadius: o.occupyRadius, isMainFlag: o.isMainFlag,
      getHitPosition: () => o.mesh.localToWorld(new THREE.Vector3(0, 0.50, 0)),
      alive: () => o.alive(),
    };
  }

  private readonly findAttackTarget = (shooter: Unit, allowOutsideRange: boolean): AttackTarget | null => {
    const priority = shooter.stats.attackPriority;
    const visible = this.visibleEnemies[shooter.team];
    const rangeSquared = shooter.stats.range ** 2;
    let nearest: Unit | null = null;
    let nearestDistance = Infinity;
    let preferred: Unit | null = null;
    let preferredDistance = Infinity;
    for (const unit of this.units) {
      if (unit.team === shooter.team || !unit.alive() || !visible.has(unit.id)) continue;
      const distance = groundDistanceSquared(shooter.pos, unit.pos);
      const inRange = distance <= rangeSquared;
      if (!inRange && !allowOutsideRange) continue;
      if (distance < nearestDistance) {
        nearest = unit;
        nearestDistance = distance;
      }
      if (inRange && priority && unit.stats.pieceType === priority && distance < preferredDistance) {
        preferred = unit;
        preferredDistance = distance;
      }
    }
    const aim = preferred ?? nearest;
    return aim && this.toTarget(aim);
  };

  private updateUnits(dt: number): ReadonlySet<Tower> {
    const sites = this.towers.filter((tower) => tower.alive());
    const obstacles: Footprint[] = [...this.units.filter((unit) => unit.alive()), ...sites];
    const fightingSites = new Set<Tower>();
    for (const u of this.units) {
      if (!u.alive()) continue;
      const engagement = u.update(dt, obstacles, this.findAttackTarget);
      u.mesh.position.set(u.pos.x, 0, u.pos.z);
      if (u.flying) u.mesh.position.y = 0.5 + Math.sin(performance.now() / 300) * 0.08;
      if (!engagement) continue;

      const { target, fired } = engagement;
      // 射程内持续交战也阻止占领计时，避免在两次开火之间积累进度。
      for (const site of sites) {
        const radiusSquared = site.occupyRadius ** 2;
        if (groundDistanceSquared(u.pos, site.pos) <= radiusSquared ||
          groundDistanceSquared(target.pos, site.pos) <= radiusSquared) {
          fightingSites.add(site);
        }
      }
      if (fired) this.showShot(u, target);
    }
    return fightingSites;
  }

  private showShot(shooter: Unit, target: AttackTarget): void {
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

  getElixirBonus(team: Team): number {
    let towns = 0;
    for (const tower of this.towers) {
      if (!tower.isMainFlag && tower.team === team && tower.alive()) towns++;
    }
    return towns * ELIXIR.bonusPerTown;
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
