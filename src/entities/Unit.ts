import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats } from '../config';
import { findLocalDetour, Footprint, GroundPoint, groundDistanceSquared, moveOnArena, overlaps } from '../core/Arena';
import { AIRCRAFT_PATROL_RADIUS, canEngageTarget, deploysOnArrival, isPatrolAircraft, isSniperInfantry, pieceFamily, type PieceDesign } from '../models/PieceDesign';
import {
  AIR_DEFENSE_COMBAT_ANGLE, AIR_DEFENSE_INFANTRY_COMBAT_ANGLE, AIR_DEFENSE_TURRET_NAME, ARTILLERY_BARREL_NAME,
  ARTILLERY_COMBAT_ANGLE, DEPLOYMENT_WEAPON_NAME, INFANTRY_WEAPON_COMBAT_ANGLE,
} from '../models/UnitModels';

export type AttackTarget = Footprint & {
  id: string;
  kind: 'unit' | 'base';
  pos: THREE.Vector3;
  team: Team;
  armor: number;
  model?: PieceDesign;
  pieceType?: string;
  alive: () => boolean;
  canEngage?: (altitude: number, target: Pick<UnitStats, 'model' | 'pieceType'>) => boolean;
  takeDamage: (damage: number) => void;
  getHitPosition: () => THREE.Vector3;
};

type Engagement = { target: AttackTarget } & ({ fired: false } | { fired: true; damage: number });

interface NavigationProgress {
  route: GroundPoint[];
  bestDistance: number;
  stalled: number;
}

export class Unit implements Footprint {
  hp: number;
  supply: number;
  readonly flying: boolean;
  readonly patrolAircraft: boolean;
  readonly pos: THREE.Vector3;
  returning = false;
  withdrawn = false;

  private readonly setupOnArrival: boolean;
  private readonly movementBounds: { width: number; depth: number };
  private spawnProtection = BATTLE.spawnProtection;
  private attackTimer = 0;
  private destination: GroundPoint | null = null;
  private arrivalArea?: Footprint;
  private deploymentGoal: GroundPoint | null = null;
  private counterTarget: AttackTarget | null = null;
  private bestArrivalDistance = Infinity;
  private arrivalWait = 0;
  private patrolCenter: GroundPoint | null = null;
  private patrolAngle = 0;
  private readonly deploymentWeapon?: THREE.Object3D;
  private readonly travelAngle: number;
  private readonly combatAngle: number;
  private readonly airDefenseTurret?: THREE.Object3D;
  private combatProgress = 0;
  private navigation: NavigationProgress | null = null;

  constructor(
    readonly id: string,
    readonly team: Team,
    readonly stats: UnitStats,
    readonly radius: number,
    readonly mesh: THREE.Group,
    entry: GroundPoint,
    destination: GroundPoint,
    arena: ArenaMap,
    arrivalArea?: Footprint,
  ) {
    this.hp = stats.hp;
    this.supply = stats.supply;
    this.flying = stats.flightAltitude > 0;
    this.patrolAircraft = this.flying && isPatrolAircraft(stats.model);
    this.setupOnArrival = deploysOnArrival(stats.model);
    const margin = this.patrolAircraft ? 2 * (AIRCRAFT_PATROL_RADIUS + radius + 0.05) : 0;
    this.movementBounds = { width: arena.width + margin, depth: arena.depth + margin };
    this.pos = new THREE.Vector3(entry.x, stats.flightAltitude, entry.z);
    this.orderMovement(destination, arrivalArea);
    if (this.deploymentGoal) this.face(this.deploymentGoal);
    const artilleryBarrel = mesh.getObjectByName(ARTILLERY_BARREL_NAME);
    this.deploymentWeapon = artilleryBarrel ?? mesh.getObjectByName(DEPLOYMENT_WEAPON_NAME);
    this.travelAngle = this.deploymentWeapon?.rotation.x ?? 0;
    this.airDefenseTurret = stats.airDefense ? mesh.getObjectByName(AIR_DEFENSE_TURRET_NAME) : undefined;
    this.combatAngle = artilleryBarrel ? ARTILLERY_COMBAT_ANGLE : this.airDefenseTurret ? AIR_DEFENSE_COMBAT_ANGLE
      : stats.airDefense && pieceFamily(stats.model) === 'infantry' ? AIR_DEFENSE_INFANTRY_COMBAT_ANGLE : INFANTRY_WEAPON_COMBAT_ANGLE;
    if (this.deploymentWeapon && stats.deploymentTime === 0) this.deploymentWeapon.rotation.x = this.combatAngle;
  }

  alive(): boolean {
    return this.hp > 0 && !this.withdrawn;
  }

  get isDeploying(): boolean {
    return this.returning || this.deploymentGoal !== null ||
      (this.setupOnArrival && this.combatProgress < this.stats.deploymentTime);
  }

