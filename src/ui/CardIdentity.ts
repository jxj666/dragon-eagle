import { isEffectCard, type CardDef, type MissileVariant } from '../data/EffectCards';
import { pieceFamily, type PieceDesign } from '../models/PieceDesign';
import { getLanguage, type Language } from './Language';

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
  ['89式122毫米自行火箭炮', ['89式', '122毫米自行火箭炮']],
  ['PTZ-89自行反坦克炮', ['PTZ-89', '自行反坦克炮']],
  ['M142自行火箭炮', ['M142', '自行火箭炮']],
  ['ZBL-08式轮式步兵战车', ['ZBL-08', '轮式步战车']],
  ['“斯特赖克”装甲车', ['斯特赖克', '轮式装甲车']],
  ['直-9W', ['直-9W', '武装直升机']],
  ['AH-6 小鸟', ['AH-6', '轻型直升机']],
  ['直-19', ['直-19', '武装直升机']],
  ['AH-1Z 蝰蛇', ['AH-1Z', '武装直升机']],
  ['直-10', ['直-10', '武装直升机']],
  ['AH-64 阿帕奇', ['AH-64', '武装直升机']],
  ['歼-10', ['歼-10 对空', '战斗机']],
  ['F-16', ['F-16', '战斗机']],
  ['歼-10-对地', ['歼-10 对地', '攻击机']],
  ['F-16-对地', ['F-16', '对地攻击']],
  ['A-10 对地攻击机', ['A-10', '对地攻击机']],
  ['歼轰-7A 飞豹', ['歼轰-7A', '飞豹攻击机']],
  ['F-117A 夜鹰', ['F-117A', '夜鹰隐身攻击机']],
  ['歼-20', ['歼-20', '隐身战斗机']],
  ['F-22', ['F-22', '隐身战斗机']],
  ['歼-35A', ['歼-35A', '隐身战斗机']],
  ['F-35A', ['F-35A', '隐身战斗机']],
  ['F-15', ['F-15', '制空战斗机']],
  ['歼-11', ['歼-11', '制空战斗机']],
  ['F-14', ['F-14', '舰载战斗机']],
  ['歼-8', ['歼-8', '截击机']],
  ['歼-7', ['歼-7', '轻型战斗机']],
  ['歼侦-8F 侦察机', ['歼侦-8F', '侦察机']],
  ['U-2 高空侦察机', ['U-2', '高空侦察机']],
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

const englishMissiles: Record<MissileVariant, CardIdentity> = {
  df11: ['DF-11', 'Ballistic Missile'],
  tomahawk: ['Tomahawk', 'Cruise Missile'],
};

