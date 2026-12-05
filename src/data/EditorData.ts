// ============ 微数据库：单表棋子参数（含阵营区分） ============
// 单张表格：列 = 兵种棋子（可扩展），行 = 棋子属性（可扩展）。
// 「阵营」行区分归属：0 = 龙方(ally)，1 = 鹰方(enemy)。
// 单元格兼容数字与文本；数据保存 localStorage，可导出 JSON。

import { FIGHTER_ALTITUDE, GROUND_ATTACK_ALTITUDE_OFFSET, RECON_ALTITUDES, PieceDesign, defaultRainResistance, highAltitudeInterceptCeiling, isAirDefenseDesign, isAirDefenseInfantry, isAntiTankInfantry, isFighterDesign, isGroundAttackFighter, isReconDesign, pieceFamily, resolvePieceDesign, targetsOnlyVehicles, targetsVehiclesAndHelicopters } from '../models/PieceDesign';
import defaultPieces from './default-pieces.json';
import v29PieceBalance from './v29-piece-balance.json';
import v31PieceBalance from './v31-piece-balance.json';
import v42PieceSpeeds from './v42-piece-speeds.json';
import v43PieceSpeeds from './v43-piece-speeds.json';
import v44PieceSpeeds from './v44-piece-speeds.json';
import v45PieceArmor from './v45-piece-armor.json';

export interface EditorTable {
  /** 列：兵种棋子名称 */
  columns: string[];
  /** 行：棋子属性名称（包含「阵营」行） */
  rows: string[];
  /** 单元格：cells[rowIndex][colIndex]（数字或文本） */
  cells: Array<Array<string | number>>;
}

/** 由表格解析出的兵种定义（供游戏使用） */
export interface UnitDef {
  id: string;
  name: string;
  cost: number;
  stars: number;
  hp: number;
  damage: number;
  armor: number; // 装甲（防御）
  armorPen: number; // 破甲（穿透）
  range: number; // 射程（世界单位）
  flightAltitude: number; // 棋子离地高度（世界单位）
  maxTargetAltitude: number; // 可攻击目标的最高离地高度（世界单位）
  airDefense: boolean; // 地面防空，只攻击空中目标
  attackSpeed: number; // 攻速：每秒攻击次数
  deploymentTime: number; // 战斗姿态和行进姿态之间的转换时间（秒）
  visionRange: number; // 视野（世界单位）
  supply: number;
  moveSupply: number; // 每个世界单位
  attackSupply: number; // 每次开火
  rainResistance: number; // 1–10 对应 10%–100% 移速
  pieceType: string;
  attackPriority: string;
  model: PieceDesign;
  scale: number;
  speed?: number; // 移动速度（世界单位/秒）
  flying?: boolean;
}