  get orderedDestination(): Readonly<GroundPoint> | null {
    return this.destination;
  }

  get orderedPatrol(): Readonly<GroundPoint> | null {
    return this.patrolCenter;
  }

  get canReceiveOrders(): boolean {
    return this.alive() && !this.returning && this.supply > 0;
  }

  orderMovement(destination: GroundPoint, arrivalArea?: Footprint): void {
    if (!this.canReceiveOrders) return;
    this.patrolCenter = this.patrolAircraft ? destination : null;
    let goal = destination;
    if (this.patrolCenter) {
      if (groundDistanceSquared(this.pos, destination) > 1e-8) {
        this.patrolAngle = Math.atan2(this.pos.z - destination.z, this.pos.x - destination.x);
      }
      goal = this.patrolPosition(this.patrolCenter, this.patrolAngle);
    }
    this.setTravelGoal(goal, destination);
    this.arrivalArea = arrivalArea;
    this.counterTarget = null;
    this.mesh.rotation.z = 0;
  }

  beginReturn(exit: GroundPoint): void {
    this.orderMovementCleanup();
    this.returning = true;
    this.setTravelGoal(exit, exit);
    if (!this.deploymentGoal) this.withdrawn = true;
  }

  private orderMovementCleanup(): void {
    this.patrolCenter = null;
    this.counterTarget = null;
    this.arrivalArea = undefined;
    this.mesh.rotation.z = 0;
  }

  private setTravelGoal(goal: GroundPoint | null, destination: GroundPoint | null): void {
    this.deploymentGoal = goal && groundDistanceSquared(this.pos, goal) > 1e-8 ? goal : null;
    this.destination = this.deploymentGoal ? destination : null;
    this.navigation = null;
    this.bestArrivalDistance = Infinity;
    this.arrivalWait = 0;
  }

  advanceSpawnProtection(dt: number): void {
    const remaining = this.spawnProtection - dt;
    this.spawnProtection = remaining > 1e-9 ? remaining : 0;
  }

  takeDamage(damage: number, attacker?: AttackTarget): void {
    if (!this.alive()) return;
    if (this.spawnProtection === 0) this.hp -= damage;
    if (!this.canReceiveOrders || !this.deploymentGoal || !attacker?.alive() || !this.inAttackRange(attacker)) return;
    this.orderMovementCleanup();
    this.setTravelGoal(null, null);
    this.counterTarget = attacker;
  }

  update(
    dt: number,
    obstacles: readonly Footprint[],
    findAttackTarget: (unit: Unit, counterTarget: AttackTarget | null) => AttackTarget | null,
    raining: boolean,
  ): Engagement | undefined {
    const remainingCooldown = this.attackTimer - dt;
    const cooldownOverrun = this.attackTimer > 0 ? Math.max(0, -remainingCooldown) : 0;
    this.attackTimer = remainingCooldown > 1e-9 ? remainingCooldown : 0;

    const duration = this.stats.deploymentTime;
    const speed = (this.stats.speed ?? 2.2) * (raining && !this.flying ? this.stats.rainResistance / 10 : 1);
    const before = { x: this.pos.x, z: this.pos.z };
    if (this.deploymentGoal) {
      if (this.combatProgress > 0) {
        this.setCombatProgress(Math.max(0, this.combatProgress - dt), duration);
        if (this.combatProgress < 1e-9) {
          this.setCombatProgress(0, duration);
          if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = 0;
        }
        return;
      }
      const goal = this.deploymentGoal;
      this.move(goal, dt, speed, obstacles);
      if (!this.returning) this.consumeMovement(before);
      const distance = groundDistanceSquared(this.pos, goal);
      if (distance < 1e-8 || (!this.returning && this.settledNearSite(distance, dt))) {
        if (this.returning) this.withdrawn = true;
        this.setTravelGoal(null, null);
      }
      return;
    }
    if (this.returning || this.supply <= 0) return;

    if (this.patrolCenter) {
      const angle = this.patrolAngle + speed * dt / AIRCRAFT_PATROL_RADIUS;
      const next = this.patrolPosition(this.patrolCenter, angle);
      moveOnArena(this, next, speed * dt, obstacles, this.movementBounds, { waitAtBlockedGoal: false });
      if (groundDistanceSquared(this.pos, next) < 1e-8) {
        this.patrolAngle = angle % (Math.PI * 2);
        this.mesh.rotation.set(0, -this.patrolAngle, -0.22);
      } else {
        this.faceMovement(before, dt);
      }
      this.consumeMovement(before);
      return this.attack(findAttackTarget(this, null), cooldownOverrun);
    }

    const aim = findAttackTarget(this, this.counterTarget);
    if (aim !== this.counterTarget) this.counterTarget = null;
    if (aim) this.face(aim.pos);
    if (duration > 0) {
      const setUp = this.setupOnArrival || !!aim;
      const next = this.combatProgress + (setUp ? dt : -dt);
      const progress = next + 1e-9 >= duration ? duration : next <= 1e-9 ? 0 : next;
      this.setCombatProgress(progress, duration);
      if (progress === 0 && this.airDefenseTurret) this.airDefenseTurret.rotation.y = 0;
      if (progress < duration) return;
    }
    return this.attack(aim, cooldownOverrun);
  }

