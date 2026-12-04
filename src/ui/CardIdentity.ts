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
  ['M-ATV防地雷反伏击车', ['M-ATV', '防地雷反伏击车']],
  ['59式中型坦克', ['59式', '中型坦克']],
  ['63A式水陆两用坦克', ['63A式', '水陆两用坦克']],
  ['15式轻型坦克', ['15式', '轻型坦克']],
  ['96主战坦克', ['96式', '主战坦克']],
  ['99式主战坦克', ['99式', '主战坦克']],
  ['100式主战坦克', ['100式', '主战坦克']],
  ['100式支援战车', ['100式', '支援战车']],
  ['M10“布克”战车', ['M10', '装甲战车']],
  ['M1主战坦克', ['M1', '主战坦克']],
  ['04A式履带步战车', ['04A式', '履带步战车']],
  ['红箭-10履带式反坦克导弹车', ['红箭-10', '履带式反坦克导弹车']],
  ['M2步兵战车', ['M2', '履带步战车']],
  ['PCL-171型车载榴弹炮', ['PCL-171', '车载榴弹炮']],
  ['PCL-181型车载加榴炮', ['PCL-181', '车载加榴炮']],
  ['PLZ-05自行榴弹炮', ['PLZ-05', '自行榴弹炮']],
  ['M777榴弹炮', ['M777', '牵引榴弹炮']],
  ['M109自行榴弹炮', ['M109', '自行榴弹炮']],
  ['89式122毫米自行火箭炮', ['PHZ-89', '122毫米自行火箭炮']],
  ['PTZ-89自行反坦克炮', ['PTZ-89', '自行反坦克炮']],
  ['M142自行火箭炮', ['M142', '自行火箭炮']],
  ['ZBL-08式轮式步兵战车', ['ZBL-08', '轮式步战车']],
  ['“斯特赖克”装甲车', ['斯特赖克', '轮式装甲车']],
  ['ACV-30火力支援型', ['ACV-30', '火力支援型']],
  ['直-9W', ['直-9W', '武装直升机']],
  ['AH-6 小鸟', ['AH-6', '轻型直升机']],
  ['直-19', ['直-19', '武装直升机']],
  ['AH-1Z 蝰蛇', ['AH-1Z', '武装直升机']],
  ['直-10', ['直-10', '武装直升机']],
  ['AH-64 阿帕奇', ['AH-64', '武装直升机']],
  ['歼-10', ['歼-10', '战斗机']],
  ['F-16', ['F-16', '战斗机']],
  ['歼-10-对地', ['歼-10', '攻击机']],
  ['F-16-对地', ['F-16', '攻击机']],
  ['F/A-18-对地', ['F/A-18', '战斗攻击机']],
  ['AV-8B“鹞II”攻击机', ['AV-8B“鹞II”', '攻击机']],
  ['A-10 对地攻击机', ['A-10', '对地攻击机']],
  ['歼轰-7A 飞豹', ['歼轰-7A', '对地攻击机']],
  ['F-117A 夜鹰', ['F-117A', '隐身攻击机']],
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
  ['RQ-4高空长航时无人侦察机', ['RQ-4', '高空长航时无人侦察机']],
  ['PGZ-09式双管35mm自行高炮', ['PGZ-09', '自行高炮']],
  ['M163 火神防空车', ['M163', '自行高炮']],
  ['红旗-17防空导弹', ['红旗-17', '近程防空导弹']],
  ['AN/TWQ-1 复仇者', ['AN/TWQ-1', '近程防空导弹']],
  ['625型弹炮结合近程防空系统', ['625型', '弹炮防空']],
  ['M-SHORAD 近程防空系统', ['M-SHORAD', '伴随防空']],
  ['红旗-16F（HQ-16F）中远程防空反导导弹', ['红旗-16F', '中程防空导弹']],
  ['MIM-104“爱国者”（Patriot）防空导弹', ['MIM-104', '中程防空导弹']],
  ['红旗-9（HQ-9）', ['红旗-9', '远程防空导弹']],
  ['“台风”中程打击系统-标准6', ['台风/标准-6', '远程防空导弹']],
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
  matv: ['M-ATV', 'Mine-Resistant Patrol Vehicle'],
  type59: ['Type 59', 'Medium Tank'], type15: ['Type 15', 'Light Tank'],
  type63a: ['Type 63A', 'Amphibious Tank'],
  type96: ['Type 96', 'Main Battle Tank'], type99: ['Type 99', 'Main Battle Tank'],
  type100: ['Type 100', 'Main Battle Tank'], type100Support: ['Type 100', 'Support Fighting Vehicle'],
  booker: ['M10', 'Combat Vehicle'], abrams: ['M1', 'Main Battle Tank'],
  zbd04a: ['ZBD-04A', 'Tracked IFV'], bradley: ['M2', 'Tracked IFV'],
  hj10: ['HJ-10', 'Tracked Missile Carrier'],
  pcl171: ['PCL-171', 'Truck-Mounted Howitzer'],
  pcl181: ['PCL-181', 'Truck-Mounted Howitzer'], plz05: ['PLZ-05', 'Self-Propelled Howitzer'],
  m777: ['M777', 'Towed Howitzer'], m109: ['M109', 'Self-Propelled Howitzer'],
  phz89: ['PHZ-89', '122 mm Rocket Artillery'],
  ptz89: ['PTZ-89', 'Tank Destroyer'],
  m142: ['M142', 'Wheeled Rocket Artillery'],
  zbl08: ['ZBL-08', 'Wheeled IFV'], stryker: ['Stryker', 'Wheeled Combat Vehicle'],
  acv30: ['ACV-30', 'Fire Support Vehicle'],
  z9w: ['Z-9W', 'Attack Helicopter'], littleBird: ['AH-6', 'Light Helicopter'],
  z19: ['Z-19', 'Attack Helicopter'], viper: ['AH-1Z', 'Attack Helicopter'],
  z10: ['Z-10', 'Attack Helicopter'], apache: ['AH-64', 'Attack Helicopter'],
  j10: ['J-10', 'Fighter'], f16: ['F-16', 'Fighter'],
  j10Ground: ['J-10', 'Attack Aircraft'], f16Ground: ['F-16', 'Attack Aircraft'],
  fa18Ground: ['F/A-18', 'Strike Fighter'],
  av8b: ['AV-8B Harrier II', 'Attack Aircraft'],
  a10: ['A-10', 'Ground Attack Aircraft'],
  jh7: ['JH-7A', 'Ground Attack Aircraft'], f117: ['F-117A', 'Stealth Attack Aircraft'],
  j20: ['J-20', 'Stealth Fighter'], f22: ['F-22', 'Stealth Fighter'],
  j35: ['J-35A', 'Stealth Fighter'], f35: ['F-35A', 'Stealth Fighter'],
  f15: ['F-15', 'Air Superiority Fighter'], j11: ['J-11', 'Air Superiority Fighter'],
  f14: ['F-14', 'Fleet Defense Fighter'], j8: ['J-8', 'Interceptor'], j7: ['J-7', 'Light Fighter'],
  jz8f: ['JZ-8F', 'Recon Aircraft'], u2: ['U-2', 'High-Altitude Recon Aircraft'],
  rq4: ['RQ-4', 'High-Altitude Long-Endurance Recon Drone'],
  pgz09: ['PGZ-09', 'Self-Propelled AA Gun'], m163: ['M163', 'Self-Propelled AA Gun'],
  hq17: ['HQ-17', 'Short-Range Air Defense'], avenger: ['AN/TWQ-1', 'Short-Range Air Defense'],
  type625: ['Type 625', 'Gun and Missile Air Defense'], mshorad: ['M-SHORAD', 'Mobile Air Defense'],
  hq16f: ['HQ-16F', 'Medium-Range Air Defense'], patriot: ['MIM-104', 'Medium-Range Air Defense'],
  hq9: ['HQ-9', 'Long-Range Air Defense'], typhon: ['Typhon/SM-6', 'Long-Range Air Defense'],
};

const missionVariants: Partial<Record<PieceDesign, 'air' | 'ground'>> = {
  j10: 'air', j10Ground: 'ground',
  f16: 'air', f16Ground: 'ground',
  fa18Ground: 'ground',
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

export function getCardVariantSuffix(card: CardDef, language: Language = getLanguage()): string {
  if (isEffectCard(card)) return '';
  const variant = missionVariants[card.model];
  if (!variant) return '';
  if (language === 'zh') return variant === 'air' ? '(空)' : '(地)';
  return variant === 'air' ? ' (Air)' : ' (Gnd)';
}

export function getCardDisplayName(card: CardDef, language: Language = getLanguage()): string {
  const [model, weaponType] = getCardIdentity(card, language);
  return `${model}${getCardVariantSuffix(card, language)} · ${weaponType}`;
}