const STORAGE_KEY = 'long-eagle-editor-v63';
const V62_STORAGE_KEY = 'long-eagle-editor-v62';
const V61_STORAGE_KEY = 'long-eagle-editor-v61';
const V60_STORAGE_KEY = 'long-eagle-editor-v60';
const V59_STORAGE_KEY = 'long-eagle-editor-v59';
const V58_STORAGE_KEY = 'long-eagle-editor-v58';
const V57_STORAGE_KEY = 'long-eagle-editor-v57';
const V56_STORAGE_KEY = 'long-eagle-editor-v56';
const V55_STORAGE_KEY = 'long-eagle-editor-v55';
const V54_STORAGE_KEY = 'long-eagle-editor-v54';
const V53_STORAGE_KEY = 'long-eagle-editor-v53';
const V52_STORAGE_KEY = 'long-eagle-editor-v52';
const V51_STORAGE_KEY = 'long-eagle-editor-v51';
const V50_STORAGE_KEY = 'long-eagle-editor-v50';
const V49_STORAGE_KEY = 'long-eagle-editor-v49';
const V48_STORAGE_KEY = 'long-eagle-editor-v48';
const V47_STORAGE_KEY = 'long-eagle-editor-v47';
const V46_STORAGE_KEY = 'long-eagle-editor-v46';
const V45_STORAGE_KEY = 'long-eagle-editor-v45';
const V44_STORAGE_KEY = 'long-eagle-editor-v44';
const V43_STORAGE_KEY = 'long-eagle-editor-v43';
const V42_STORAGE_KEY = 'long-eagle-editor-v42';
const V41_STORAGE_KEY = 'long-eagle-editor-v41';
const V40_STORAGE_KEY = 'long-eagle-editor-v40';
const V39_STORAGE_KEY = 'long-eagle-editor-v39';
const V38_STORAGE_KEY = 'long-eagle-editor-v38';
const V37_STORAGE_KEY = 'long-eagle-editor-v37';
const V36_STORAGE_KEY = 'long-eagle-editor-v36';
const V35_STORAGE_KEY = 'long-eagle-editor-v35';
const V34_STORAGE_KEY = 'long-eagle-editor-v34';
const V33_STORAGE_KEY = 'long-eagle-editor-v33';
const V32_STORAGE_KEY = 'long-eagle-editor-v32';
const V31_STORAGE_KEY = 'long-eagle-editor-v31';
const V30_STORAGE_KEY = 'long-eagle-editor-v30';
const V29_STORAGE_KEY = 'long-eagle-editor-v29';
const V28_STORAGE_KEY = 'long-eagle-editor-v28';
const V27_STORAGE_KEY = 'long-eagle-editor-v27';
const V26_STORAGE_KEY = 'long-eagle-editor-v26';
const V25_STORAGE_KEY = 'long-eagle-editor-v25';
const V24_STORAGE_KEY = 'long-eagle-editor-v24';
const V23_STORAGE_KEY = 'long-eagle-editor-v23';
const V22_STORAGE_KEY = 'long-eagle-editor-v22';
const V21_STORAGE_KEY = 'long-eagle-editor-v21';
const V20_STORAGE_KEY = 'long-eagle-editor-v20';
const V19_STORAGE_KEY = 'long-eagle-editor-v19';
const V18_STORAGE_KEY = 'long-eagle-editor-v18';
const V17_STORAGE_KEY = 'long-eagle-editor-v17';
const V16_STORAGE_KEY = 'long-eagle-editor-v16';
const V15_STORAGE_KEY = 'long-eagle-editor-v15';
const V14_STORAGE_KEY = 'long-eagle-editor-v14';
const V13_STORAGE_KEY = 'long-eagle-editor-v13';
const V12_STORAGE_KEY = 'long-eagle-editor-v12';
const V11_STORAGE_KEY = 'long-eagle-editor-v11';
const V10_STORAGE_KEY = 'long-eagle-editor-v10';
const V9_STORAGE_KEY = 'long-eagle-editor-v9';
const V8_STORAGE_KEY = 'long-eagle-editor-v8';
const V7_STORAGE_KEY = 'long-eagle-editor-v7';
const V6_STORAGE_KEY = 'long-eagle-editor-v6';
const V5_STORAGE_KEY = 'long-eagle-editor-v5';
const V4_STORAGE_KEY = 'long-eagle-editor-v4';
const V3_STORAGE_KEY = 'long-eagle-editor-v3';
const V2_STORAGE_KEY = 'long-eagle-editor-v2';
const STRYKER_NAME = '“斯特赖克”装甲车';
const PGZ_09_NAME = 'PGZ-09式双管35mm自行高炮';
const V41_NEW_PIECES = ['100式主战坦克', '100式支援战车'];
const V47_NEW_PIECES = ['M-ATV防地雷反伏击车', '红箭-10履带式反坦克导弹车'];
const V48_NEW_PIECES = ['63A式水陆两用坦克', 'ACV-30火力支援型'];
const V49_NEW_PIECES = ['PCL-171型车载榴弹炮'];
const V50_NEW_PIECES = ['RQ-4高空长航时无人侦察机', 'AV-8B“鹞II”攻击机'];
const V40_PREVIOUS_TANK_STARS = {
  '59式中型坦克': 3,
  '96主战坦克': 4,
  '99式主战坦克': 5,
  'M10“布克”战车': 4,
  'M1主战坦克': 5,
};
const V38_PREVIOUS_WHEELED_AIR_DEFENSE_HP = {
  'AN/TWQ-1 复仇者': 25,
  '625型弹炮结合近程防空系统': 27,
  'M-SHORAD 近程防空系统': 32,
  '红旗-16F（HQ-16F）中远程防空反导导弹': 26,
  'MIM-104“爱国者”（Patriot）防空导弹': 26,
  '红旗-9（HQ-9）': 36,
  '“台风”中程打击系统-标准6': 36,
};
const V15_AIR_DEFENSE_INFANTRY = ['前卫-12（QW-12）便携式防空导弹', 'FIM-92“毒刺”（Stinger）便携式防空导弹'];
const SNIPER_INFANTRY = ['QBU-203型7.62毫米高精度狙击步枪', 'MK22先进狙击步枪（ASR）'];
const V15_NEW_PIECES = [...SNIPER_INFANTRY, ...V15_AIR_DEFENSE_INFANTRY];
const V14_NEW_PIECES = ['红箭-12（HJ-12）', 'FGM-148“标枪”'];
const V19_NEW_PIECES = ['歼-10', 'F-16'];
const V23_NEW_PIECES = ['歼侦-8F 侦察机', 'U-2 高空侦察机'];
const V24_NEW_PIECES = ['歼-10-对地', 'F-16-对地'];
const V25_NEW_PIECES = ['歼-20', 'F-22', '歼-35A', 'F-35A', 'F-15', '歼-11', 'F-14', '歼-8', '歼-7'];
const V26_NEW_PIECES = ['歼轰-7A 飞豹', 'F-117A 夜鹰'];
const V26_PREVIOUS_BALANCE: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  '猛士三代': { speed: 4 },
  '悍马': { speed: 4 },
  'ZBL-08式轮式步兵战车': { hp: 20 },
  '“斯特赖克”装甲车': { hp: 20 },
  'M10“布克”战车': { hp: 31, range: 5 },
  'M777榴弹炮': { deploymentTime: 9 },
  'AH-1Z 蝰蛇': { attackSpeed: 0.75, range: 7.5, visionRange: 8 },
  '625型弹炮结合近程防空系统': { attackSpeed: 1.3 },
  'M163 火神防空车': { attackSpeed: 2 },
  'PGZ-09式双管35mm自行高炮': { attackSpeed: 1.6 },
  '红旗-17防空导弹': { attackSpeed: 1.8 },
  'AN/TWQ-1 复仇者': { attackSpeed: 0.9 },
  '歼轰-7A 飞豹': { attackSpeed: 0.34 },
};
const V20_NEW_PIECES = [
  '红旗-16F（HQ-16F）中远程防空反导导弹', 'MIM-104“爱国者”（Patriot）防空导弹',
  '红旗-9（HQ-9）', '“台风”中程打击系统-标准6',
];
const V20_PREVIOUS_AIR_DEFENSE_DAMAGE: Partial<Record<PieceDesign, number>> = {
  pgz09: 45, m163: 36, hq17: 52, avenger: 41, type625: 37, mshorad: 45,
};
const V21_PREVIOUS_STATIONARY_RANGE: Partial<Record<PieceDesign, number>> = {
  hq16f: 16, patriot: 16, hq9: 22, typhon: 22,
};
const V13_NEW_PIECES = ['猛士三代', '悍马'];
const V3_NEW_PIECES = ['PLZ-05自行榴弹炮', 'M109自行榴弹炮'];
const V4_NEW_PIECES = ['ZBL-08式轮式步兵战车', STRYKER_NAME];
const V5_NEW_PIECES = ['59式中型坦克', '15式轻型坦克', '96主战坦克', 'M10“布克”战车'];
const V6_NEW_PIECES = ['PCL-181型车载加榴炮', 'M777榴弹炮'];
const V7_NEW_PIECES = ['直-9W', 'AH-6 小鸟', '直-19', 'AH-1Z 蝰蛇', '直-10', 'AH-64 阿帕奇'];
const V8_AIR_DEFENSE_STATS = {
  [PGZ_09_NAME]: { hp: 100, damage: 19 },
  'M163 火神防空车': { hp: 96, damage: 18 },
  '红旗-17防空导弹': { hp: 112, damage: 38 },
  'AN/TWQ-1 复仇者': { hp: 106, damage: 37 },
  '625型弹炮结合近程防空系统': { hp: 126, damage: 40 },
  'M-SHORAD 近程防空系统': { hp: 122, damage: 39 },
};
const V8_NEW_PIECES = Object.keys(V8_AIR_DEFENSE_STATS);
const V9_DRAGON_AIR_DEFENSE_STATS: Partial<Record<string, Record<string, number>>> = {
  '625型弹炮结合近程防空系统': { stars: 4, cost: 5, hp: 29, damage: 46, armor: 9, range: 13, armorPen: 18, visionRange: 13 },
  [PGZ_09_NAME]: { stars: 2, cost: 3, hp: 24, damage: 37, armor: 7, range: 10, attackSpeed: 1.8, armorPen: 14, visionRange: 10 },
  '红旗-17防空导弹': { stars: 3, cost: 4, hp: 26, damage: 42, armor: 8, range: 14.5, attackSpeed: 0.85, armorPen: 16, visionRange: 14.5 },
};
const V10_BALANCE_STATS = {
  '59式中型坦克': { speed: 2 },
  '15式轻型坦克': { hp: 35, speed: 2 },
  '96主战坦克': { hp: 40, speed: 2 },
  '99式主战坦克': { speed: 2 },
  'M10“布克”战车': { hp: 30, speed: 2 },
  'M1主战坦克': { speed: 2 },
  '04A式履带步战车': { hp: 30, speed: 2 },
  'M2步兵战车': { hp: 30, speed: 2 },
  'PCL-181型车载加榴炮': { speed: 1, deploymentTime: 5 },
  'PLZ-05自行榴弹炮': { hp: 20, speed: 1 },
  'M777榴弹炮': { stars: 3, hp: 15, speed: 1 },
  'M109自行榴弹炮': { hp: 20, speed: 1 },
  'ZBL-08式轮式步兵战车': { speed: 3 },
  '“斯特赖克”装甲车': { speed: 3 },
  'AH-6 小鸟': { speed: 4.8 },
  '直-19': { visionRange: 9 },
  'AH-1Z 蝰蛇': { stars: 3, hp: 28 },
  '直-10': { hp: 34 },
  'AH-64 阿帕奇': { damage: 10 },
  'M163 火神防空车': { speed: 2.85 },
  'AN/TWQ-1 复仇者': { armor: 7, speed: 2.35 },
  'M-SHORAD 近程防空系统': { speed: 2.15 },
};
const V11_WEAPON_STATS = {
  '95式步枪列兵': { damage: 3, attackSpeed: 1 },
  'M4A1卡宾枪步兵': { damage: 3, attackSpeed: 1 },
  '59式中型坦克': { damage: 7, attackSpeed: 0.5 },
  '15式轻型坦克': { damage: 8, attackSpeed: 0.5 },
  '96主战坦克': { damage: 10, attackSpeed: 0.5 },
  '99式主战坦克': { damage: 10, attackSpeed: 0.5 },
  'M10“布克”战车': { damage: 8, attackSpeed: 0.5 },
  'M1主战坦克': { damage: 10, attackSpeed: 0.5 },
  'PCL-181型车载加榴炮': { damage: 10, attackSpeed: 0.5 },
  'PLZ-05自行榴弹炮': { damage: 10, attackSpeed: 0.5 },
  'M777榴弹炮': { damage: 8, attackSpeed: 0.5 },
  'M109自行榴弹炮': { damage: 10, attackSpeed: 0.5 },
  'ZBL-08式轮式步兵战车': { damage: 5, attackSpeed: 1 },
  [STRYKER_NAME]: { damage: 5, attackSpeed: 1 },
};
const V6_RENAMED_PIECES = new Map([['列兵', '95式步枪列兵'], ['新兵', 'M4A1卡宾枪步兵']]);
const BASIC_INFANTRY = ['95式步枪列兵', 'M4A1卡宾枪步兵'];
const V33_NEW_PIECES = ['89式122毫米自行火箭炮', 'PTZ-89自行反坦克炮', 'M142自行火箭炮'];
const V33_PREVIOUS_BALANCE = {
  '89式122毫米自行火箭炮': { attackSpeed: 0.45 },
  'PTZ-89自行反坦克炮': { damage: 18 },
  'M142自行火箭炮': { attackSpeed: 0.42 },
};
const V32_PREVIOUS_STARS = {
  '59式中型坦克': 2, '15式轻型坦克': 3, 'M10“布克”战车': 3, '04A式履带步战车': 2, 'M2步兵战车': 2,
  'PCL-181型车载加榴炮': 4, 'M777榴弹炮': 2, 'PLZ-05自行榴弹炮': 4, 'M109自行榴弹炮': 4,
  [PGZ_09_NAME]: 2, 'M163 火神防空车': 2, 'M-SHORAD 近程防空系统': 4,
};
const V35_PREVIOUS_STARS = {
  '59式中型坦克': 4, 'PCL-181型车载加榴炮': 3, '歼-10-对地': 3,
  [PGZ_09_NAME]: 4, '歼轰-7A 飞豹': 4,
  'M777榴弹炮': 3, 'F-16-对地': 3, 'F-14': 4, 'M163 火神防空车': 4,
  'M-SHORAD 近程防空系统': 3, 'M142自行火箭炮': 3,
};
const V36_PREVIOUS_AIR_DEFENSE_CEILINGS = {
  '红旗-16F（HQ-16F）中远程防空反导导弹': 18,
  'MIM-104“爱国者”（Patriot）防空导弹': 18,
  '红旗-9（HQ-9）': 22,
  '“台风”中程打击系统-标准6': 22,
};
export const MAX_UNIT_STARS = 5;
export const MIN_HELICOPTER_STARS = 2;
export const RECON_STARS = 2;
export const AIR_DEFENSE_DEPLOYMENT_TIME = { min: 1, max: 3 };
export const STAR_LEVEL_ROW = '星级';
export const FLIGHT_ALTITUDE_ROW = '飞行高度';
export const MAX_TARGET_ALTITUDE_ROW = '射高';
export const AIR_DEFENSE_ROW = '防空';
export const PIECE_TYPE_ROW = '类型';
export const ATTACK_PRIORITY_ROW = '优先攻击';
export const DEPLOYMENT_TIME_ROW = '部署时间';
export const LOGISTICS_ROWS = {
  自持力: 'supply', 行动损耗: 'moveSupply', 攻击损耗: 'attackSupply', 雨天抗性: 'rainResistance',
} as const;
const LEGACY_LOGISTICS_ROWS = { 补给: '自持力', 移动耗补给: '行动损耗', 攻击耗补给: '攻击损耗' } as const;
type LogisticsField = (typeof LOGISTICS_ROWS)[keyof typeof LOGISTICS_ROWS];
const logisticsFields = new Set<keyof UnitDef>(Object.values(LOGISTICS_ROWS));

