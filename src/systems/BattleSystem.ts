// ============ 战斗系统 ============
// 作者 靳小健 228322991@qq.com
// 管理单位、据点、弹道、共享视野和胜负判定。

import * as THREE from 'three';
import {
  ArenaMap, Team, MatchResult, UnitStats, OCCUPY, BATTLE, ELIXIR, MAIN_BASE_HP, MAP_SCALE, getUnitDef,
  TOWN_COVER_RADIUS, TOWN_MIN_SPACING, TOWN_VISION_RADIUS,
} from '../config';
import { EffectCardDef, getEffectCard, missileInterceptRates, MISSILE_BLAST_DIAMETER } from '../data/EffectCards';
import { pieceDB } from '../data/PieceDatabase';
import { clampToArena, Footprint, GroundPoint, groundDistanceSquared, inArena, overlaps } from '../core/Arena';
import { ArenaTerrain } from '../core/ArenaTerrain';
import { AttackTarget, Unit } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Projectile } from '../entities/Projectile';
import { MissileStrike } from '../entities/MissileStrike';
import { CargoParachute } from '../entities/CargoParachute';
import { Wreckage } from '../entities/Wreckage';
import { FogLayer, VisionCircle } from '../entities/FogLayer';
import { MainCampModel } from '../models/MainCampModel';
import { TownModel } from '../models/TownModel';
import { townLandmarks } from '../models/TownLandmarks';
import { buildUnitModel, MAIN_ROTOR_NAME, MUZZLE_NAME, TAIL_ROTOR_NAME } from '../models/UnitModels';
import { InfantryMotion } from '../models/InfantryMotion';
import { airliftCarrier, aircraftPatrolRadius, BATTLE_MODEL_SCALE, detectionMultiplier, INFANTRY_MODEL_SCALE, isAmphibiousDesign, pieceFamily, pieceWeapon, TRANSPORT_FLIGHT_SPEED } from '../models/PieceDesign';
import { EventBus } from '../core/EventBus';
import type { MinimapState } from '../ui/Minimap';

export interface BattleMapState extends MinimapState {
  readonly sites: ReadonlyArray<MinimapState['sites'][number] & {
    id: string;
    radius: number;
    occupyRadius: number;
    hp: number;
  }>;
  readonly units: ReadonlyArray<MinimapState['units'][number] & {
    id: string;
    returning: boolean;
    counterattacking: boolean;
    deployed: boolean;
    flying: boolean;
    altitude: number;
    radius: number;
    hp: number;
    damageReduction: number;
    supply: number | null;
    stats: UnitStats;
    destination: Readonly<GroundPoint> | null;
    patrol: Readonly<GroundPoint> | null;
  }>;
}

interface DeploymentOrder {
  team: Team;
  stats: UnitStats;
  radius: number;
  entry: GroundPoint;
  destination: GroundPoint;
  arrivalArea?: Footprint;
}

interface DeploymentPlan {
  team: Team;
  destination: GroundPoint;
  order: DeploymentOrder;
  patrolRadius?: number;
  attackRadius: number;
}

interface Airlift {
  order: DeploymentOrder;
  carrier: Unit;
  parachute?: CargoParachute;
}

type Destination = { destination: GroundPoint; arrivalArea?: Footprint };

function usesLandRoutes({ flightAltitude, model }: UnitStats): boolean {
  return flightAltitude === 0 && !isAmphibiousDesign(model);
}

interface FlightTrack extends Footprint {
  vx: number;
  vz: number;
  altitude: number;
}

// 单位按入场顺序更新。先到的飞机保留航层，后到的根据未来半秒内的最近距离避让。
function separateFlight(unit: Unit, dt: number, earlier: FlightTrack[]): void {
  const vx = dt > 0 ? (unit.pos.x - unit.mesh.position.x) / dt : 0;
  const vz = dt > 0 ? (unit.pos.z - unit.mesh.position.z) / dt : 0;
  const occupied: number[] = [];
  for (const track of earlier) {
    const dx = unit.pos.x - track.pos.x;
    const dz = unit.pos.z - track.pos.z;
    const dvx = vx - track.vx;
    const dvz = vz - track.vz;
    const speedSq = dvx * dvx + dvz * dvz;
    const t = speedSq > 0 ? THREE.MathUtils.clamp(-(dx * dvx + dz * dvz) / speedSq, 0, 0.5) : 0;
    // 分开稍远后再下降，避免贴着碰撞边缘时反复升降。
    const clearance = unit.radius + track.radius + (unit.flightOffset > 0 ? 0.35 : 0);
    if ((dx + dvx * t) ** 2 + (dz + dvz * t) ** 2 <= clearance ** 2) occupied.push(track.altitude);
  }
  let altitude = unit.pos.y;
  while (occupied.some(height => Math.abs(height - altitude) < 1 - 1e-6)) altitude += 1;
  earlier.push({ pos: unit.pos, radius: unit.radius, vx, vz, altitude });
  const step = 4 * dt;
  unit.flightOffset += THREE.MathUtils.clamp(altitude - unit.pos.y - unit.flightOffset, -step, step);
}

interface TownCombat {
  groundFight: boolean;
  nearbyParticipants: Set<string>;
}

interface MissileStrikeOrder {
  team: Team;
  destination: GroundPoint;
  card: EffectCardDef;
}

interface ActiveMissileStrike {
  order: MissileStrikeOrder;
  missile: MissileStrike;
  attemptedBy: Set<string>;
  intercepted: boolean;
  id: string;
}

