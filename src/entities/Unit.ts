import * as THREE from 'three';
import { ArenaMap, BATTLE, Team, UnitStats, rollPenetrationMultiplier } from '../config';
import { approachPoint, canTravelDirectly, clampToArena, findArenaRoute, Footprint, GroundPoint, groundDistanceSquared, moveOnArena, overlaps } from '../core/Arena';
import { aircraftPatrolRadius, isTransport, canEngageTarget, deploysOnArrival, isPatrolAircraft, isSniperInfantry, pieceFamily, type PieceDesign } from '../models/PieceDesign';
import {
  AIR_DEFENSE_COMBAT_ANGLE, AIR_DEFENSE_INFANTRY_COMBAT_ANGLE, AIR_DEFENSE_TURRET_NAME, ARTILLERY_BARREL_NAME,
  ARTILLERY_COMBAT_ANGLE, DEPLOYMENT_WEAPON_NAME, INFANTRY_WEAPON_COMBAT_ANGLE, TANK_TURRET_NAME,
} from '../models/UnitModels';

export type AttackTarget = Footprint & {
  id: string;
  kind: 'unit' | 'base' | 'missile';
  onShot?: () => void;
  timeToGroundImpact?: () => number;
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
  goal: GroundPoint | null;
  replanWait: number;
}

export class Unit implements Footprint {
  hp: number;
  supply: number;
  readonly flying: boolean;
  readonly patrolAircraft: boolean;
  readonly pos: THREE.Vector3;
  flightOffset = 0; // 临时避让高度，以卡牌飞行高度为基准。
  returning = false;
  withdrawn = false;

