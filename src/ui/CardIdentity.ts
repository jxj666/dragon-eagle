import { isEffectCard, type CardDef, type MissileVariant } from '../data/EffectCards';
import { pieceFamily } from '../models/PieceDesign';

type CardIdentity = readonly [model: string, weaponType: string];

const units = new Map<string, CardIdentity>([
  ['95式步枪列兵', ['95式', '自动步枪']],
  ['M4A1卡宾枪步兵', ['M4A1', '卡宾枪']],
  ['红箭-12（HJ-12）', ['红箭-12', '反坦克导弹']],
  ['FGM-148“标枪”', ['FGM-148', '反坦克导弹']],
  ['QBU-203型7.62毫米高精度狙击步枪', ['QBU-203', '狙击步枪']],
  ['MK22先进狙击步枪（ASR）', ['MK22', '狙击步枪']],
  ['前卫-12（QW-12）便携式防空导弹', ['前卫-12', '防空导弹']],
  ['FIM-92“毒刺”（Stinger）便携式防空导弹', ['FIM-92', '防空导弹']],
  ['猛士三代', ['猛士三代', '机枪越野车']],
  ['悍马', ['HMMWV', '机枪越野车']],
  ['59式中型坦克', ['59式', '中型坦克']],
  ['15式轻型坦克', ['15式', '轻型坦克']],
  ['96主战坦克', ['96式', '主战坦克']],
  ['99式主战坦克', ['99式', '主战坦克']],
  ['M10“布克”战车', ['M10', '装甲战车']],
  ['M1主战坦克', ['M1', '主战坦克']],
  ['04A式履带步战车', ['04A式', '履带步战车']],
  ['M2步兵战车', ['M2', '履带步战车']],
  ['PCL-181型车载加榴炮', ['PCL-181', '车载加榴炮']],
  ['PLZ-05自行榴弹炮', ['PLZ-05', '自行榴弹炮']],
  ['M777榴弹炮', ['M777', '牵引榴弹炮']],
  ['M109自行榴弹炮', ['M109', '自行榴弹炮']],
  ['ZBL-08式轮式步兵战车', ['ZBL-08', '轮式步战车']],
  ['“斯特赖克”装甲车', ['斯特赖克', '轮式装甲车']],
  ['直-9W', ['直-9W', '武装直升机']],
  ['AH-6 小鸟', ['AH-6', '轻型直升机']],
  ['直-19', ['直-19', '武装直升机']],
  ['AH-1Z 蝰蛇', ['AH-1Z', '武装直升机']],
  ['直-10', ['直-10', '武装直升机']],
  ['AH-64 阿帕奇', ['AH-64', '武装直升机']],
  ['歼-10', ['歼-10', '战斗机']],
  ['F-16', ['F-16', '战斗机']],
  ['PGZ-09式双管35mm自行高炮', ['PGZ-09', '自行高炮']],
  ['M163 火神防空车', ['M163', '自行高炮']],
  ['红旗-17防空导弹', ['红旗-17', '近程防空导弹']],
  ['AN/TWQ-1 复仇者', ['TWQ-1', '近程防空导弹']],
  ['625型弹炮结合近程防空系统', ['625型', '弹炮防空']],
  ['M-SHORAD 近程防空系统', ['M-SHORAD', '伴随防空']],
  ['红旗-16F（HQ-16F）中远程防空反导导弹', ['红旗-16F', '中程防空导弹']],
  ['MIM-104“爱国者”（Patriot）防空导弹', ['MIM-104', '中程防空导弹']],
  ['红旗-9（HQ-9）', ['红旗-9', '远程防空导弹']],
  ['“台风”中程打击系统-标准6', ['台风·标准6', '远程防空导弹']],
]);

const missiles: Record<MissileVariant, CardIdentity> = {
  df11: ['东风-11', '弹道导弹'],
  tomahawk: ['战斧', '巡航导弹'],
};

const weaponTypes: Record<ReturnType<typeof pieceFamily>, string> = {
  infantry: '步兵', lightVehicle: '越野车', tank: '坦克', ifv: '步兵战车', artillery: '火炮',
  helicopter: '直升机', fighter: '战斗机', airDefense: '防空装备',
};

export function getCardIdentity(card: CardDef): CardIdentity {
  if (isEffectCard(card)) return missiles[card.id];
  return units.get(card.name.trim()) ?? [card.name, card.airDefense ? '防空单位' : weaponTypes[pieceFamily(card.model)]];
}

export function getCardDisplayName(card: CardDef): string {
  const [model, weaponType] = getCardIdentity(card);
  return model + ' · ' + weaponType;
}