function attackDefaults(model: PieceDesign): { pieceType: string; attackPriority: string } {
  const family = pieceFamily(model);
  if (family === 'recon' || isGroundAttackFighter(model)) return { pieceType: '空', attackPriority: '' };
  if (family === 'helicopter' || family === 'fighter') return { pieceType: '空', attackPriority: '空' };
  const pieceType = family === 'infantry' ? '兵' : '车';
  if (isAirDefenseDesign(model)) return { pieceType, attackPriority: '空' };
  return {
    pieceType,
    attackPriority: family === 'tank' || isAntiTankInfantry(model) || targetsOnlyVehicles(model) || targetsVehiclesAndHelicopters(model) ? '车' : '兵',
  };
}

function defaultAltitude(model: PieceDesign): number {
  if (isReconDesign(model)) return RECON_ALTITUDES[model];
  if (isGroundAttackFighter(model)) return FIGHTER_ALTITUDE - GROUND_ATTACK_ALTITUDE_OFFSET;
  if (isFighterDesign(model)) return FIGHTER_ALTITUDE;
  return pieceFamily(model) === 'helicopter' ? 10 : 0;
}

function defaultTargetAltitude(model: PieceDesign, airDefense: boolean): number {
  if (isReconDesign(model) || isGroundAttackFighter(model)) return 0;
  const ceiling = highAltitudeInterceptCeiling(model);
  if (ceiling !== undefined) return ceiling;
  if (isAirDefenseInfantry(model)) return FIGHTER_ALTITUDE;
  if (targetsVehiclesAndHelicopters(model)) return 10;
  if (!airDefense) return defaultAltitude(model);
  return pieceFamily(model) === 'airDefense' ? FIGHTER_ALTITUDE : 10;
}

export function clampUnitCost(value: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.trunc(value)) : 1;
}

export function minimumUnitStars(model: PieceDesign): number {
  if (isReconDesign(model)) return RECON_STARS;
  const family = pieceFamily(model);
  if (family === 'infantry' || family === 'lightVehicle') return 1;
  return family === 'helicopter' ? MIN_HELICOPTER_STARS : 2;
}

export function clampUnitStars(value: number, model: PieceDesign): number {
  const minimum = minimumUnitStars(model);
  return Number.isFinite(value) ? Math.max(minimum, Math.min(MAX_UNIT_STARS, Math.trunc(value))) : minimum;
}

export function clampDeploymentTime(value: number, airDefense: boolean): number {
  const time = Number.isFinite(value) ? value : 0;
  const { min, max } = AIR_DEFENSE_DEPLOYMENT_TIME;
  return airDefense ? Math.max(min, Math.min(max, time)) : Math.max(0, time);
}

export function isCostRow(name: string): boolean {
  return rowKey(name) === 'cost';
}

/** 阵营行的名称（支持常见别名） */
const TEAM_ROW_NAMES = ['阵营', '所属阵营', '阵营归属', 'team'];

export function isTeamRow(name: string): boolean {
  return TEAM_ROW_NAMES.includes(String(name).trim());
}