  private readonly setupOnArrival: boolean;
  private readonly consumesFlightSupply: boolean;
  private readonly movementBounds: { width: number; depth: number };
  private spawnProtection = BATTLE.spawnProtection;
  private attackTimer = 0;
  private destination: GroundPoint | null = null;
  private arrivalArea?: Footprint;
  private deploymentGoal: GroundPoint | null = null;
  private counterTarget: AttackTarget | null = null;
  private pursuitTarget: AttackTarget | null = null;
  private bestArrivalDistance = Infinity;
  private arrivalWait = 0;
  private patrolCenter: GroundPoint | null = null;
  private patrolAngle = 0;
  private readonly patrolRadius: number;
  private readonly deploymentWeapon?: THREE.Object3D;
  private readonly travelAngle: number;
  private readonly combatAngle: number;
  private readonly airDefenseTurret?: THREE.Object3D;
  private readonly tankTurret?: THREE.Object3D;
  private readonly turretPosition = new THREE.Vector3();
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
    this.patrolRadius = aircraftPatrolRadius(stats);
    this.consumesFlightSupply = this.flying && (pieceFamily(stats.model) === 'helicopter' ||
      (this.patrolAircraft && this.patrolRadius === 0));
    this.setupOnArrival = deploysOnArrival(stats.model);
    const margin = isTransport(stats.model) ? 2 * radius : this.patrolRadius ? 2 * (this.patrolRadius + radius + 0.05) : 0;
    this.movementBounds = { width: arena.width + margin, depth: arena.depth + margin };
    this.pos = new THREE.Vector3(entry.x, stats.flightAltitude, entry.z);
    if (isTransport(stats.model)) this.setTravelGoal(destination, destination);
    else this.orderMovement(destination, arrivalArea);
    if (this.deploymentGoal) this.mesh.rotation.y = Math.atan2(this.deploymentGoal.x - entry.x, this.deploymentGoal.z - entry.z);
    const artilleryBarrel = mesh.getObjectByName(ARTILLERY_BARREL_NAME);
    this.deploymentWeapon = artilleryBarrel ?? mesh.getObjectByName(DEPLOYMENT_WEAPON_NAME);
    this.travelAngle = this.deploymentWeapon?.rotation.x ?? 0;
    this.airDefenseTurret = stats.airDefense ? mesh.getObjectByName(AIR_DEFENSE_TURRET_NAME) : undefined;
    this.tankTurret = mesh.getObjectByName(TANK_TURRET_NAME);
    this.combatAngle = artilleryBarrel ? ARTILLERY_COMBAT_ANGLE : this.airDefenseTurret ? AIR_DEFENSE_COMBAT_ANGLE
      : stats.airDefense && pieceFamily(stats.model) === 'infantry' ? AIR_DEFENSE_INFANTRY_COMBAT_ANGLE : INFANTRY_WEAPON_COMBAT_ANGLE;
    if (this.deploymentWeapon && stats.deploymentTime === 0) this.deploymentWeapon.rotation.x = this.combatAngle;
  }

  alive(): boolean {
    return this.hp > 0 && !this.withdrawn;
  }

  get isDeploying(): boolean {
    return this.returning || this.deploymentGoal !== null || this.needsToCloseRange() ||
      (this.setupOnArrival && this.combatProgress < this.stats.deploymentTime);
  }

  get isCounterattacking(): boolean {
    return this.pursuitTarget !== null;
  }

  get orderedDestination(): Readonly<GroundPoint> | null {
    return this.destination;
  }

  get isChangingDeployment(): boolean {
    return this.combatProgress > 0 && this.combatProgress < this.stats.deploymentTime;
  }

  get orderedPatrol(): Readonly<GroundPoint> | null {
    return this.patrolCenter;
  }

  get canReceiveOrders(): boolean {
    return !isTransport(this.stats.model) && this.alive() && !this.returning && this.supply > 0;
  }

  orderMovement(destination: GroundPoint, arrivalArea?: Footprint): void {
    if (!this.canReceiveOrders) return;
    this.patrolCenter = this.patrolRadius > 0 ? destination : null;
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
    this.pursuitTarget = null;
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
    this.pursuitTarget = null;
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

  takeDamage(damage: number, attacker?: AttackTarget, canPursue = false): void {
    if (!this.alive()) return;
    if (this.spawnProtection === 0) this.hp -= damage;
    if (!this.canReceiveOrders || this.pursuitTarget || !attacker?.alive() || attacker.team === this.team) return;
    const inRange = this.inAttackRange(attacker);
    const pursue = canPursue && !inRange && this.stats.range > 0 && (this.stats.speed ?? 2.2) > 0 && this.canEngage(attacker.pos.y, attacker);
    if (!pursue && (!this.deploymentGoal || !inRange)) return;
    this.orderMovementCleanup();
    this.setTravelGoal(null, null);
    this.counterTarget = attacker;
    if (pursue) this.pursuitTarget = attacker;
  }

  update(
    dt: number,
    obstacles: readonly Footprint[],
    findAttackTarget: (unit: Unit, counterTarget: AttackTarget | null) => AttackTarget | null,
    raining: boolean,
    canSeeTarget: (team: Team, target: AttackTarget) => boolean,
  ): Engagement | undefined {
    const remainingCooldown = this.attackTimer - dt;
    const cooldownOverrun = this.attackTimer > 0 ? Math.max(0, -remainingCooldown) : 0;
    this.attackTimer = remainingCooldown > 1e-9 ? remainingCooldown : 0;

    const duration = this.stats.deploymentTime;
    const speed = (this.stats.speed ?? 2.2) * (raining && !this.flying ? this.stats.rainResistance / 10 : 1);
    if (this.consumesFlightSupply && !this.returning) this.consumeSupply(speed * this.stats.moveSupply * dt);
    const before = { x: this.pos.x, z: this.pos.z };
    const pursuit = this.pursuitTarget;
    if (pursuit && (!this.canReceiveOrders || !pursuit.alive() || !this.canEngage(pursuit.pos.y, pursuit) || !canSeeTarget(this.team, pursuit))) {
      this.pursuitTarget = null;
      this.counterTarget = null;
      this.navigation = null;
      if (this.patrolRadius && !this.patrolCenter && this.canReceiveOrders) {
        const yaw = this.mesh.rotation.y;
        this.startPatrol({ x: this.pos.x + Math.sin(yaw), z: this.pos.z + Math.cos(yaw) });
      }
    }
    const chase = this.needsToCloseRange() ? this.pursuitTarget : null;
    const goal = chase?.pos ?? this.deploymentGoal;
    if (goal) {
      this.turnTankTurret(0, dt);
      if (this.combatProgress > 0) {
        this.setCombatProgress(Math.max(0, this.combatProgress - dt), duration);
        if (this.combatProgress < 1e-9) {
          this.setCombatProgress(0, duration);
          if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = 0;
        }
        return;
      }
      const range = chase ? this.stats.range - Math.min(0.25, this.stats.range / 10) : 0;
      this.move(goal, dt, speed, obstacles, range);
      if (!this.returning && !this.consumesFlightSupply) this.consumeMovement(before);
      const distance = groundDistanceSquared(this.pos, goal);
      if (!chase && (distance < 1e-8 || (!this.returning && this.settledNearSite(goal, dt, obstacles)))) {
        if (this.returning) this.withdrawn = true;
        this.setTravelGoal(null, null);
      }
      return;
    }
    if (this.returning || this.supply <= 0) return;
    if (this.pursuitTarget) {
      if (this.patrolRadius && (this.navigation || !this.patrolCenter)) this.startPatrol(this.pursuitTarget.pos);
      this.navigation = null;
    }

    if (this.patrolCenter) {
      const angle = this.patrolAngle + speed * dt / this.patrolRadius;
      const next = this.patrolPosition(this.patrolCenter, angle);
      moveOnArena(this, next, speed * dt, obstacles, this.movementBounds, { waitAtBlockedGoal: false });
      if (groundDistanceSquared(this.pos, next) < 1e-8) {
        this.patrolAngle = angle % (Math.PI * 2);
        this.mesh.rotation.set(0, -this.patrolAngle, -0.22);
      } else {
        this.faceMovement(before, dt);
      }
      this.consumeMovement(before);
      return this.attack(findAttackTarget(this, this.pursuitTarget), cooldownOverrun);
    }

    const aim = findAttackTarget(this, this.pursuitTarget ?? this.counterTarget);
    if (aim !== this.counterTarget) this.counterTarget = null;
    const aimed = !aim || this.faceTarget(aim.pos, dt);
    if (duration > 0) {
      const setUp = this.setupOnArrival || !!aim;
      const next = this.combatProgress + (setUp ? dt : -dt);
      const progress = next + 1e-9 >= duration ? duration : next <= 1e-9 ? 0 : next;
      this.setCombatProgress(progress, duration);
      if (progress === 0 && this.airDefenseTurret) this.airDefenseTurret.rotation.y = 0;
      if (progress < duration) return;
    }
    if (aim && !aimed) return { target: aim, fired: false };
    return this.attack(aim, cooldownOverrun);
  }

  private consumeMovement(from: GroundPoint): void {
    this.consumeSupply(Math.sqrt(groundDistanceSquared(from, this.pos)) * this.stats.moveSupply);
  }

  private consumeSupply(cost: number): void {
    this.supply = Math.max(0, this.supply - cost);
  }

  private needsToCloseRange(): boolean {
    const target = this.pursuitTarget;
    if (!target || this.inAttackRange(target)) return false;
    if (!this.patrolCenter) return true;
    const closestPass = Math.abs(Math.sqrt(groundDistanceSquared(this.patrolCenter, target.pos)) - this.patrolRadius);
    return closestPass > this.stats.range;
  }

  /** 棋子已进到据点外侧时，可在落点受阻后就近完成部署。 */
  private settledNearSite(goal: GroundPoint, dt: number, obstacles: readonly Footprint[]): boolean {
    const area = this.arrivalArea;
    if (!area) return false;
    if (groundDistanceSquared(this.pos, area.pos) > area.radius ** 2 ||
        !obstacles.some((obstacle) => obstacle !== this && overlaps(goal, this.radius, obstacle))) {
      this.bestArrivalDistance = Infinity;
      this.arrivalWait = 0;
      return false;
    }
    const distance = groundDistanceSquared(this.pos, goal);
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

    const multiplier = rollPenetrationMultiplier();
    const sniperHit = isSniperInfantry(this.stats.model) && aim.pieceType === '兵';
    const damage = sniperHit || this.stats.armorPen * multiplier >= aim.armor ? this.stats.damage : 1;
    this.attackTimer = Math.max(0, 1 / Math.max(0.1, this.stats.attackSpeed) - cooldownOverrun);
    this.consumeSupply(this.stats.attackSupply);
    return { target: aim, fired: true, damage };
  }

  private faceTarget(point: GroundPoint, dt: number): boolean {
    if (this.tankTurret) {
      const pivot = this.tankTurret.getWorldPosition(this.turretPosition);
      const yaw = Math.atan2(point.x - pivot.x, point.z - pivot.z) - this.mesh.rotation.y;
      return this.turnTankTurret(yaw, dt);
    }
    const direction = Math.atan2(point.x - this.pos.x, point.z - this.pos.z);
    if (this.airDefenseTurret) this.airDefenseTurret.rotation.y = direction - this.mesh.rotation.y;
    else this.mesh.rotation.y = direction;
    return true;
  }

  private turnTankTurret(yaw: number, dt: number): boolean {
    const turret = this.tankTurret;
    if (!turret) return true;
    const delta = yaw - turret.rotation.y;
    const difference = Math.atan2(Math.sin(delta), Math.cos(delta));
    const step = 4.5 * dt;
    turret.rotation.y += THREE.MathUtils.clamp(difference, -step, step);
    return Math.abs(difference) <= step;
  }

  private patrolPosition(center: GroundPoint, angle: number): GroundPoint {
    return {
      x: center.x + Math.cos(angle) * this.patrolRadius,
      z: center.z + Math.sin(angle) * this.patrolRadius,
    };
  }

  private startPatrol(toward: GroundPoint): void {
    const angle = Math.atan2(toward.z - this.pos.z, toward.x - this.pos.x);
    this.patrolCenter = clampToArena(this.patrolPosition(this.pos, angle + Math.PI), this.patrolRadius + this.radius, this.movementBounds);
    this.patrolAngle = Math.atan2(this.pos.z - this.patrolCenter.z, this.pos.x - this.patrolCenter.x);
  }

  private move(goal: GroundPoint, dt: number, speed: number, obstacles: readonly Footprint[], stopDistance: number): void {
    const amount = speed * dt;
    if (amount <= 0) return;
    const before = { x: this.pos.x, z: this.pos.z };
    const navigation = this.navigation ??= { route: [], goal: null, replanWait: 0 };
    navigation.replanWait -= dt;
    const direct = approachPoint(this.pos, goal, stopDistance);
    if (navigation.replanWait <= 0) {
      navigation.replanWait = 0.12;
      if (navigation.goal && groundDistanceSquared(navigation.goal, goal) > 1) navigation.route = [];
      const waypoint = navigation.route[0];
      const lookahead = waypoint ? 1.5 + this.radius : 2 + this.radius;
      if (!canTravelDirectly(this, waypoint ?? direct, obstacles, this.movementBounds, lookahead)) {
        navigation.route = findArenaRoute(this, goal, obstacles, this.movementBounds, stopDistance);
        navigation.goal = { x: goal.x, z: goal.z };
        navigation.replanWait = navigation.route.length ? 0.35 : 0.9;
      }
    }
    const waypoint = navigation.route[0];
    moveOnArena(this, waypoint ?? direct, amount, obstacles, this.movementBounds, { steer: !waypoint });
    if (waypoint && groundDistanceSquared(this.pos, waypoint) < 1e-8) navigation.route.shift();
    this.faceMovement(before, dt);
  }

  private faceMovement(from: GroundPoint, dt: number): void {
    if (this.pos.x === from.x && this.pos.z === from.z) return;
    const facing = Math.atan2(this.pos.x - from.x, this.pos.z - from.z);
    const delta = facing - this.mesh.rotation.y;
    this.mesh.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, 12 * dt);
  }
}