const englishUnits: Partial<Record<PieceDesign, CardIdentity>> = {
  rifleman: ['Type 95', 'Service Rifle'], infantry: ['M4A1', 'Carbine'],
  hj12: ['HJ-12', 'Anti-Tank Missile'], javelin: ['FGM-148', 'Anti-Tank Missile'],
  qbu203: ['QBU-203', 'Sniper Rifle'], mk22: ['MK22', 'Sniper Rifle'],
  qw12: ['QW-12', 'Air Defense Missile'], stinger: ['FIM-92', 'Air Defense Missile'],
  mengshi3: ['Mengshi III', 'Armed Utility Vehicle'], humvee: ['HMMWV', 'Armed Utility Vehicle'],
  type59: ['Type 59', 'Medium Tank'], type15: ['Type 15', 'Light Tank'],
  type96: ['Type 96', 'Main Battle Tank'], type99: ['Type 99', 'Main Battle Tank'],
  booker: ['M10', 'Combat Vehicle'], abrams: ['M1', 'Main Battle Tank'],
  zbd04a: ['ZBD-04A', 'Tracked IFV'], bradley: ['M2', 'Tracked IFV'],
  pcl181: ['PCL-181', 'Truck-Mounted Howitzer'], plz05: ['PLZ-05', 'Self-Propelled Howitzer'],
  m777: ['M777', 'Towed Howitzer'], m109: ['M109', 'Self-Propelled Howitzer'],
  phz89: ['Type 89', '122 mm Rocket Artillery'],
  ptz89: ['PTZ-89', 'Tank Destroyer'],
  m142: ['M142', 'High Mobility Artillery Rocket System'],
  zbl08: ['ZBL-08', 'Wheeled IFV'], stryker: ['Stryker', 'Wheeled Combat Vehicle'],
  z9w: ['Z-9W', 'Attack Helicopter'], littleBird: ['AH-6', 'Light Helicopter'],
  z19: ['Z-19', 'Attack Helicopter'], viper: ['AH-1Z', 'Attack Helicopter'],
  z10: ['Z-10', 'Attack Helicopter'], apache: ['AH-64', 'Attack Helicopter'],
  j10: ['J-10 A2A', 'Fighter'], f16: ['F-16', 'Fighter'],
  j10Ground: ['J-10 A2G', 'Ground Attack'], f16Ground: ['F-16', 'Ground Attack'],
  a10: ['A-10', 'Ground Attack Aircraft'],
  jh7: ['JH-7A', 'Ground Attack'], f117: ['F-117A', 'Stealth Attack Aircraft'],
  j20: ['J-20', 'Stealth Fighter'], f22: ['F-22', 'Stealth Fighter'],
  j35: ['J-35A', 'Stealth Fighter'], f35: ['F-35A', 'Stealth Fighter'],
  f15: ['F-15', 'Air Superiority Fighter'], j11: ['J-11', 'Air Superiority Fighter'],
  f14: ['F-14', 'Fleet Defense Fighter'], j8: ['J-8', 'Interceptor'], j7: ['J-7', 'Light Fighter'],
  jz8f: ['JZ-8F', 'Recon Aircraft'], u2: ['U-2', 'High-Altitude Recon Aircraft'],
  pgz09: ['PGZ-09', 'Self-Propelled AA Gun'], m163: ['M163', 'Self-Propelled AA Gun'],
  hq17: ['HQ-17', 'Short-Range Air Defense'], avenger: ['TWQ-1', 'Short-Range Air Defense'],
  type625: ['Type 625', 'Gun and Missile Air Defense'], mshorad: ['M-SHORAD', 'Mobile Air Defense'],
  hq16f: ['HQ-16F', 'Medium-Range Air Defense'], patriot: ['MIM-104', 'Medium-Range Air Defense'],
  hq9: ['HQ-9', 'Long-Range Air Defense'], typhon: ['Typhon · SM-6', 'Long-Range Air Defense'],
};

const weaponTypes: Record<ReturnType<typeof pieceFamily>, string> = {
  infantry: '步兵', lightVehicle: '越野车', tank: '坦克', ifv: '步兵战车', artillery: '火炮',
  helicopter: '直升机', fighter: '战斗机', recon: '侦察机', airDefense: '防空装备',
};

const englishWeaponTypes: Record<ReturnType<typeof pieceFamily>, string> = {
  infantry: 'Infantry', lightVehicle: 'Utility Vehicle', tank: 'Tank', ifv: 'Infantry Fighting Vehicle',
  artillery: 'Artillery', helicopter: 'Helicopter', fighter: 'Fighter', recon: 'Recon Aircraft', airDefense: 'Air Defense',
};

export function getCardIdentity(card: CardDef, language: Language = getLanguage()): CardIdentity {
  if (isEffectCard(card)) return (language === 'zh' ? missiles : englishMissiles)[card.id];
  const identity = units.get(card.name.trim());
  const family = pieceFamily(card.model);
  if (language === 'en') {
    return (identity && englishUnits[card.model]) ?? [card.name, card.airDefense ? 'Air Defense Unit' : englishWeaponTypes[family]];
  }
  return identity ?? [card.name, card.airDefense ? '防空单位' : weaponTypes[family]];
}

const newEquipmentNames: Record<string, string> = {
  '89式122毫米自行火箭炮': 'Type 89 122 mm Self-Propelled Rocket Artillery',
  'PTZ-89自行反坦克炮': 'PTZ-89 Tank Destroyer',
  'M142自行火箭炮': 'M142 High Mobility Artillery Rocket System',
};

export function getCardDisplayName(card: CardDef, language: Language = getLanguage()): string {
  if (!isEffectCard(card) && Object.hasOwn(newEquipmentNames, card.name)) {
    return language === 'zh' ? card.name : newEquipmentNames[card.name];
  }
  const [model, weaponType] = getCardIdentity(card, language);
  return model + ' · ' + weaponType;
}