export function defaultEditorTable(): EditorTable {
  return structuredClone(defaultPieces);
}

/** 规范化单表：阵营行置顶，更新旧存档的内置名称和属性。 */
export function normalizeTable(t: EditorTable): EditorTable {
  for (const [oldName, name] of [
    ['LAV3装甲车', STRYKER_NAME], ['GZ-09式双管35mm', PGZ_09_NAME], ['89反坦克炮', 'PTZ-89自行反坦克炮'],
  ]) {
    const column = t.columns.indexOf(oldName);
    if (column >= 0 && !t.columns.includes(name)) t.columns[column] = name;
  }
  const teamIdx = t.rows.findIndex(isTeamRow);
  if (teamIdx > 0) {
    const row = t.rows.splice(teamIdx, 1)[0];
    const cells = t.cells.splice(teamIdx, 1)[0];
    t.rows.unshift(row);
    t.cells.unshift(cells);
  }
  for (const [row, values] of t.cells.entries()) {
    const label = t.rows[row].trim();
    if (Object.hasOwn(LEGACY_LOGISTICS_ROWS, label)) {
      const updated = LEGACY_LOGISTICS_ROWS[label as keyof typeof LEGACY_LOGISTICS_ROWS];
      if (!t.rows.some((name) => name.trim() === updated)) t.rows[row] = updated;
    }
    if (label === PIECE_TYPE_ROW || label === ATTACK_PRIORITY_ROW) t.cells[row] = values.map(unitCategory);
  }
  if (!t.rows.some((row) => row.trim() === PIECE_TYPE_ROW)) {
    t.rows.push(PIECE_TYPE_ROW);
    t.cells.push(t.columns.map((name) => attackDefaults(resolvePieceDesign(name)).pieceType));
  }
  if (!t.rows.some((row) => row.trim() === ATTACK_PRIORITY_ROW)) {
    t.rows.push(ATTACK_PRIORITY_ROW);
    t.cells.push(t.columns.map((name) => attackDefaults(resolvePieceDesign(name)).attackPriority));
  }
  if (!t.rows.some((row) => row.trim() === DEPLOYMENT_TIME_ROW)) {
    t.rows.push(DEPLOYMENT_TIME_ROW);
    t.cells.push(t.columns.map(() => 0));
  }
  const starsIndex = t.rows.findIndex((row) => rowKey(row) === 'stars');
  const stars = t.columns.map((name, col) => {
    const value = t.cells[starsIndex]?.[col];
    const model = resolvePieceDesign(name);
    return value === undefined || value === '' ? defaultUnitStars(model) : clampUnitStars(Number(value), model);
  });
  if (starsIndex < 0) {
    t.rows.splice(teamIdx >= 0 ? 1 : 0, 0, STAR_LEVEL_ROW);
    t.cells.splice(teamIdx >= 0 ? 1 : 0, 0, stars);
  } else {
    t.cells[starsIndex] = stars;
  }
  const defenseIndex = t.rows.findIndex((row) => rowKey(row) === 'airDefense');
  const defense = t.columns.map((name, col) => {
    const value = t.cells[defenseIndex]?.[col];
    return value === undefined || value === '' ? Number(isAirDefenseDesign(resolvePieceDesign(name))) : Number(Number(value) === 1);
  });
  if (defenseIndex < 0) {
    t.rows.push(AIR_DEFENSE_ROW);
    t.cells.push(defense);
  } else {
    t.cells[defenseIndex] = defense;
  }
  for (const altitudeRow of [FLIGHT_ALTITUDE_ROW, MAX_TARGET_ALTITUDE_ROW]) {
    if (t.rows.some((row) => row.trim() === altitudeRow)) continue;
    t.rows.push(altitudeRow);
    t.cells.push(t.columns.map((name, col) => {
      const model = resolvePieceDesign(name);
      return altitudeRow === MAX_TARGET_ALTITUDE_ROW ? defaultTargetAltitude(model, defense[col] === 1) : defaultAltitude(model);
    }));
  }
  for (const [name, field] of Object.entries(LOGISTICS_ROWS)) {
    if (!t.rows.some((row) => rowKey(row) === field)) {
      t.rows.push(name);
      t.cells.push(t.columns.map((column) => logisticsDefault(resolvePieceDesign(column), field)));
    }
  }
  return t;
}