  private consumeMovement(from: GroundPoint): void {
    this.consumeSupply(Math.sqrt(groundDistanceSquared(from, this.pos)) * this.stats.moveSupply);
  }

  private consumeSupply(cost: number): void {
    this.supply = Math.max(0, this.supply - cost);
  }

  /** 棋子已进到据点外侧时，可在落点受阻后就近完成部署。 */
  private settledNearSite(distance: number, dt: number): boolean {
    const area = this.arrivalArea;
    if (!area) return false;
    if (groundDistanceSquared(this.pos, area.pos) > area.radius ** 2) {
      this.bestArrivalDistance = Infinity;
      this.arrivalWait = 0;
      return false;
    }
    if (distance < this.bestArrivalDistance - 0.0025) {
      this.bestArrivalDistance = distance;
      this.arrivalWait = 0;
    } else {
      this.arrivalWait += dt;
    }
    return this.arrivalWait >= 1;
  }

  private setCombatProgress(progress: number, duration: number): void {
    this.combatProgress = progress;
    if (this.deploymentWeapon) {
      this.deploymentWeapon.rotation.x = THREE.MathUtils.lerp(this.travelAngle, this.combatAngle, progress / duration);
    }
  }

  inAttackRange(target: AttackTarget): boolean {
    const reach = this.stats.range + (target.kind === 'base' ? target.radius : 0);
    return this.canEngage(target.pos.y, target) && groundDistanceSquared(this.pos, target.pos) <= reach ** 2;
  }

  canEngage(altitude: number, target?: Pick<AttackTarget, 'model' | 'pieceType'>): boolean {
    return canEngageTarget(this.stats, altitude, target);
  }

  private attack(aim: AttackTarget | null, cooldownOverrun: number): Engagement | undefined {
    if (!aim || this.supply <= 0 || !this.inAttackRange(aim)) return;
    if (this.attackTimer > 0) return { target: aim, fired: false };

    const multiplier = THREE.MathUtils.lerp(BATTLE.minPenetrationMultiplier, BATTLE.maxPenetrationMultiplier, Math.random());
    const sniperHit = isSniperInfantry(this.stats.model) && aim.pieceType === '兵';
    const damage = sniperHit || this.stats.armorPen * multiplier >= aim.armor ? this.stats.damage : 1;
    this.attackTimer = Math.max(0, 1 / Math.max(0.1, this.stats.attackSpeed) - cooldownOverrun);
    this.consumeSupply(this.stats.attackSupply);
    return { target: aim, fired: true, damage };
  }

  private face(point: GroundPoint): void {
    const direction = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
    if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = direction - this.mesh.rotation.y;
    else this.mesh.rotation.y = direction;
  }

  private patrolPosition(center: GroundPoint, angle: number): GroundPoint {
    return {
      x: center.x + Math.cos(angle) * AIRCRAFT_PATROL_RADIUS,
      z: center.z + Math.sin(angle) * AIRCRAFT_PATROL_RADIUS,
    };
  }

  private move(goal: GroundPoint, dt: number, speed: number, obstacles: readonly Footprint[]): void {
    const before = { x: this.pos.x, z: this.pos.z };
    const navigation = this.navigation ??= { route: [], bestDistance: Infinity, stalled: 0 };
    const waypoint = navigation.route[0];
    const destination = waypoint ?? goal;
    moveOnArena(this, destination, speed * dt, obstacles, this.movementBounds);
    const distance = Math.sqrt(groundDistanceSquared(this.pos, destination));
    if (waypoint && distance < 1e-4) {
      navigation.route.shift();
      navigation.bestDistance = Infinity;
      navigation.stalled = 0;
    } else if (distance < navigation.bestDistance - 0.04) {
      navigation.bestDistance = distance;
      navigation.stalled = 0;
    } else if ((navigation.stalled += dt) >= 0.8) {
      const blockedGoal = obstacles.some((o) => o !== this && overlaps(goal, this.radius, o));
      navigation.route = blockedGoal ? [] : findLocalDetour(this, goal, obstacles, this.movementBounds);
      navigation.bestDistance = Infinity;
      navigation.stalled = 0;
    }
    this.faceMovement(before, dt);
  }

  private faceMovement(from: GroundPoint, dt: number): void {
    if (this.pos.x === from.x && this.pos.z === from.z) return;
    const facing = Math.atan2(this.pos.x - from.x, this.pos.z - from.z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
