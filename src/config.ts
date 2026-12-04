// ============ 龙与鹰 · 全局配置 ============

import {
  loadEditorTable,
  MAX_UNIT_STARS,
  unitDefsFromTable,
  UnitDef,
} from './data/EditorData';
import { EFFECT_CARDS } from './data/EffectCards';
import type { CardDef } from './data/EffectCards';

export type Team = 'ally' | 'enemy';
export type AIDifficulty = 'easy' | 'normal' | 'hard';
export const DEFAULT_AI_DIFFICULTY: AIDifficulty = 'easy';
export const AI_DEPLOY_COOLDOWN: Record<AIDifficulty, number> = { easy: 3, normal: 2, hard: 1 };
export const AI_TOWN_SEARCH_WAIT = 5;

export interface MatchResult {
  winner: Team | null;
  reason: 'main-base-destroyed';
}

export const MAIN_BASE_HP = 1000;
export const BASE_PROGRESSION = { startLevel: 1, maxLevel: MAX_UNIT_STARS, upgradeCostStep: 5 };

export function getBaseUpgradeCost(arena: ArenaMap, level: number): number | undefined {
  if (level < BASE_PROGRESSION.startLevel || level >= BASE_PROGRESSION.maxLevel) return undefined;
  return arena.firstUpgradeCost + (level - BASE_PROGRESSION.startLevel) * BASE_PROGRESSION.upgradeCostStep;
}

/** 兵种定义（微数据库） */
export type { UnitDef };

/** 兵种属性（来自微数据库） */
export type UnitStats = UnitDef;

export const MAP_SCALE = 2;
export const TOWN_VISION_RADIUS = 10;
export const TOWN_COVER_RADIUS = 5;
export const TOWN_MIN_SPACING = 10;
const BASE_ARENA_WIDTH = 32;
const BASE_ARENA_DEPTH = 36;

export const ARENA_MAPS = {
  small: { name: '小型', width: BASE_ARENA_WIDTH * MAP_SCALE, depth: BASE_ARENA_DEPTH * MAP_SCALE, townRows: 1, townColumns: 3, largeTownsPerSide: 1, baseVision: 10, firstUpgradeCost: 10, puddleCount: 3 },
  medium: { name: '中型', width: 48 * MAP_SCALE, depth: 54 * MAP_SCALE, townRows: 2, townColumns: 3, largeTownsPerSide: 2, baseVision: 15, firstUpgradeCost: 20, puddleCount: 6 },
  large: { name: '大型', width: 72 * MAP_SCALE, depth: 80 * MAP_SCALE, townRows: 3, townColumns: 4, largeTownsPerSide: 3, baseVision: 20, firstUpgradeCost: 30, puddleCount: 9 },
} as const;

export type ArenaSize = keyof typeof ARENA_MAPS;
export type ArenaMap = (typeof ARENA_MAPS)[ArenaSize];

export function getArenaViewScale({ width, depth }: ArenaMap): number {
  return Math.max(width / BASE_ARENA_WIDTH, depth / BASE_ARENA_DEPTH);
}

export const ELIXIR = {
  start: 5,
  regenPerSec: 0.2, // 基础速度：5 秒生成 1 点
  bonusPerTown: 0.1,
  bonusPerLargeTown: 0.3,
};

export function regenerateElixir(current: number, dt: number, bonus: number): number {
  const rate = ELIXIR.regenPerSec * (1 + bonus);
  return current + rate * dt;
}

/** 阵营色：龙方（ally）红旗、鹰方（enemy）蓝旗 */
export const TEAM_COLORS: Record<Team, number> = { ally: 0xe63946, enemy: 0x3a86ff };

/** 占领规则：进攻方进入据点范围，且范围内无对手、无交火时计时。 */
export const OCCUPY = {
  siteRadius: 4.5,
  largeTownRadius: 6.6,
  townEngageDistance: 5,
  largeTownEngageDistance: 6.6,
  townStageTime: 10,
};

/** 战场规则 */
export const BATTLE = {
  spawnProtection: 1, // 部署保护（秒）
  penetrationOutcomes: [
    { multiplier: 1, chancePercent: 60 },
    { multiplier: 2, chancePercent: 30 },
    { multiplier: 3, chancePercent: 10 },
  ] as const,
};

export function rollPenetrationMultiplier(): number {
  const [single, double, triple] = BATTLE.penetrationOutcomes;
  const roll = Math.random() * 100;
  if (roll < single.chancePercent) return single.multiplier;
  if (roll < single.chancePercent + double.chancePercent) return double.multiplier;
  return triple.multiplier;
}

export function penetrationChance(basePenetration: number, armor: number): number {
  const chancePercent = BATTLE.penetrationOutcomes.reduce((total, outcome) => {
    return basePenetration * outcome.multiplier >= armor ? total + outcome.chancePercent : total;
  }, 0);
  return chancePercent / 100;
}


// ---------- 兵种数据库缓存（来自编辑器的单表，按阵营行拆分） ----------
let allyDefs: UnitDef[] = [];
let enemyDefs: UnitDef[] = [];

function refreshUnitDefs(): void {
  const table = loadEditorTable();
  const parsed = unitDefsFromTable(table);
  allyDefs = parsed.ally;
  enemyDefs = parsed.enemy;
}

refreshUnitDefs();

/** 重新从 localStorage 读取兵种数据（编辑器关闭后调用） */
export function reloadUnitDefs(): void {
  refreshUnitDefs();
}

/** 取某阵营的全部兵种 */
export function getUnitDefs(team: Team): UnitDef[] {
  return team === 'ally' ? allyDefs : enemyDefs;
}

export function getCardDefs(team: Team): CardDef[] {
  return [...getUnitDefs(team), ...EFFECT_CARDS[team]];
}

/** 取某阵营的指定兵种 */
export function getUnitDef(team: Team, id: string): UnitDef | undefined {
  return getUnitDefs(team).find((u) => u.id === id);
}

/** 兼容旧接口：默认取龙方（我方）兵种，按 id 索引 */
export function unitDefMap(team: Team): Record<string, UnitDef> {
  return Object.fromEntries(getUnitDefs(team).map((u) => [u.id, u]));
}