/** 读取本地保存的单表；损坏时回退默认值 */
export function loadEditorTable(): EditorTable {
  for (const key of [STORAGE_KEY, V62_STORAGE_KEY, V61_STORAGE_KEY, V60_STORAGE_KEY, V59_STORAGE_KEY, V58_STORAGE_KEY, V57_STORAGE_KEY, V56_STORAGE_KEY, V55_STORAGE_KEY, V54_STORAGE_KEY, V53_STORAGE_KEY, V52_STORAGE_KEY, V51_STORAGE_KEY, V50_STORAGE_KEY, V49_STORAGE_KEY, V48_STORAGE_KEY, V47_STORAGE_KEY, V46_STORAGE_KEY, V45_STORAGE_KEY, V44_STORAGE_KEY, V43_STORAGE_KEY, V42_STORAGE_KEY, V41_STORAGE_KEY, V40_STORAGE_KEY, V39_STORAGE_KEY, V38_STORAGE_KEY, V37_STORAGE_KEY, V36_STORAGE_KEY, V35_STORAGE_KEY, V34_STORAGE_KEY, V33_STORAGE_KEY, V32_STORAGE_KEY, V31_STORAGE_KEY, V30_STORAGE_KEY, V29_STORAGE_KEY, V28_STORAGE_KEY, V27_STORAGE_KEY, V26_STORAGE_KEY, V25_STORAGE_KEY, V24_STORAGE_KEY, V23_STORAGE_KEY, V22_STORAGE_KEY, V21_STORAGE_KEY, V20_STORAGE_KEY, V19_STORAGE_KEY, V18_STORAGE_KEY, V17_STORAGE_KEY, V16_STORAGE_KEY, V15_STORAGE_KEY, V14_STORAGE_KEY, V13_STORAGE_KEY, V12_STORAGE_KEY, V11_STORAGE_KEY, V10_STORAGE_KEY, V9_STORAGE_KEY, V8_STORAGE_KEY, V7_STORAGE_KEY, V6_STORAGE_KEY, V5_STORAGE_KEY, V4_STORAGE_KEY, V3_STORAGE_KEY, V2_STORAGE_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as unknown;
      if (isValidTable(parsed)) {
        const table = normalizeTable(parsed);
        const beforeQ5 = key !== STORAGE_KEY;
        const beforeRifleRange = beforeQ5 && key !== V62_STORAGE_KEY;
        const beforeMortarTier = beforeRifleRange && key !== V61_STORAGE_KEY;
        const beforeM1117 = beforeMortarTier && key !== V60_STORAGE_KEY;
        const beforeZbd86 = beforeM1117 && key !== V59_STORAGE_KEY;
        const beforeZsl92 = beforeZbd86 && key !== V58_STORAGE_KEY;
        const beforeStrykerVariants = beforeZsl92 && key !== V57_STORAGE_KEY;
        const beforeMissileDefense = beforeStrykerVariants && key !== V56_STORAGE_KEY;
        const beforeNewEagleCards = beforeMissileDefense && key !== V55_STORAGE_KEY;
        const beforeNewDragonCards = beforeNewEagleCards && key !== V54_STORAGE_KEY;
        const beforeRifleBalance = beforeNewDragonCards && key !== V53_STORAGE_KEY;
        const beforeType191 = beforeRifleBalance && key !== V52_STORAGE_KEY;
        const beforeFlyingLeopardBalance = beforeType191 && key !== V51_STORAGE_KEY;
        const beforeNewAircraft = beforeFlyingLeopardBalance && key !== V50_STORAGE_KEY;
        const beforeLightTruckArtillery = beforeNewAircraft && key !== V49_STORAGE_KEY;
        const beforeAmphibiousVehicles = beforeLightTruckArtillery && key !== V48_STORAGE_KEY;
        const beforeNewVehicles = beforeAmphibiousVehicles && key !== V47_STORAGE_KEY;
        const beforeArmorBalance = beforeNewVehicles && key !== V46_STORAGE_KEY;
        const beforeSpeedRounding = beforeArmorBalance && key !== V45_STORAGE_KEY;
        const beforeSpeedConversion = beforeSpeedRounding && key !== V44_STORAGE_KEY && key !== V43_STORAGE_KEY;
        const beforeInfantryCost = beforeSpeedConversion && key !== V42_STORAGE_KEY;
        const beforeType100 = beforeInfantryCost && key !== V41_STORAGE_KEY;
        const beforeHornet = beforeType100 && key !== V40_STORAGE_KEY;
        const beforeWheeledAirDefenseBalance = beforeHornet && key !== V39_STORAGE_KEY;
        const beforeFighterTierSwap = beforeWheeledAirDefenseBalance && key !== V38_STORAGE_KEY;
        const beforeAirDefenseCeilings = beforeFighterTierSwap && key !== V37_STORAGE_KEY;
        const beforeStarDistribution = beforeAirDefenseCeilings && key !== V36_STORAGE_KEY;
        const beforeAttackRoster = beforeStarDistribution && key !== V35_STORAGE_KEY;
        const beforeNewArtillery = beforeAttackRoster && key !== V34_STORAGE_KEY && key !== V33_STORAGE_KEY;
        const beforeRosterBalance = beforeNewArtillery && key !== V32_STORAGE_KEY;
        const beforeCostBalance = beforeRosterBalance && key !== V31_STORAGE_KEY && key !== V30_STORAGE_KEY;
        const beforeSniperBalance = beforeCostBalance && key !== V29_STORAGE_KEY;
        const beforeStarBalance = beforeSniperBalance && key !== V28_STORAGE_KEY;
        const beforeBalance = beforeStarBalance && key !== V27_STORAGE_KEY;
        const beforeStrikeAircraft = beforeBalance && key !== V26_STORAGE_KEY;
        const beforeFighterRoster = beforeStrikeAircraft && key !== V25_STORAGE_KEY;
        const beforeGroundAttack = beforeFighterRoster && key !== V24_STORAGE_KEY;
        const beforeRecon = beforeGroundAttack && key !== V23_STORAGE_KEY;
        const beforeInfantrySpeed = beforeRecon && key !== V22_STORAGE_KEY;
        const beforeStationaryRange = beforeInfantrySpeed && key !== V21_STORAGE_KEY;
        const beforeStationaryDefense = beforeStationaryRange && key !== V20_STORAGE_KEY;
        const beforeFighters = beforeStationaryDefense && key !== V19_STORAGE_KEY;
        const legacyDeployment = beforeFighters && key !== V18_STORAGE_KEY && key !== V17_STORAGE_KEY;
        if (beforeStationaryDefense) {
          if (legacyDeployment) migrateEditorTable(table, key);
          if (beforeFighters && key !== V18_STORAGE_KEY) {
            for (const name of BASIC_INFANTRY) applyDefaultBalance(table, name, { cost: 1 });
          }
        }
        if (beforeFighterRoster) {
          restoreMissingStatsForNewPieces(table);
          if (beforeFighters) insertMissingPieces(table, V19_NEW_PIECES);
          if (beforeStationaryDefense) insertMissingPieces(table, V20_NEW_PIECES);
          if (beforeRecon) insertMissingPieces(table, V23_NEW_PIECES);
          if (beforeGroundAttack) insertMissingPieces(table, V24_NEW_PIECES);
          insertMissingPieces(table, V25_NEW_PIECES);
        }
        if (beforeStrikeAircraft) insertMissingPieces(table, V26_NEW_PIECES);
        if (beforeInfantrySpeed) {
          for (const name of [...V14_NEW_PIECES, ...V15_AIR_DEFENSE_INFANTRY]) {
            applyDefaultBalance(table, name, { speed: 1 });
          }
        }
        const deployment = table.cells[table.rows.findIndex((row) => rowKey(row) === 'deploymentTime')];
        const defenses = table.cells[table.rows.findIndex((row) => rowKey(row) === 'airDefense')];
        for (const [col, name] of table.columns.entries()) {
          const model = resolvePieceDesign(name);
          if (beforeRecon && highAltitudeInterceptCeiling(model) !== undefined) {
            applyDefaultBalance(table, name, { maxTargetAltitude: FIGHTER_ALTITUDE });
          }
          if (beforeStationaryRange) {
            const previousRange = V21_PREVIOUS_STATIONARY_RANGE[model];
            if (previousRange !== undefined) applyDefaultBalance(table, name, { range: previousRange });
          }
          if (Number(defenses[col]) !== 1) continue;
          if (beforeStationaryDefense) {
            const previousDamage = V20_PREVIOUS_AIR_DEFENSE_DAMAGE[model];
            if (previousDamage !== undefined) applyDefaultBalance(table, name, { damage: previousDamage });
          }
          if (beforeFighters && V8_NEW_PIECES.includes(name)) applyDefaultBalance(table, name, { maxTargetAltitude: 10 });
          if (legacyDeployment) {
            if (V8_NEW_PIECES.includes(name)) applyDefaultBalance(table, name, { deploymentTime: 0 });
            else if (V15_AIR_DEFENSE_INFANTRY.includes(name)) applyDefaultBalance(table, name, { deploymentTime: 0.5 });
          }
          deployment[col] = clampDeploymentTime(Number(deployment[col]), true);
        }
        if (beforeBalance) {
          for (const [name, previous] of Object.entries(V26_PREVIOUS_BALANCE)) applyDefaultBalance(table, name, previous);
        }
        if (beforeStarBalance) {
          for (const name of [...V14_NEW_PIECES, ...V15_NEW_PIECES]) applyDefaultBalance(table, name, { stars: 2 });
          for (const name of ['ZBL-08式轮式步兵战车', STRYKER_NAME]) applyDefaultBalance(table, name, { stars: 1 });
        }
        if (beforeSniperBalance) {
          for (const name of SNIPER_INFANTRY) applyDefaultBalance(table, name, { armorPen: 1 });
        }
        if (beforeCostBalance) {
          for (const [name, previous] of Object.entries(v29PieceBalance)) applyDefaultBalance(table, name, previous);
        }
        if (beforeRosterBalance) {
          for (const [name, previous] of Object.entries(v31PieceBalance)) applyDefaultBalance(table, name, previous);
        }
        if (beforeNewArtillery) {
          for (const [name, stars] of Object.entries(V32_PREVIOUS_STARS)) applyDefaultBalance(table, name, { stars });
          if (V33_NEW_PIECES.some((name) => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, V33_NEW_PIECES);
          }
        }
        if (beforeAttackRoster && key !== V34_STORAGE_KEY) {
          for (const [name, previous] of Object.entries(V33_PREVIOUS_BALANCE)) applyDefaultBalance(table, name, previous);
        }
        if (beforeAttackRoster) {
          const attackAircraft = 'A-10 对地攻击机';
          if (!table.columns.includes(attackAircraft)) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, [attackAircraft]);
          }
          applyDefaultBalance(table, 'PTZ-89自行反坦克炮', { deploymentTime: 0 });
          for (const name of V15_AIR_DEFENSE_INFANTRY) applyDefaultBalance(table, name, { maxTargetAltitude: 10 });
        }
        if (beforeStarDistribution) {
          for (const [name, stars] of Object.entries(V35_PREVIOUS_STARS)) applyDefaultBalance(table, name, { stars });
        }
        if (beforeAirDefenseCeilings) {
          for (const [name, maxTargetAltitude] of Object.entries(V36_PREVIOUS_AIR_DEFENSE_CEILINGS)) {
            applyDefaultBalance(table, name, { maxTargetAltitude });
          }
        }
        if (beforeFighterTierSwap) {
          if (!beforeStarDistribution) applyDefaultBalance(table, '歼-10-对地', { stars: 2 });
          applyDefaultBalance(table, '歼-8', { stars: 3 });
        }
        if (beforeWheeledAirDefenseBalance) {
          for (const [name, hp] of Object.entries(V38_PREVIOUS_WHEELED_AIR_DEFENSE_HP)) {
            applyDefaultBalance(table, name, { hp });
          }
        }
        if (beforeHornet && !table.columns.includes('F/A-18-对地')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['F/A-18-对地']);
        }
        if (beforeType100) {
          for (const [name, stars] of Object.entries(V40_PREVIOUS_TANK_STARS)) {
            applyDefaultBalance(table, name, { stars });
          }
          if (V41_NEW_PIECES.some((name) => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, V41_NEW_PIECES);
          }
        }
        if (beforeInfantryCost) {
          for (const name of [...V14_NEW_PIECES, ...SNIPER_INFANTRY]) {
            applyDefaultBalance(table, name, { cost: 2 });
          }
        }
        if (beforeSpeedRounding) {
          let previousSpeeds = v42PieceSpeeds;
          if (key === V44_STORAGE_KEY) previousSpeeds = v44PieceSpeeds;
          else if (key === V43_STORAGE_KEY) previousSpeeds = v43PieceSpeeds;
          for (const [name, speed] of Object.entries(previousSpeeds)) applyDefaultBalance(table, name, { speed });
        }
        if (beforeArmorBalance) {
          for (const [name, previous] of Object.entries(v45PieceArmor)) applyDefaultBalance(table, name, previous);
        }
        if (beforeNewAircraft) {
          const newPieces = [
            ...(beforeNewVehicles ? V47_NEW_PIECES : []),
            ...(beforeAmphibiousVehicles ? V48_NEW_PIECES : []),
            ...(beforeLightTruckArtillery ? V49_NEW_PIECES : []),
            ...V50_NEW_PIECES,
          ];
          if (newPieces.some((name) => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, newPieces);
          }
          applyDefaultBalance(table, 'F-16-对地', { stars: 2 });
          applyDefaultBalance(table, 'PCL-181型车载加榴炮', { stars: 2 });
        }
        if (beforeFlyingLeopardBalance) {
          applyDefaultBalance(table, '歼轰-7A 飞豹', { stars: 5, hp: 34, damage: 40, armorPen: 10, range: 11 });
        }
        if (beforeType191 && !table.columns.includes('191式步枪兵')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['191式步枪兵']);
        }
        if (beforeRifleBalance) {
          applyDefaultBalance(table, '191式步枪兵', { range: 2 });
          applyDefaultBalance(table, '95式步枪列兵', { speed: 1 });
        }
        if (beforeNewDragonCards) {
          const names = ['PCL-191远程火箭炮', '歼-16-对地', '攻击-11隐身无人机', 'ZBD-03空降战车'];
          if (names.some(name => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, names);
          }
        }
        if (beforeQ5 && !table.columns.includes('强-5 攻击机')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['强-5 攻击机']);
        }
        if (beforeRifleRange) {
          applyDefaultBalance(table, '95式步枪列兵', { range: 2 });
          applyDefaultBalance(table, '191式步枪兵', { range: 2.2 });
          applyDefaultBalance(table, 'M4A1卡宾枪步兵', { range: 2 });
        }
        if (beforeMortarTier) applyDefaultBalance(table, 'M252迫击炮组', { stars: 2 });
        if (beforeM1117 && !table.columns.includes('M-1117安全装甲车')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['M-1117安全装甲车']);
        }
        if (beforeZbd86 && !table.columns.includes('ZBD-86步兵战车')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['ZBD-86步兵战车']);
        }
        if (beforeZsl92 && !table.columns.includes('ZSL-92式轮式步兵战车')) {
          restoreMissingStatsForNewPieces(table);
          insertMissingPieces(table, ['ZSL-92式轮式步兵战车']);
        }
        if (beforeStrykerVariants) {
          const names = ['M1129斯崔克自行迫击炮车', 'M1128斯崔克机动火炮'];
          if (names.some(name => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, names);
          }
        }
        if (beforeMissileDefense) {
          const names = ['红旗-22防空导弹', 'THAAD萨德反导系统'];
          if (names.some(name => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, names);
          }
        }
        if (beforeNewEagleCards) {
          const names = ['M249班用机枪手', 'M252迫击炮组', 'F-15E-对地', 'MQ-9A察打一体无人机', 'FGM-148空降标枪步兵'];
          if (names.some(name => !table.columns.includes(name))) {
            restoreMissingStatsForNewPieces(table);
            insertMissingPieces(table, names);
          }
        }
        for (const [index, row] of table.rows.entries()) {
          if (isCostRow(row)) table.cells[index] = table.cells[index].map((value) => clampUnitCost(Number(value)));
        }
        return table;
      }
    } catch {
      /* 继续尝试更早的存档 */
    }
  }
  return defaultEditorTable();
}