function siteLayout({ width, depth, townRows, townColumns }: ArenaMap, team: Team): GroundPoint[] {
  const side = team === 'ally' ? -1 : 1;
  const base = { x: 0, z: side * (depth / 2 - 1.5 * MAP_SCALE) };
  const layout = [base];
  const cellWidth = width / townColumns;
  const cellDepth = depth / 2 / townRows;
  // 相邻分块各自内缩半个最小间距，对向半场也适用。
  const inset = Math.max(TOWN_MIN_SPACING / 2, 3 * MAP_SCALE);
  const baseGap = 6.5; // 布局使用固定的基地间距。

  for (let row = 0; row < townRows; row++) {
    for (let col = 0; col < townColumns; col++) {
      const left = -width / 2 + col * cellWidth;
      const near = row * cellDepth;
      // 分块中心远离主基地，在随机点反复落入基地范围时使用。
      let town = { x: left + cellWidth / 2, z: side * (near + cellDepth / 2) };
      for (let attempt = 0; attempt < 24; attempt++) {
        const x = THREE.MathUtils.lerp(left + inset, left + cellWidth - inset, Math.random());
        const z = side * THREE.MathUtils.lerp(near + inset, near + cellDepth - inset, Math.random());
        const candidate = { x, z };
        if (groundDistanceSquared(base, candidate) >= baseGap ** 2) {
          town = candidate;
          break;
        }
      }
      layout.push(town);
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
  private readonly visibleEnemies: Record<Team, Set<Unit>> = { ally: new Set(), enemy: new Set() };
  private fog: FogLayer;
  terrain: ArenaTerrain;
  private environmentTime = 0;
  private flagFrame = 0;
  private readonly infantryMotions = new WeakMap<Unit, InfantryMotion>();
  private readonly aircraftRotors = new Map<Unit, { main?: THREE.Object3D; tail?: THREE.Object3D }>();
  private nextId = 1;
  private readonly modelRadii = new Map<string, number>();
  private battleTime = 0;
  private playerTeam: Team = 'ally';
  private finished = false;
  private readonly pendingDeployments: DeploymentOrder[] = [];
  private airlifts: Airlift[] = [];
  private missileStrikes: ActiveMissileStrike[] = [];
  private wrecks: Array<{ wreck: Wreckage; team: Team }> = [];

  constructor(scene: THREE.Scene, events: EventBus, private arena: ArenaMap) {
    this.scene = scene;
    this.events = events;
    this.fog = new FogLayer(scene, arena);
    this.buildArena();
    this.terrain = new ArenaTerrain(arena, this.towers);
    // 开局即刷新视野/迷雾（开始对局前也能正确显示迷雾范围）
    this.updateVisibility();
  }

  // ---------- 场景搭建 ----------
  private buildArena(): void {
    const { largeTownsPerSide } = this.arena;
    for (const team of ['ally', 'enemy'] as const) {
      const sites = siteLayout(this.arena, team);
      const landmarks = townLandmarks(team, sites.length - 1);
      const largeTowns = new Set<number>();
      const townIndices = sites.slice(1).map((_, index) => index + 1);
      for (let i = 0; i < largeTownsPerSide; i++) {
        const [index] = townIndices.splice(Math.floor(Math.random() * townIndices.length), 1);
        largeTowns.add(index);
      }
      for (const [index, { x, z }] of sites.entries()) {
        const isMainBase = index === 0;
        const isLargeTown = largeTowns.has(index);
        const mesh = isMainBase ? new MainCampModel(team) : new TownModel(team, landmarks[index - 1], isLargeTown);
        mesh.faceViewer(this.playerTeam);
        const hp = isMainBase ? MAIN_BASE_HP : (pieceDB.get('building', 'flag-small')?.hp ?? 900);
        const pos = new THREE.Vector3(x, 0, z);
        const tower = new Tower(`${team}-${isMainBase ? 'base' : 'town'}-${index}`, isMainBase ? team : null, pos, mesh, hp, isMainBase, isLargeTown);
        this.towers.push(tower);
        mesh.position.copy(pos);
        mesh.wave(this.environmentTime);
        this.scene.add(mesh);
      }
    }
  }

  // ---------- 出兵和调动 ----------
  planDeployment(unitId: string, team: Team, x: number, z: number): DeploymentPlan | null {
    const stats = getUnitDef(team, unitId);
    const base = this.findMainBase(team);
    if (this.finished || !stats || !base || !inArena({ x, z }, this.arena)) return null;
    const radius = this.unitRadius(stats, team);
    const placement = this.resolveDestination({ x, z }, team, stats, radius);
    if (!placement) return null;
    const { destination } = placement;
    const entry = this.baseEdge(base, radius, destination.x - base.pos.x);
    return {
      team, destination, order: { team, stats, radius, entry, ...placement },
      ...this.attackRadii(stats),
    };
  }

  private unitRadius(stats: UnitStats, team: Team): number {
    const key = `${stats.model}:${team}`;
    let radius = this.modelRadii.get(key);
    if (radius === undefined) {
      const mesh = buildUnitModel(stats.model, team);
      const { min, max } = new THREE.Box3().setFromObject(mesh);
      radius = Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z));
      this.modelRadii.set(key, radius);
    }
    return radius * this.unitModelScale(stats);
  }

  private unitModelScale(stats: UnitStats): number {
    return stats.scale * BATTLE_MODEL_SCALE * (pieceFamily(stats.model) === 'infantry' ? INFANTRY_MODEL_SCALE : 1);
  }

  private attackRadii(stats: UnitStats): { patrolRadius?: number; attackRadius: number } {
    const patrolRadius = aircraftPatrolRadius(stats) || undefined;
    return { patrolRadius, attackRadius: stats.range > 0 ? stats.range + (patrolRadius ?? 0) : 0 };
  }

  private resolveDestination(point: GroundPoint, team: Team, stats: UnitStats, radius: number): Destination | null {
    const blockingSiteAt = (point: GroundPoint) => stats.flightAltitude === 0
      ? this.towers.find((tower) => tower.alive() && overlaps(point, radius, tower))
      : undefined;
    const patrol = aircraftPatrolRadius(stats) > 0;
    let destination = patrol ? clampToArena(point, 0, this.arena) : clampToArena(point, radius, this.arena);
    const blockingSite = blockingSiteAt(destination);
    if (blockingSite) {
      // 点在城镇或主基地内时，沿点击方向移到建筑外侧。
      const dx = destination.x - blockingSite.pos.x;
      const dz = destination.z - blockingSite.pos.z;
      const distance = Math.hypot(dx, dz);
      const hasDirection = distance > 1e-6;
      const offset = blockingSite.radius + radius + 0.01;
      destination = clampToArena({
        x: blockingSite.pos.x + (hasDirection ? dx / distance : 0) * offset,
        z: blockingSite.pos.z + (hasDirection ? dz / distance : team === 'ally' ? -1 : 1) * offset,
      }, radius, this.arena);
      if (blockingSiteAt(destination)) {
        const towardField = team === 'ally' ? 1 : -1;
        destination = clampToArena({ x: blockingSite.pos.x, z: blockingSite.pos.z + towardField * offset }, radius, this.arena);
        if (blockingSiteAt(destination)) return null;
      }
    }

    if (usesLandRoutes(stats) && this.terrain.waterObstacles.some((puddle) => overlaps(destination, radius, puddle))) return null;
    const arrivalSite = blockingSite ?? (stats.flightAltitude === 0
      ? this.towers.find((site) => !site.isMainBase && site.alive() &&
        groundDistanceSquared(destination, site.pos) <= site.occupyRadius ** 2)
      : undefined);
    const arrivalArea = arrivalSite && {
      pos: arrivalSite.pos,
      radius: arrivalSite.isMainBase ? arrivalSite.radius + radius + 0.65 : arrivalSite.occupyRadius,
    };
    return { destination, arrivalArea };
  }

  private baseEdge(base: Tower, radius: number, offset: number): GroundPoint {
    return clampToArena({ x: base.pos.x + THREE.MathUtils.clamp(offset, -6, 6), z: Math.sign(base.pos.z) * this.arena.depth / 2 }, radius, this.arena);
  }

  private returnPoint(base: Tower, unit: Unit): GroundPoint {
    const side = unit.pos.x >= base.pos.x ? 1 : -1;
    const candidates = [4, -4, 6, -6, 2.5, -2.5].map((offset) => this.baseEdge(base, unit.radius, offset * side));
    return candidates.find((point) => !this.units.some((other) => other !== unit && other.alive() &&
      this.sameCollisionLayer(unit.pos.y, other.pos.y) && overlaps(point, unit.radius, other))) ?? candidates[0];
  }

  planMovement(units: readonly Unit[], team: Team, point: GroundPoint) {
    if (this.finished || !units.length || !inArena(point, this.arena)) return null;
    const lead = units.find((unit) => !unit.flying) ?? units[0];
    let placement = this.resolveDestination(point, team, lead.stats, lead.radius);
    if (!placement && units.length > 1) placement = this.formationPlacement(lead, point, [], []);
    if (!placement) return null;
    if (units.length === 1) {
      const destination = placement.destination;
      const blockers = this.units.filter((other) => other !== lead && other.alive() &&
        this.sameCollisionLayer(lead.pos.y, other.pos.y) && (other.team === team || this.visibleEnemies[team].has(other)));
      if (blockers.some((other) => overlaps(destination, lead.radius, { pos: other.orderedDestination ?? other.pos, radius: other.radius }))) {
        placement = this.formationPlacement(lead, destination, [], blockers) ?? placement;
      }
    }
    const ranges = units.map((unit) => this.attackRadii(unit.stats));
    return {
      team, ...placement,
      patrolRadius: Math.max(...ranges.map((range) => range.patrolRadius ?? 0)) || undefined,
      attackRadius: Math.max(...ranges.map((range) => range.attackRadius)),
    };
  }

  orderMovement(units: readonly Unit[], team: Team, point: GroundPoint) {
    const eligible = units.filter((unit) => unit.team === team && unit.canReceiveOrders);
    const plan = this.planMovement(eligible, team, point);
    if (!plan) return null;
    if (eligible.length === 1) {
      eligible[0].orderMovement(plan.destination, plan.arrivalArea);
      return plan;
    }

    const selected = new Set(eligible);
    const obstacles = this.units.filter((unit) => unit.alive() && !selected.has(unit));
    const slots: Array<Footprint & { altitude: number }> = [];
    eligible.sort((a, b) => groundDistanceSquared(a.pos, point) - groundDistanceSquared(b.pos, point));
    for (const unit of eligible) {
      const placement = this.formationPlacement(unit, point, slots, obstacles);
      if (!placement) continue;
      slots.push({ pos: placement.destination, radius: unit.radius + 0.08, altitude: unit.pos.y });
      unit.orderMovement(placement.destination, placement.arrivalArea);
    }
    return slots.length ? plan : null;
  }

  private formationPlacement(unit: Pick<Unit, 'pos' | 'team' | 'stats' | 'radius'>, center: GroundPoint, slots: readonly (Footprint & { altitude: number })[], obstacles: readonly Unit[]): Destination | null {
    // Search outward from the center, preferring the approach side of each ring.
    const approach = Math.atan2(unit.pos.z - center.z, unit.pos.x - center.x);
    for (let ring = 0; ring <= Math.max(4, Math.ceil(Math.sqrt(slots.length + 1)) * 2); ring++) {
      const count = Math.max(1, ring * 8);
      for (let step = 0; step < count; step++) {
        const angle = approach + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 2 * Math.PI / count;
        const point = { x: center.x + ring * Math.cos(angle), z: center.z + ring * Math.sin(angle) };
        const placement = this.resolveDestination(point, unit.team, unit.stats, unit.radius);
        if (!placement) continue;
        const { destination } = placement;
        if (slots.some((slot) => this.sameCollisionLayer(slot.altitude, unit.pos.y) && overlaps(destination, unit.radius, slot))) continue;
        if (obstacles.some((other) => this.sameCollisionLayer(other.pos.y, unit.pos.y) &&
          overlaps(destination, unit.radius, { pos: other.orderedDestination ?? other.pos, radius: other.radius }))) continue;
        return placement;
      }
    }
    return null;
  }

  private sameCollisionLayer(a: number, b: number): boolean {
    return a === b || (a > 0 && b > 0 && Math.abs(a - b) <= 1);
  }

  deployUnit(unitId: string, team: Team, x: number, z: number): boolean {
    const plan = this.planDeployment(unitId, team, x, z);
    if (!plan) return false;
    const transport = airliftCarrier(plan.order.stats.model);
    if (transport) {
      const stats: UnitStats = {
        ...plan.order.stats, id: transport, model: transport, name: transport === 'c17' ? 'C-17A' : '运-20', hp: 35, armor: 2, cost: 0,
        damage: 0, range: 0, armorPen: 0, airDefense: false, pieceType: '空', attackPriority: '',
        flightAltitude: 12, maxTargetAltitude: 0, speed: TRANSPORT_FLIGHT_SPEED, flying: true, scale: 1,
        deploymentTime: 0, visionRange: 4, moveSupply: 0, attackSupply: 0, rainResistance: 10,
      };
      const carrier = this.spawnUnit({ ...plan.order, stats, radius: this.unitRadius(stats, team), arrivalArea: undefined });
      this.airlifts.push({ order: plan.order, carrier });
      return true;
    }
    this.pendingDeployments.push(plan.order);
    this.enterQueuedUnits();
    return true;
  }

  planMissileStrike(id: string, team: Team, x: number, z: number): MissileStrikeOrder | null {
    const card = getEffectCard(team, id);
    const destination = { x, z };
    if (this.finished || !card || !inArena(destination, this.arena)) return null;
    return { team, destination, card };
  }

  launchMissileStrike(id: string, team: Team, x: number, z: number): boolean {
    const order = this.planMissileStrike(id, team, x, z);
    const base = this.findMainBase(team);
    if (!order || !base) return false;
    const offset = Math.sqrt(Math.random()) * order.card.maxDeviation;
    const angle = Math.random() * Math.PI * 2;
    const impact = clampToArena({ x: x + offset * Math.cos(angle), z: z + offset * Math.sin(angle) }, 0, this.arena);
    const entry = new THREE.Vector3(x, 0, base.pos.z);
    const missile = new MissileStrike(entry, new THREE.Vector3(impact.x, this.terrain.heightAt(impact.x, impact.z), impact.z), order.card);
    this.scene.add(missile.mesh);
    this.missileStrikes.push({
      order: { ...order, destination: impact }, missile,
      id: `missile${this.nextId++}`, attemptedBy: new Set(), intercepted: false,
    });
    return true;
  }

  private enterQueuedUnits(): void {
    let index = 0;
    while (index < this.pendingDeployments.length) {
      const order = this.pendingDeployments[index];
      const base = this.findMainBase(order.team);
      if (!base) {
        this.pendingDeployments.splice(index, 1);
        continue;
      }
      const offset = order.entry.x - base.pos.x;
      const entry = [0, -1.5, 1.5, -3, 3, -4.5, 4.5, -6, 6, -9, 9, -12, 12]
        .map((delta) => this.baseEdge(base, order.radius, offset + delta))
        .find((point) => (order.stats.flightAltitude > 0 || !this.towers.some((site) => site.alive() && overlaps(point, order.radius, site))) &&
          !this.units.some((unit) => unit.alive() && this.sameCollisionLayer(unit.pos.y, order.stats.flightAltitude) && overlaps(point, order.radius, unit)));
      if (!entry) {
        index++;
        continue;
      }
      this.pendingDeployments.splice(index, 1);
      this.spawnUnit({ ...order, entry });
    }
  }

  private spawnUnit({ team, stats, radius, entry, destination, arrivalArea }: DeploymentOrder): Unit {
    const infantry = pieceFamily(stats.model) === 'infantry';
    const mesh = buildUnitModel(stats.model, team);
    mesh.scale.setScalar(this.unitModelScale(stats));
    const unit = new Unit(`u${this.nextId++}`, team, stats, radius, mesh, entry, destination, this.arena, arrivalArea);
    this.placeUnitMesh(unit);
    if (unit.flying) {
      this.fog.renderAboveFog(mesh);
      if (!unit.patrolAircraft) this.aircraftRotors.set(unit, { main: mesh.getObjectByName(MAIN_ROTOR_NAME), tail: mesh.getObjectByName(TAIL_ROTOR_NAME) });
    } else if (infantry) {
      this.infantryMotions.set(unit, new InfantryMotion(mesh));
    }
    this.scene.add(mesh);
    this.units.push(unit);
    mesh.visible = team === this.playerTeam || this.inVision(this.playerTeam, entry, detectionMultiplier(stats.model));
    this.events.emit('unit-spawned', unit);
    return unit;
  }

  private updateAirlifts(dt: number): void {
    this.airlifts = this.airlifts.filter(flight => {
      const { order, carrier, parachute } = flight;
      const point = order.destination;
      if (parachute) {
        parachute.visible = order.team === this.playerTeam || this.inVision(this.playerTeam, point);
        if (!parachute.advance(dt)) return true;
        let landing: Destination = order;
        if (this.units.some(u => u.alive() && !u.flying && overlaps(point, order.radius, u))) {
          const slots = this.units.filter(u => u.alive() && !u.flying).map(u => ({ pos: u.pos, radius: u.radius, altitude: 0 }));
          const nearby = this.formationPlacement({ ...order, pos: new THREE.Vector3(point.x, 0, point.z) }, point, slots, []);
          if (nearby) landing = nearby;
        }
        this.scene.remove(parachute);
        this.spawnUnit({ ...order, ...landing, entry: landing.destination });
        return false;
      }
      if (!carrier.alive()) {
        this.events.emit('airlift-lost', { team: order.team, model: carrier.stats.model });
        return false;
      }
      if (carrier.orderedDestination) return true;
      const drop = new CargoParachute(this.terrain.heightAt(point.x, point.z), carrier.mesh.position.y);
      if (order.stats.model === 'airborneJavelin') {
        const trooper = buildUnitModel(order.stats.model, order.team);
        trooper.scale.setScalar(this.unitModelScale(order.stats));
        drop.attachPayload(trooper);
      }
      drop.position.x = point.x;
      drop.position.z = point.z;
      drop.visible = order.team === this.playerTeam || this.inVision(this.playerTeam, point);
      this.scene.add(drop);
      flight.parachute = drop;
      carrier.beginReturn(order.entry);
      return true;
    });
  }

  private placeUnitMesh(unit: Unit): void {
    unit.mesh.position.copy(unit.pos);
    unit.mesh.position.y += unit.flying ? unit.flightOffset : this.terrain.heightAt(unit.pos.x, unit.pos.z);
  }

  setPlayerTeam(team: Team): void {
    this.playerTeam = team;
    for (const tower of this.towers) tower.mesh.faceViewer(team);
    this.updateVisibility();
  }

  private inVision(team: Team, point: GroundPoint, multiplier = 1): boolean {
    return this.vision[team].some((circle) => groundDistanceSquared(circle, point) <= (circle.radius * multiplier) ** 2);
  }

  animateEnvironment(dt: number): void {
    this.environmentTime += dt;
    this.fog.animate(dt);
    const flagFrame = Math.floor(this.environmentTime * 30);
    if (flagFrame !== this.flagFrame) {
      this.flagFrame = flagFrame;
      for (const tower of this.towers) tower.mesh.wave(this.environmentTime);
    }
    for (const [unit, { main, tail }] of this.aircraftRotors) {
      if (!unit.mesh.visible) continue;
      if (main) main.rotation.y -= dt * 23;
      if (tail) tail.rotation.x += dt * 40;
      unit.mesh.position.y = unit.pos.y + unit.flightOffset + Math.sin(this.environmentTime * 3.4 + unit.pos.x * 0.15) * 0.08;
    }
    this.wrecks = this.wrecks.filter(({ wreck, team }) => {
      if (!wreck.update(dt)) {
        wreck.dispose();
        return false;
      }
      wreck.mesh.visible = team === this.playerTeam || this.inVision(this.playerTeam, wreck.mesh.position);
      return true;
    });
    if (this.finished) {
      this.updateProjectiles(dt, this.projectiles.length, false);
      this.updateMissileStrikes(dt, false);
    }
  }

  // ---------- 更新 ----------
  update(dt: number, raining = false): void {
    if (this.finished) return;
    // 统一推进保护计时，保证被攻击时的结果与单位更新顺序无关。
    for (const unit of this.units) unit.advanceSpawnProtection(dt);
    this.battleTime += dt;
    const inFlightCount = this.projectiles.length;
    const fightingSites = this.updateUnits(dt, raining);
    this.updateProjectiles(dt, inFlightCount);
    this.updateMissileStrikes(dt);
    this.resolveBaseDestruction();
    if (!this.finished) {
      this.updateAirlifts(dt);
      this.updateOccupations(dt, fightingSites);
    }
    this.cleanupDead();
    if (!this.finished) this.enterQueuedUnits();
    // Use one visibility snapshot for a combat step, then publish the settled positions to the HUD and AI.
    this.updateVisibility(dt);
  }

  /**
   * 视野/迷雾：
   * - 每一方共享己方棋子和据点的圆形视野
   * - 对手单位在玩家视野外时隐藏
   * - 迷雾层渲染玩家方视野
   */
  private updateVisibility(dt?: number): void {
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
      addVision(t.team, t.pos, t.isMainBase ? this.arena.baseVision : TOWN_VISION_RADIUS);
    }
    const towns = this.towers.filter((site) => !site.isMainBase && site.alive());
    for (const u of this.units) {
      if (!u.alive()) continue;
      const town = u.stats.visionRange < OCCUPY.largeTownEngageDistance
        ? towns.find((site) => groundDistanceSquared(u.pos, site.pos) <= site.occupyRadius ** 2)
        : undefined;
      addVision(u.team, u.pos, Math.max(u.stats.visionRange, town?.townEngageDistance ?? 0));
    }
    // 迷雾渲染（玩家方视野）
    this.fog.update(this.vision[this.playerTeam], dt);
    // 隐身只缩小敌机的探测范围，战场迷雾仍使用完整视野。
    for (const u of this.units) {
      const observer = u.team === 'ally' ? 'enemy' : 'ally';
      const visible = u.alive() && this.inVision(observer, u.pos, detectionMultiplier(u.stats.model));
      if (visible) this.visibleEnemies[observer].add(u);
      u.mesh.visible = u.team === this.playerTeam || visible;
    }
  }

  /** 交火或争夺会清空当前阶段的计时，已经完成的归属转换保留。 */
  private updateOccupations(dt: number, fightingSites: ReadonlyMap<Tower, TownCombat>): void {
    for (const tower of this.towers) {
      if (tower.isMainBase || !tower.alive()) continue;
      const adjacentUnits = this.units.filter(
        (u) => u.alive() && !u.flying && groundDistanceSquared(u.pos, tower.pos) <= tower.occupyRadius ** 2,
      );
      const candidates = adjacentUnits.filter((u) => !u.isDeploying && u.team !== tower.team);
      const nonAirDefense = candidates.filter((u) => !u.stats.airDefense);
      const occupiers = nonAirDefense.length ? nonAirDefense : candidates;
      const attacker = occupiers[0];
      if (!attacker || adjacentUnits.some((u) => u.team !== attacker.team)) {
        tower.resetOccupation();
        continue;
      }

      const combat = fightingSites.get(tower);
      if (combat && (combat.groundFight || occupiers.some((u) => combat.nearbyParticipants.has(u.id)))) {
        tower.resetOccupation();
        continue;
      }

      const transition = tower.advanceOccupation(attacker.team, dt, this.battleTime);
      if (!transition) continue;
      if (transition === 'neutralized') {
        this.events.emit('town-neutralized', tower);
        continue;
      }

      this.events.emit('town-captured', tower);
    }
  }

  private damageSite(site: Tower, damage: number): void {
    if (!site.alive()) return;
    site.hp = Math.max(0, site.hp - damage);
    if (site.mesh instanceof MainCampModel) site.mesh.setHealth(site.hp / site.maxHp);
  }

  private unitDamageReduction(unit: Unit): number {
    const covered = this.towers.some((site) => !site.isMainBase && site.team === unit.team && site.alive() &&
      groundDistanceSquared(unit.pos, site.pos) <= TOWN_COVER_RADIUS ** 2);
    return covered ? unit.stats.stars : 0;
  }

  private damageUnit(unit: Unit, damage: number, attacker?: AttackTarget): void {
    const visible = attacker?.alive() && this.canSeeTarget(unit.team, attacker) ? attacker : undefined;
    unit.takeDamage(Math.max(0, damage - this.unitDamageReduction(unit)), visible, unit.team !== this.playerTeam);
  }

  private resolveBaseDestruction(): void {
    const destroyed = this.towers.filter((site) => site.isMainBase && !site.alive());
    if (destroyed.length === 0) return;
    // 同一战斗帧内的所有命中先结算，双方主基地同时被摧毁算平局。
    const winner = destroyed.length > 1 ? null : destroyed[0].team === 'ally' ? 'enemy' : 'ally';
    this.finishMatch({ winner, reason: 'main-base-destroyed' });
  }

  private finishMatch(result: MatchResult): void {
    if (this.finished) return;
    this.finished = true;
    this.clearAirlifts();
    this.events.emit('game-over', result);
  }

  private asTarget(unit: Unit): AttackTarget {
    return {
      id: unit.id, pos: unit.pos, radius: unit.radius, alive: () => unit.alive(),
      kind: 'unit', team: unit.team, armor: unit.stats.armor,
      model: unit.stats.model, pieceType: unit.stats.pieceType,
      canEngage: (altitude, attacker) => unit.canEngage(altitude, attacker),
      takeDamage: (damage) => this.damageUnit(unit, damage),
      getHitPosition: () => unit.mesh.localToWorld(new THREE.Vector3(0, 0.50, 0)),
    };
  }

  private readonly canSeeTarget = (team: Team, target: AttackTarget): boolean =>
    this.inVision(team, target.pos, detectionMultiplier(target.model));

  private incomingMissileTarget(shooter: Unit): AttackTarget | undefined {
    const rates = missileInterceptRates(shooter.stats.model);
    if (!rates) return;
    for (const strike of this.missileStrikes) {
      const { missile, order, attemptedBy } = strike;
      if (order.team === shooter.team || strike.intercepted || missile.flightRemaining <= 0 || attemptedBy.has(shooter.id)) continue;
      const pos = missile.flightPosition;
      if (!shooter.canEngage(pos.y) || groundDistanceSquared(shooter.pos, pos) > shooter.stats.range ** 2 || !this.inVision(shooter.team, pos)) continue;
      return {
        kind: 'missile', id: strike.id, team: order.team, pos, radius: 0, armor: 0,
        alive: () => !strike.intercepted && missile.flightRemaining > 0,
        getHitPosition: () => pos.clone(),
        onShot: () => attemptedBy.add(shooter.id),
        timeToGroundImpact: () => missile.flightRemaining,
        takeDamage: () => {
          if (Math.random() < rates[order.card.missileClass]) strike.intercepted = true;
        },
      };
    }
  }

  private readonly findAttackTarget = (shooter: Unit, counter: AttackTarget | null): AttackTarget | null => {
    if (shooter.stats.damage <= 0) return null;
    const incoming = this.incomingMissileTarget(shooter);
    if (incoming) return incoming;
    if (counter?.alive() && shooter.inAttackRange(counter) && this.canSeeTarget(shooter.team, counter)) return counter;
    const priority = shooter.stats.attackPriority;
    const favorsHelicopters = priority === '空' && pieceFamily(shooter.stats.model) === 'helicopter';
    const visible = this.visibleEnemies[shooter.team];
    const rangeSquared = shooter.stats.range ** 2;
    let nearest: Unit | null = null;
    let nearestDistance = Infinity;
    let preferred: Unit | null = null;
    let preferredDistance = Infinity;
    for (const unit of visible) {
      if (!unit.alive() || !shooter.canEngage(unit.pos.y, unit.stats)) continue;
      const distance = groundDistanceSquared(shooter.pos, unit.pos);
      if (distance > rangeSquared) continue;
      if (distance < nearestDistance) {
        nearest = unit;
        nearestDistance = distance;
      }
      const preferredType = favorsHelicopters ? pieceFamily(unit.stats.model) === 'helicopter' : unit.stats.pieceType === priority;
      if (priority && preferredType && distance < preferredDistance) {
        preferred = unit;
        preferredDistance = distance;
      }
    }
    const aim = preferred ?? nearest;
    if (aim) return this.asTarget(aim);
    if (!shooter.canEngage(0)) return null;

    const base = this.findMainBase(shooter.team === 'ally' ? 'enemy' : 'ally');
    if (!base?.team) return null;
    const target: AttackTarget = {
      id: base.id, pos: base.pos, radius: base.radius, alive: () => base.alive(),
      kind: 'base', team: base.team, armor: 0,
      takeDamage: (damage) => this.damageSite(base, damage),
      getHitPosition: () => base.mesh.localToWorld(new THREE.Vector3(0, 0.45, 0)),
    };
    return shooter.inAttackRange(target) ? target : null;
  };

  private updateUnits(dt: number, raining: boolean): ReadonlyMap<Tower, TownCombat> {
    const sites = this.towers.filter((tower) => tower.alive());
    const active = this.units.filter((unit) => unit.alive());
    const groundObstacles: Footprint[] = [...active.filter(unit => !unit.flying), ...sites];
    const landObstacles = [...groundObstacles, ...this.terrain.waterObstacles];
    const flightTracks: FlightTrack[] = [];
    const airObstacles: readonly Footprint[] = [];
    const towns = sites.filter((site) => !site.isMainBase);
    const fightingSites = new Map<Tower, TownCombat>();
    for (const u of this.units) {
      if (!u.alive()) continue;
      const blockers = u.flying ? airObstacles : usesLandRoutes(u.stats) ? landObstacles : groundObstacles;
      const engagement = u.update(dt, blockers, this.findAttackTarget, raining, this.canSeeTarget);
      if (u.flying && !u.withdrawn) separateFlight(u, dt, flightTracks);
      if (u.supply === 0 && !u.returning) {
        const base = this.findMainBase(u.team);
        if (base) u.beginReturn(this.returnPoint(base, u));
      }
      if (u.mesh.visible) {
        this.infantryMotions.get(u)?.update(Math.sqrt(groundDistanceSquared(u.pos, u.mesh.position)), dt);
      }
      this.placeUnitMesh(u);
      if (!engagement) continue;

      const { target } = engagement;
      // 射程内持续交战也阻止占领计时，避免在两次开火之间积累进度。
      for (const site of towns) {
        const radiusSquared = site.occupyRadius ** 2;
        const shooterInRange = groundDistanceSquared(u.pos, site.pos) <= radiusSquared;
        const targetInRange = groundDistanceSquared(target.pos, site.pos) <= radiusSquared;
        if (!shooterInRange && !targetInRange) continue;

        let combat = fightingSites.get(site);
        if (!combat) {
          combat = { groundFight: false, nearbyParticipants: new Set() };
          fightingSites.set(site, combat);
        }
        if (!u.flying && target.pos.y === 0) combat.groundFight = true;
        if (shooterInRange) combat.nearbyParticipants.add(u.id);
        if (targetInRange && target.canEngage?.(u.pos.y, u.stats)) {
          combat.nearbyParticipants.add(target.id);
        }
      }
      if (engagement.fired) this.launchShot(u, target, engagement.damage);
    }
    return fightingSites;
  }

  private launchShot(shooter: Unit, target: AttackTarget, damage: number): void {
    const muzzle = shooter.mesh.getObjectByName(MUZZLE_NAME);
    const origin = shooter.mesh.position;
    const from = muzzle
      ? muzzle.getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(origin.x, origin.y + 0.5 * BATTLE_MODEL_SCALE, origin.z);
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

    // 雾外枪口隐藏，落在可见目标上的命中特效仍会显示。
    const weapon = pieceWeapon(shooter.stats.model);
    const aircraftMissile = shooter.flying && (weapon === 'rocket' || weapon === 'airMissile');
    const shooterHeight = shooter.flying ? 0 : origin.y - shooter.pos.y;
    const targetHeight = target.pos.y === 0 ? this.terrain.heightAt(to.x, to.z) : 0;
    const recipient = target.kind === 'unit' ? this.units.find((unit) => unit.id === target.id) : undefined;
    const shotTarget = recipient ? {
      ...target,
      takeDamage: (amount: number) => this.damageUnit(recipient, amount, this.asTarget(shooter)),
    } : target;
    target.onShot?.();
    const shot = new Projectile(from, shotTarget, weapon, damage, shooter.mesh.visible, this.isHitVisible(target),
      (position) => this.events.emit('combat-impact', { weapon, position }), shooterHeight - targetHeight, aircraftMissile);
    this.projectiles.push(shot);
    this.scene.add(shot.mesh);
    if (shooter.mesh.visible && !aircraftMissile) this.events.emit('combat-shot', { weapon, position: from });
  }

  private isHitVisible(target: AttackTarget): boolean {
    return target.kind === 'base' || target.team === this.playerTeam ||
      this.inVision(this.playerTeam, target.pos, detectionMultiplier(target.model));
  }

  private updateProjectiles(dt: number, inFlightCount: number, applyDamage = true): void {
    if (this.projectiles.length === 0) return;
    this.projectiles = this.projectiles.filter((shot, index) => {
      if (index >= inFlightCount) return true;
      const arrivesInTime = shot.flightRemaining < (shot.target.timeToGroundImpact?.() ?? Infinity);
      if (!shot.update(dt, this.isHitVisible(shot.target), applyDamage && !this.finished && arrivesInTime)) return true;
      this.removeProjectile(shot);
      return false;
    });
  }

  private removeProjectile(shot: Projectile): void {
    this.scene.remove(shot.mesh);
    shot.dispose();
  }

  *visibleMissileFlights(inViewport: (position: Readonly<THREE.Vector3>) => boolean) {
    for (const shot of this.projectiles) {
      if (!shot.aircraftMissile) continue;
      const position = shot.visibleFlightPosition;
      if (position && inViewport(position)) {
        yield { key: shot, duration: shot.flightDuration, remaining: shot.flightRemaining, aircraft: true };
      }
    }
    for (const { order, missile } of this.missileStrikes) {
      const position = missile.flightPosition;
      if (missile.flightRemaining > 0 && inViewport(position) &&
          (order.team === this.playerTeam || this.inVision(this.playerTeam, position))) {
        yield { key: missile, duration: missile.flightDuration, remaining: missile.flightRemaining, aircraft: false };
      }
    }
  }

  private updateMissileStrikes(dt: number, applyDamage = true): void {
    if (this.missileStrikes.length === 0) return;
    this.missileStrikes = this.missileStrikes.filter((strike) => {
      const { order, missile } = strike;
      if (strike.intercepted) {
        this.removeMissile(missile);
        return false;
      }
      const { impacted, finished } = missile.update(dt);
      if (impacted && applyDamage) {
        this.applyMissileImpact(order);
        if (order.team === this.playerTeam || this.inVision(this.playerTeam, order.destination)) {
          const { x, z } = order.destination;
          this.events.emit('missile-impact', new THREE.Vector3(x, this.terrain.heightAt(x, z), z));
        }
      }
      if (finished) this.removeMissile(missile);
      return !finished;
    });
  }

  private applyMissileImpact({ card, destination }: MissileStrikeOrder): void {
    const blastRadius = MISSILE_BLAST_DIAMETER / 2;
    for (const unit of this.units) {
      if (!unit.flying && unit.alive() && groundDistanceSquared(unit.pos, destination) <= blastRadius ** 2) {
        this.damageUnit(unit, card.damage);
      }
    }

    for (const site of this.towers) {
      if (groundDistanceSquared(site.pos, destination) > (blastRadius + site.radius) ** 2) continue;
      this.damageSite(site, card.damage);
    }
  }

  private removeMissile(missile: MissileStrike): void {
    this.scene.remove(missile.mesh);
    missile.dispose();
  }

  private cleanupDead(): void {
    this.units = this.units.filter((u) => {
      if (u.alive()) return true;
      this.scene.remove(u.mesh);
      this.aircraftRotors.delete(u);
      if (u.withdrawn) this.events.emit('unit-returned', u);
      else {
        const wreck = new Wreckage(u, this.terrain.heightAt(u.pos.x, u.pos.z));
        wreck.mesh.visible = u.mesh.visible;
        this.wrecks.push({ wreck, team: u.team });
        this.scene.add(wreck.mesh);
      }
      this.events.emit('unit-dead', u);
      return false;
    });

    this.towers = this.towers.filter((t) => {
      if (t.alive()) return true;
      if (t.isMainBase) {
        this.events.emit('tower-destroyed', t);
        return true;
      }
      this.scene.remove(t.mesh);
      t.mesh.dispose();
      this.events.emit('tower-destroyed', t);
      return false;
    });
  }

  getTowerCount(team: Team): number {
    return this.towers.filter((tower) => tower.team === team && tower.alive()).length;
  }

  getMinimapState(team: Team): BattleMapState {
    const visible = this.visibleEnemies[team];
    const sites = this.towers.filter((site) => site.alive()).map((site) => ({
      id: site.id,
      pos: { x: site.pos.x, z: site.pos.z },
      team: site.team,
      radius: site.radius,
      occupyRadius: site.occupyRadius,
      occupyTeam: site.occupyTeam,
      flashUntil: site.flashUntil,
      isMainBase: site.isMainBase,
      isLargeTown: site.isLargeTown,
      hp: site.hp,
    }));
    const units = this.units.filter((unit) => unit.alive() && (unit.team === team || visible.has(unit))).map((unit): BattleMapState['units'][number] => ({
      pos: { x: unit.pos.x, z: unit.pos.z },
      team: unit.team,
      id: unit.id,
      returning: unit.returning,
      counterattacking: unit.team === team && unit.isCounterattacking,
      deployed: unit.team === team && !unit.isDeploying,
      kind: unit.flying ? 'aircraft' : pieceFamily(unit.stats.model) === 'infantry' ? 'infantry' : 'vehicle',
      changingDeployment: unit.isChangingDeployment,
      flying: unit.flying,
      altitude: unit.pos.y,
      radius: unit.radius,
      hp: unit.hp,
      damageReduction: this.unitDamageReduction(unit),
      supply: unit.team === team ? unit.supply : null,
      stats: unit.stats,
      destination: unit.team === team ? unit.orderedDestination : null,
      patrol: unit.team === team ? unit.orderedPatrol : null,
    }));
    return { sites, units, vision: this.vision[team], time: this.battleTime };
  }

  getMainBasePosition(team: Team): GroundPoint | undefined {
    return this.findMainBase(team)?.pos;
  }

  setMainBaseLevel(team: Team, level: number): void {
    const mesh = this.findMainBase(team)?.mesh;
    if (mesh instanceof MainCampModel) mesh.setLevel(level);
  }

  private findMainBase(team: Team): Tower | undefined {
    return this.towers.find((site) => site.isMainBase && site.team === team && site.alive());
  }

  getElixirBonus(team: Team): number {
    let bonus = 0;
    for (const tower of this.towers) {
      if (!tower.isMainBase && tower.team === team && tower.alive()) {
        bonus += tower.isLargeTown ? ELIXIR.bonusPerLargeTown : ELIXIR.bonusPerTown;
      }
    }
    return bonus;
  }

  private clearAirlifts(): void {
    for (const { parachute } of this.airlifts) if (parachute) this.scene.remove(parachute);
    this.airlifts = [];
  }

  /** 重置对局：清空单位和弹道，重建据点。 */
  reset(arena = this.arena): void {
    this.clearAirlifts();
    this.finished = false;
    this.battleTime = 0;
    for (const u of this.units) this.scene.remove(u.mesh);
    this.aircraftRotors.clear();
    this.units = [];
    for (const t of this.towers) {
      this.scene.remove(t.mesh);
      t.mesh.dispose();
    }
    this.towers = [];
    for (const shot of this.projectiles) this.removeProjectile(shot);
    this.projectiles = [];
    for (const { missile } of this.missileStrikes) this.removeMissile(missile);
    this.missileStrikes = [];
    for (const { wreck } of this.wrecks) wreck.dispose();
    this.wrecks = [];
    this.pendingDeployments.length = 0;
    this.nextId = 1;
    if (arena !== this.arena) {
      this.arena = arena;
      this.fog.resize(arena);
    }
    this.buildArena();
    this.terrain = new ArenaTerrain(arena, this.towers);
    this.updateVisibility();
  }
}