/** 保存单表到本地 */
export function saveEditorTable(table: EditorTable): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(table));
  } catch {
    /* 存储不可用时静默失败 */
  }
}

function isValidTable(t: unknown): t is EditorTable {
  if (!t || typeof t !== 'object') return false;
  const x = t as { columns?: unknown; rows?: unknown; cells?: unknown };
  if (!Array.isArray(x.columns) || !Array.isArray(x.rows) || !Array.isArray(x.cells)) return false;
  return (x.cells as unknown[]).length === (x.rows as unknown[]).length;
}

/** 属性行名 -> 兵种字段（支持常见别名，不含阵营） */
const ROW_ALIASES: Record<string, keyof UnitDef> = {
  [STAR_LEVEL_ROW]: 'stars',
  生命: 'hp',
  生命值: 'hp',
  血量: 'hp',
  攻击: 'damage',
  攻击力: 'damage',
  装甲: 'armor',
  护甲: 'armor',
  射程: 'range',
  [FLIGHT_ALTITUDE_ROW]: 'flightAltitude',
  [MAX_TARGET_ALTITUDE_ROW]: 'maxTargetAltitude',
  [AIR_DEFENSE_ROW]: 'airDefense',
  攻速: 'attackSpeed',
  [DEPLOYMENT_TIME_ROW]: 'deploymentTime',
  费用: 'cost',
  点数: 'cost',
  行动点: 'cost',
  破甲: 'armorPen',
  穿甲: 'armorPen',
  视野: 'visionRange',
  移动速度: 'speed',
  速度: 'speed',
  补给: 'supply',
  移动耗补给: 'moveSupply',
  攻击耗补给: 'attackSupply',
  ...LOGISTICS_ROWS,
};

function rowKey(name: string): string {
  const label = name.trim();
  return isTeamRow(label) ? 'team' : (ROW_ALIASES[label] ?? label);
}

function unitCategory(value: string | number | undefined): string {
  const category = String(value ?? '').trim();
  return category === '甲' ? '车' : category;
}

const defaultRows = new Map(defaultPieces.rows.map((row, index) => [rowKey(row), index]));
const defaultColumnsByModel = new Map(defaultPieces.columns.map((name, index) => [resolvePieceDesign(name), index]));

export function logisticsDefault(model: PieceDesign, field: LogisticsField): number {
  const column = defaultColumnsByModel.get(model);
  const row = defaultRows.get(field);
  if (column !== undefined && row !== undefined) return Number(defaultPieces.cells[row][column]);
  if (field === 'rainResistance') return defaultRainResistance(model);
  if (field === 'supply') return 100;
  return field === 'moveSupply' ? 0.55 : 6;
}

function migrateEditorTable(table: EditorTable, key: string): void {
  if (key !== V16_STORAGE_KEY) {
    if (key !== V15_STORAGE_KEY) {
      const preV14 = key !== V14_STORAGE_KEY;
      const preV13 = preV14 && key !== V13_STORAGE_KEY;
      if (preV13 && key !== V12_STORAGE_KEY) migrateToV12(table, key);
      restoreMissingStatsForNewPieces(table);
      if (preV13) insertMissingPieces(table, V13_NEW_PIECES);
      if (preV14) insertMissingPieces(table, V14_NEW_PIECES);
      insertMissingPieces(table, V15_NEW_PIECES);
    }
    for (const name of BASIC_INFANTRY) applyDefaultBalance(table, name, { hp: 20 });
  }
}

function migrateToV12(table: EditorTable, key: string): void {
  if (key !== V11_STORAGE_KEY) {
    if (key === V9_STORAGE_KEY || key === V8_STORAGE_KEY) {
      migrateAirDefenseBalance(table, key === V8_STORAGE_KEY);
    } else if (key !== V10_STORAGE_KEY) {
      restoreMissingStatsForNewPieces(table);
      if (key === V4_STORAGE_KEY) insertMissingPieces(table, V5_NEW_PIECES);
      if (key === V3_STORAGE_KEY || key === V2_STORAGE_KEY) migrateLegacyTable(table, key === V2_STORAGE_KEY);
      if (key !== V7_STORAGE_KEY && key !== V6_STORAGE_KEY) migrateV6Table(table);
      if (key !== V7_STORAGE_KEY) insertMissingPieces(table, V7_NEW_PIECES);
      insertMissingPieces(table, V8_NEW_PIECES);
    }
    for (const [name, previous] of Object.entries(V10_BALANCE_STATS)) applyDefaultBalance(table, name, previous);
  }
  migrateWeaponBalance(table);
}

/** 应用旧版防空平衡改动。 */
function migrateAirDefenseBalance(table: EditorTable, fromV8: boolean): void {
  for (const [name, statsV8] of Object.entries(V8_AIR_DEFENSE_STATS)) {
    const tierStats = V9_DRAGON_AIR_DEFENSE_STATS[name];
    const previous = fromV8 ? { ...tierStats, ...statsV8 } : tierStats;
    if (previous) applyDefaultBalance(table, name, previous);
  }
}

function migrateWeaponBalance(table: EditorTable): void {
  for (const [name, previous] of Object.entries(V11_WEAPON_STATS)) applyDefaultBalance(table, name, previous);
  const priority = table.rows.findIndex((row) => row.trim() === ATTACK_PRIORITY_ROW);
  table.columns.forEach((name, column) => {
    if (pieceFamily(resolvePieceDesign(name)) === 'helicopter') table.cells[priority][column] = '空';
  });
}

/** 仅改动仍使用原默认值的格子，保留已编辑的属性与牌组。 */
function applyDefaultBalance(table: EditorTable, name: string, previous: Readonly<Record<string, number>>): void {
  const column = table.columns.indexOf(name);
  const defaultColumn = defaultPieces.columns.indexOf(name);
  if (column < 0 || defaultColumn < 0) return;
  for (const [field, value] of Object.entries(previous)) {
    const source = defaultRows.get(field);
    const row = table.rows.findIndex((label) => rowKey(label) === field);
    if (row < 0 || source === undefined || Number(table.cells[row]?.[column]) !== value) continue;
    table.cells[row][column] = defaultPieces.cells[source][defaultColumn];
  }
}
const defaultStars = defaultPieces.cells[defaultRows.get('stars')!];
const defaultStarsByModel = new Map(defaultPieces.columns.map((name, index) => [resolvePieceDesign(name), Number(defaultStars[index])]));

function defaultUnitStars(model: PieceDesign): number {
  return clampUnitStars(defaultStarsByModel.get(model) ?? 1, model);
}

/** 保留删过属性的旧棋子在战场上的实际值，让新增棋子依然读到完整的默认参数。 */
function restoreMissingStatsForNewPieces(table: EditorTable): void {
  const existingFields = new Set(table.rows.map(rowKey));
  if (!existingFields.has('team')) {
    table.rows.unshift('阵营');
    table.cells.unshift(table.columns.map(() => 0));
  }

  const rowsToRestore = defaultPieces.rows.filter((row) => ROW_ALIASES[row] && !existingFields.has(rowKey(row)));
  if (rowsToRestore.length === 0) return;
  const existingDefinitions = table.columns.map((_name, col) => buildUnitDef(table, col));
  for (const row of rowsToRestore) {
    const field = ROW_ALIASES[row];
    table.rows.push(row);
    table.cells.push(existingDefinitions.map((unit) => {
      const value = unit[field];
      return typeof value === 'boolean' ? Number(value) : value ?? 0;
    }));
  }
}

/** 按默认顺序补齐新增兵种，保留已保存的列和值。 */
function insertMissingPieces(table: EditorTable, names: readonly string[]): void {
  const fields = table.rows.map(rowKey);
  for (const [sourceCol, name] of defaultPieces.columns.entries()) {
    if (!names.includes(name) || table.columns.includes(name)) continue;
    const nextName = defaultPieces.columns.slice(sourceCol + 1).find((next) => table.columns.includes(next));
    const col = nextName === undefined ? table.columns.length : table.columns.indexOf(nextName);
    table.columns.splice(col, 0, name);
    for (const [rowIndex, row] of table.cells.entries()) {
      const field = fields[rowIndex];
      const sourceRow = defaultRows.get(field);
      const empty = field === PIECE_TYPE_ROW || field === ATTACK_PRIORITY_ROW ? '' : 0;
      while (row.length < col) row.push(empty);
      row.splice(col, 0, sourceRow === undefined ? empty : defaultPieces.cells[sourceRow][sourceCol]);
    }
  }
}

/** 更新内置步兵名称、轻型坦克属性和新增炮兵。 */
function migrateV6Table(table: EditorTable): void {
  for (const [col, name] of table.columns.entries()) {
    const updated = V6_RENAMED_PIECES.get(name);
    if (updated && !table.columns.includes(updated)) table.columns[col] = updated;
  }

  const lightTankName = '15式轻型坦克';
  const lightTank = table.columns.indexOf(lightTankName);
  if (lightTank >= 0) {
    const sourceCol = defaultPieces.columns.indexOf(lightTankName);
    for (const field of [PIECE_TYPE_ROW, ATTACK_PRIORITY_ROW]) {
      const row = table.rows.findIndex((name) => name.trim() === field);
      const sourceRow = defaultRows.get(field);
      if (row >= 0 && sourceRow !== undefined && table.cells[row][lightTank] === '') {
        table.cells[row][lightTank] = defaultPieces.cells[sourceRow][sourceCol];
      }
    }
  }

  insertMissingPieces(table, V6_NEW_PIECES);
  if (!table.rows.some((row) => row.trim() === '备注')) {
    table.rows.push('备注');
    table.cells.push(table.columns.map(() => 0));
  }
}

/** 保留旧存档的自定义属性，为未改过的内置兵种应用新参数。 */
function migrateLegacyTable(table: EditorTable, fromV2: boolean): void {
  const legacyNames = ['列兵', fromV2 ? '步兵' : '新兵', '99式主战坦克', 'M1主战坦克', '04A式履带步战车', 'M2步兵战车'];
  if (!fromV2) legacyNames.push(...V3_NEW_PIECES);
  const legacyStats: Record<string, readonly number[]> = fromV2 ? {
    hp: [10, 10, 50, 50, 30, 30],
    damage: [3, 3, 9, 9, 5, 5],
    armor: [0, 0, 10, 10, 5, 5],
    armorPen: [0, 0, 11, 11, 6, 6],
  } : {
    armor: [0, 0, 10, 10, 5, 5, 3, 3],
    armorPen: [0, 0, 10, 10, 5, 5, 5, 5],
  };
  const teamRow = table.rows.findIndex(isTeamRow);
  const recruit = fromV2 ? table.columns.findIndex((name, col) => name === '步兵' && Number(table.cells[teamRow]?.[col]) === 1) : -1;

  table.columns.forEach((name, col) => {
    const legacyCol = legacyNames.indexOf(name);
    const newName = col === recruit && !table.columns.includes('新兵') ? '新兵' : name;
    const newCol = defaultPieces.columns.indexOf(V6_RENAMED_PIECES.get(newName) ?? newName);
    if (legacyCol < 0 || newCol < 0) return;
    table.columns[col] = newName;
    table.rows.forEach((row, index) => {
      const key = rowKey(row);
      const newRow = defaultRows.get(key);
      const unchangedValue = legacyStats[key]?.[legacyCol];
      if (newRow !== undefined && unchangedValue !== undefined && String(table.cells[index][col]) === String(unchangedValue)) {
        table.cells[index][col] = defaultPieces.cells[newRow][newCol];
      }
    });
  });

  const missing = fromV2 ? [...V3_NEW_PIECES, ...V4_NEW_PIECES, ...V5_NEW_PIECES] : [...V4_NEW_PIECES, ...V5_NEW_PIECES];
  insertMissingPieces(table, missing);
}

/** 把单表解析为两阵营的兵种列表（按「阵营」行拆分） */
export function unitDefsFromTable(t: EditorTable): { ally: UnitDef[]; enemy: UnitDef[] } {
  const teamRow = t.rows.findIndex(isTeamRow);
  const result: { ally: UnitDef[]; enemy: UnitDef[] } = { ally: [], enemy: [] };
  t.columns.forEach((_colName, ci) => {
    const def = buildUnitDef(t, ci);
    const teamVal = teamRow >= 0 ? Number(t.cells[teamRow]?.[ci] ?? 0) : 0;
    if (teamVal === 0) result.ally.push(def);
    else result.enemy.push(def);
  });
  return result;
}

function buildUnitDef(t: EditorTable, ci: number): UnitDef {
  const v: Record<string, number> = {};
  t.rows.forEach((rowName, ri) => {
    if (isTeamRow(rowName)) return;
    const key = ROW_ALIASES[String(rowName).trim()];
    if (key) {
      const value = t.cells[ri]?.[ci];
      if (logisticsFields.has(key) && (value === undefined || value === '' || !Number.isFinite(Number(value)))) return;
      if ((key === 'flightAltitude' || key === 'maxTargetAltitude' || key === 'stars' || key === 'airDefense') && (value === undefined || value === '')) return;
      const num = Number(value ?? 0);
      v[key] = Number.isFinite(num) ? num : 0;
    }
  });

  const colName = t.columns[ci] ?? '兵种';
  const model = resolvePieceDesign(colName);
  const isArmored = pieceFamily(model) !== 'infantry';
  const altitude = defaultAltitude(model);
  const flightAltitude = Math.max(0, v.flightAltitude ?? altitude);
  const airDefense = v.airDefense === undefined ? isAirDefenseDesign(model) : v.airDefense === 1;
  const defaults = attackDefaults(model);
  const typeRow = t.rows.findIndex((name) => name.trim() === PIECE_TYPE_ROW);
  const priorityRow = t.rows.findIndex((name) => name.trim() === ATTACK_PRIORITY_ROW);
  const damage = Math.max(0, v.damage ?? 1);

  return {
    id: colName,
    name: colName,
    cost: clampUnitCost(v.cost ?? 1),
    stars: v.stars === undefined ? defaultUnitStars(model) : clampUnitStars(v.stars, model),
    hp: Math.max(1, v.hp ?? 10),
    damage,
    armor: Math.max(0, v.armor ?? 0),
    armorPen: Math.max(0, v.armorPen ?? 0),
    range: damage > 0 ? Math.max(0.5, v.range ?? 1.5) : 0,
    flightAltitude,
    maxTargetAltitude: isGroundAttackFighter(model) ? 0 : Math.max(0, v.maxTargetAltitude ?? defaultTargetAltitude(model, airDefense)),
    airDefense,
    attackSpeed: damage > 0 ? Math.max(0.1, v.attackSpeed ?? 1) : 0,
    deploymentTime: clampDeploymentTime(v.deploymentTime ?? 0, airDefense),
    visionRange: Math.max(1, v.visionRange ?? 5),
    supply: Math.max(1, v.supply ?? logisticsDefault(model, 'supply')),
    moveSupply: Math.max(0, v.moveSupply ?? logisticsDefault(model, 'moveSupply')),
    attackSupply: Math.max(0, v.attackSupply ?? logisticsDefault(model, 'attackSupply')),
    rainResistance: flightAltitude > 0 ? 10 : Math.max(1, Math.min(10, v.rainResistance ?? logisticsDefault(model, 'rainResistance'))),
    pieceType: typeRow < 0 ? defaults.pieceType : unitCategory(t.cells[typeRow]?.[ci]),
    attackPriority: priorityRow < 0 ? defaults.attackPriority : unitCategory(t.cells[priorityRow]?.[ci]),
    model,
    scale: (isArmored ? 1 : 0.95) * 0.70,
    speed: Math.max(0.2, v.speed ?? (isArmored ? 1.8 : 2.6)),
    flying: flightAltitude > 0,
  };
}

/** 导出 JSON 字符串（便于后期添加/备份） */
export function exportTableJson(t: EditorTable): string {
  return JSON.stringify(t, null, 2);
}

const TEXT_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** 简单 HTML 转义，防止名称注入 */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => TEXT_ESCAPE[ch] ?? ch);
}
