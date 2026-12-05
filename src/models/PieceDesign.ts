const families = {
  pcl191: 'artillery', zbd03: 'ifv', j16Ground: 'fighter', gj11: 'fighter', y20: 'recon',
  m249: 'infantry', m252: 'infantry', airborneJavelin: 'infantry', f15e: 'fighter', mq9a: 'fighter', c17: 'recon',
  rifleman: 'infantry',
  qbz191: 'infantry',
  infantry: 'infantry',
  hj12: 'infantry',
  javelin: 'infantry',
  qbu203: 'infantry',
  mk22: 'infantry',
  qw12: 'infantry',
  stinger: 'infantry',
  mengshi3: 'lightVehicle',
  humvee: 'lightVehicle',
  matv: 'lightVehicle',
  m1117: 'lightVehicle',
  type59: 'tank',
  type63a: 'tank',
  type15: 'tank',
  type96: 'tank',
  type99: 'tank',
  type100: 'tank',
  booker: 'tank',
  ptz89: 'artillery',
  abrams: 'tank',
  zbd04a: 'ifv',
  hj10: 'ifv',
  type100Support: 'ifv',
  bradley: 'ifv',
  zbd86: 'ifv',
  zsl92: 'ifv',
  zbl08: 'ifv',
  lav3: 'ifv',
  stryker: 'ifv',
  m1129: 'artillery',
  m1128: 'artillery',
  acv30: 'ifv',
  pcl171: 'artillery',
  pcl181: 'artillery',
  plz05: 'artillery',
  m777: 'artillery',
  m109: 'artillery',
  phz89: 'artillery',
  m142: 'artillery',
  z9w: 'helicopter',
  z10: 'helicopter',
  z19: 'helicopter',
  apache: 'helicopter',
  viper: 'helicopter',
  littleBird: 'helicopter',
  j10: 'fighter',
  f16: 'fighter',
  j10Ground: 'fighter',
  f16Ground: 'fighter',
  av8b: 'fighter',
  q5: 'fighter',
  fa18Ground: 'fighter',
  a10: 'fighter',
  jh7: 'fighter',
  f117: 'fighter',
  j20: 'fighter',
  f22: 'fighter',
  j35: 'fighter',
  f35: 'fighter',
  f15: 'fighter',
  j11: 'fighter',
  f14: 'fighter',
  j8: 'fighter',
  j7: 'fighter',
  jz8f: 'recon',
  u2: 'recon',
  rq4: 'recon',
  type625: 'airDefense',
  hq17: 'airDefense',
  pgz09: 'airDefense',
  mshorad: 'airDefense',
  avenger: 'airDefense',
  m163: 'airDefense',
  hq16f: 'airDefense',
  patriot: 'airDefense',
  hq9: 'airDefense',
  hq22: 'airDefense',
  thaad: 'airDefense',
  typhon: 'airDefense',
  artillery: 'artillery',
  tank: 'tank',
  ifv: 'ifv',
} as const;

export type PieceDesign = keyof typeof families;
export type StationaryAirDefenseDesign = 'hq16f' | 'patriot' | 'hq9' | 'hq22' | 'thaad' | 'typhon';

export const BATTLE_MODEL_SCALE = 0.7;
export const INFANTRY_MODEL_SCALE = 0.8;
export const FIGHTER_ALTITUDE = 16;
export const TRANSPORT_FLIGHT_SPEED = 8;
export const GROUND_ATTACK_ALTITUDE_OFFSET = 1;
export const RECON_ALTITUDES = { jz8f: 18, u2: 22, rq4: 24 } as const;
export const STATIONARY_AIR_DEFENSE_CEILINGS = { medium: 25, long: 30 } as const;

export function pieceFamily(design: PieceDesign) {
  return families[design];
}

export function airliftCarrier(design: PieceDesign): 'y20' | 'c17' | undefined {
  if (design === 'zbd03') return 'y20';
  if (design === 'airborneJavelin') return 'c17';
}

export function isTransport(design: PieceDesign): boolean {
  return design === 'y20' || design === 'c17';
}

export function isAntiTankInfantry(design: PieceDesign): boolean {
  return design === 'hj12' || design === 'javelin' || design === 'airborneJavelin';
}

export function isSniperInfantry(design: PieceDesign): boolean {
  return design === 'qbu203' || design === 'mk22';
}

export function isAirDefenseInfantry(design: PieceDesign): boolean {
  return design === 'qw12' || design === 'stinger';
}

export function isAirDefenseDesign(design: PieceDesign): boolean {
  return pieceFamily(design) === 'airDefense' || isAirDefenseInfantry(design);
}

export function isStationaryAirDefenseDesign(design: PieceDesign): design is StationaryAirDefenseDesign {
  return design === 'hq16f' || design === 'patriot' || design === 'hq9' || design === 'typhon' || design === 'hq22' || design === 'thaad';
}

export function isFighterDesign(design: PieceDesign): boolean {
  return pieceFamily(design) === 'fighter';
}

export function isGroundAttackFighter(design: PieceDesign): boolean {
  return design === 'f15e' || design === 'mq9a' || design === 'j16Ground' || design === 'gj11' || design === 'j10Ground' || design === 'f16Ground' || design === 'fa18Ground'
    || design === 'av8b' || design === 'a10' || design === 'jh7' || design === 'f117' || design === 'q5';
}

/** Multiplier on the opponent's detection circles, independent of terrain fog. */
export function detectionMultiplier(design?: PieceDesign): number {
  if (design === 'gj11') return 0.4;
  if (design === 'j20' || design === 'f22') return 0.5;
  if (design === 'j35' || design === 'f35' || design === 'f117') return 0.6;
  return 1;
}

export function isReconDesign(design: PieceDesign): design is keyof typeof RECON_ALTITUDES {
  return Object.hasOwn(RECON_ALTITUDES, design);
}

export function isPatrolAircraft(design: PieceDesign): boolean {
  return isFighterDesign(design) || pieceFamily(design) === 'recon';
}

export function isAmphibiousDesign(design: PieceDesign): boolean {
  return design === 'type63a' || design === 'acv30';
}

export function aircraftPatrolRadius({ model, flightAltitude, speed = 2.2 }: {
  model: PieceDesign;
  flightAltitude: number;
  speed?: number;
}): number {
  return !isTransport(model) && flightAltitude > 0 && isPatrolAircraft(model) ? Math.round(speed) : 0;
}

export function highAltitudeInterceptCeiling(design: PieceDesign): number | undefined {
  if (design === 'hq16f' || design === 'patriot') return STATIONARY_AIR_DEFENSE_CEILINGS.medium;
  if (design === 'hq22') return 28;
  if (design === 'hq9' || design === 'typhon' || design === 'thaad') return STATIONARY_AIR_DEFENSE_CEILINGS.long;
  if (design === 'j7') return FIGHTER_ALTITUDE;
  if (design === 'j8') return RECON_ALTITUDES.jz8f;
  if (isFighterDesign(design) && !isGroundAttackFighter(design)) return RECON_ALTITUDES.u2;
}

export function targetsOnlyAir({ model, airDefense }: { model: PieceDesign; airDefense: boolean }): boolean {
  return (isFighterDesign(model) && !isGroundAttackFighter(model)) || airDefense ||
    isAirDefenseInfantry(model) || isStationaryAirDefenseDesign(model);
}

export function targetsOnlyVehicles(model: PieceDesign): boolean {
  return model === 'ptz89';
}

export function targetsVehiclesAndHelicopters(model: PieceDesign): boolean {
  return model === 'hj10';
}

export function canEngageTarget(
  attacker: { model: PieceDesign; damage: number; airDefense: boolean; maxTargetAltitude: number },
  altitude: number,
  target?: { model?: PieceDesign; pieceType?: string },
): boolean {
  if (attacker.damage <= 0) return false;
  if (targetsOnlyVehicles(attacker.model)) return altitude === 0 && target?.pieceType === '车';
  if (isGroundAttackFighter(attacker.model)) return altitude === 0;
  const targetModel = target?.model;
  const targetFamily = targetModel && pieceFamily(targetModel);
  if (targetsVehiclesAndHelicopters(attacker.model)) {
    return altitude === 0 ? target?.pieceType === '车' : altitude <= attacker.maxTargetAltitude && targetFamily === 'helicopter';
  }
  if (isAntiTankInfantry(attacker.model) && (targetFamily === 'infantry' || target?.pieceType === '兵')) return false;
  return altitude <= attacker.maxTargetAltitude &&
    (!targetsOnlyAir(attacker) || altitude > 0) &&
    !(targetModel && isPatrolAircraft(targetModel) && pieceFamily(attacker.model) === 'helicopter');
}

export function deploysOnArrival(model: PieceDesign): boolean {
  return model === 'm252' || (pieceFamily(model) === 'artillery' && model !== 'm1128') || isStationaryAirDefenseDesign(model);
}

export function defaultRainResistance(model: PieceDesign): number {
  const family = pieceFamily(model);
  if (family === 'infantry') return 3;
  if (family === 'helicopter' || isPatrolAircraft(model)) return 10;
  if (family === 'lightVehicle' ||
      ['zsl92', 'zbl08', 'lav3', 'stryker', 'm1128', 'm1129', 'acv30', 'pcl171', 'pcl181', 'pcl191', 'm777', 'm142', 'type625', 'mshorad', 'avenger', 'hq16f', 'patriot', 'hq9', 'typhon', 'hq22', 'thaad'].includes(model)) return 6;
  return 9;
}

export type WeaponKind = 'rifle' | 'machineGun' | 'autocannon' | 'cannon' | 'artillery' | 'rocket' | 'airMissile';

export function pieceWeapon(design: PieceDesign): WeaponKind {
  const family = pieceFamily(design);
  if (isGroundAttackFighter(design)) return 'rocket';
  if (family === 'fighter') return 'airMissile';
  if (family === 'helicopter' || isAntiTankInfantry(design) || isAirDefenseInfantry(design)
      || design === 'hj10' || design === 'hq17' || design === 'avenger' || design === 'phz89' || design === 'pcl191' || design === 'm142' || isStationaryAirDefenseDesign(design)) return 'rocket';
  if (family === 'tank' || design === 'zbd86' || design === 'ptz89' || design === 'm1128') return 'cannon';
  if (family === 'artillery' || design === 'm252') return 'artillery';
  if (design === 'm249') return 'machineGun';
  if (family === 'infantry') return 'rifle';
  if (family === 'lightVehicle' || design === 'zbl08' || design === 'stryker') return 'machineGun';
  return 'autocannon';
}

export function resolvePieceDesign(name: string): PieceDesign {
  const key = name.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');
  if (key.startsWith('fgm148空降')) return 'airborneJavelin';
  if (/^m249(?!\d)/.test(key)) return 'm249';
  if (/^m252(?!\d)/.test(key)) return 'm252';
  if (/^f15e(?![a-z0-9])/.test(key)) return 'f15e';
  if (/^mq9a(?![a-z0-9])/.test(key)) return 'mq9a';
  if (/^(?:pcl|pch)191/.test(key)) return 'pcl191';
  if (/^(?:歼|j)16(?!\d)/.test(key)) return 'j16Ground';
  if (/^(?:攻击|gj)11(?!\d)/.test(key)) return 'gj11';
  if (/^zbd86(?!\d)|^86式步兵战车/.test(key)) return 'zbd86';
  if (/^zbd03/.test(key)) return 'zbd03';
  if (/(?:hj|红箭)12(?!\d)/.test(key)) return 'hj12';
  if (/(?:hj|aft|红箭)10(?!\d)/.test(key)) return 'hj10';
  if (/fgm148(?!\d)|标枪|javelin/.test(key)) return 'javelin';
  if (/^(?:qbz)?191(?!\d)/.test(key)) return 'qbz191';
  if (/qbu203(?!\d)/.test(key)) return 'qbu203';
  if (/mk22(?!\d)/.test(key)) return 'mk22';
  if (/(?:qw|前卫)12(?!\d)/.test(key)) return 'qw12';
  if (/^(?:hq|红旗)16f(?![a-z0-9])/.test(key)) return 'hq16f';
  if (/^(?:hq|红旗)22(?!\d)/.test(key)) return 'hq22';
  if (/^thaad|萨德/.test(key)) return 'thaad';
  if (/^(?:hq|红旗)9(?!\d)/.test(key)) return 'hq9';
  if (/^mim104(?!\d)|爱国者|patriot/.test(key)) return 'patriot';
  if (/台风|typhon/.test(key)) return 'typhon';
  if (/^(?:plb|type)?625e?(?!\d)/.test(key)) return 'type625';
  if (/^(?:hq|红旗)17(?!\d)/.test(key)) return 'hq17';
  if (/^(?:pgz|gz)0?9(?!\d)/.test(key)) return 'pgz09';
  if (/mshorad|sgt\.?stout|斯托特/.test(key)) return 'mshorad';
  if (/^(?:an\/?twq1(?!\d)|复仇者)|avenger/.test(key)) return 'avenger';
  if (/fim92(?!\d)|毒刺|stinger/.test(key)) return 'stinger';
  if (/猛士(?:三代|3代)|mengshi3/.test(key)) return 'mengshi3';
  if (/悍马|humvee|hmmwv/.test(key)) return 'humvee';
  if (/^m1117(?!\d)/.test(key)) return 'm1117';
  if (/^m?atv(?:$|防地雷|美军|mrap)|^m1240(?!\d)/.test(key)) return 'matv';
  if (/^m163(?!\d)/.test(key)) return 'm163';
  if (/^(?:j|歼)10(?!\d)/.test(key)) return /对地|ground|strike/.test(key) ? 'j10Ground' : 'j10';
  if (/^f16(?!\d)/.test(key)) return /对地|ground|strike/.test(key) ? 'f16Ground' : 'f16';
  if (/^f\/?a18(?!\d)/.test(key)) return 'fa18Ground';
  if (/^av8b|harrierii|鹞(?:ii|2)/.test(key)) return 'av8b';
  if (/^a10(?!\d)|疣猪|warthog/.test(key)) return 'a10';
  if (/^(?:强|q|a)5(?!\d)/.test(key)) return 'q5';
  if (/^(?:jh|歼轰)7(?!\d)|飞豹/.test(key)) return 'jh7';
  if (/^f117(?!\d)|夜鹰/.test(key)) return 'f117';
  if (/^(?:j|歼)20(?!\d)/.test(key)) return 'j20';
  if (/^f22(?!\d)/.test(key)) return 'f22';
  if (/^(?:j|歼)35(?!\d)/.test(key)) return 'j35';
  if (/^f35(?!\d)/.test(key)) return 'f35';
  if (/^f15(?!\d)/.test(key)) return 'f15';
  if (/^(?:j|歼)11(?!\d)/.test(key)) return 'j11';
  if (/^f14(?!\d)/.test(key)) return 'f14';
  if (/^(?:j|歼)8(?!\d)/.test(key)) return 'j8';
  if (/^(?:j|歼)7(?!\d)/.test(key)) return 'j7';
  if (/^(?:jz|歼侦)8f(?![a-z0-9])/.test(key)) return 'jz8f';
  if (/^u2(?!\d)/.test(key)) return 'u2';
  if (/^rq4(?!\d)|全球鹰|globalhawk/.test(key)) return 'rq4';
  if (/^(?:z|wz|直|武直)9w(?!\d)/.test(key)) return 'z9w';
  if (/^(?:z|wz|直|武直)10(?!\d)/.test(key)) return 'z10';
  if (/^(?:z|wz|直|武直)19(?!\d)/.test(key)) return 'z19';
  if (/^ah64(?!\d)|apache|阿帕奇/.test(key)) return 'apache';
  if (/^ah1z(?!\d)|viper|蝰蛇/.test(key)) return 'viper';
  if (/^ah6(?!\d)|littlebird|小鸟/.test(key)) return 'littleBird';
  if (/59式|ztz59|type59/.test(key)) return 'type59';
  if (/^(?:type|zts)?63a(?!\d)/.test(key)) return 'type63a';
  if (/15式|ztq15|type15/.test(key)) return 'type15';
  if (/96式|96主战坦克|ztz96|type96/.test(key)) return 'type96';
  if (/99式|ztz99|type99/.test(key)) return 'type99';
  if (/^(?:100(?:式)?支援(?:战)?车|type100support)/.test(key)) return 'type100Support';
  if (/^(?:100(?:式)?(?:主战)?坦克|ztz100|type100)/.test(key)) return 'type100';
  if (/^m10(?!\d)|booker|布克/.test(key)) return 'booker';
  if (/^m1(?:a\d)?(?:sep|主战坦克|tank|$)|abrams|艾布拉姆斯/.test(key)) return 'abrams';
  if (/04a式|zbd04a|^04a$/.test(key)) return 'zbd04a';
  if (/^m2(?:a\d|步兵战车|步战车|ifv|$)|bradley|布拉德利/.test(key)) return 'bradley';
  if (/^zsl92(?!\d)|^92式轮式步兵战车/.test(key)) return 'zsl92';
  if (/zbl0?8|08式轮式/.test(key)) return 'zbl08';
  if (/m1129(?!\d)/.test(key)) return 'm1129';
  if (/m1128(?!\d)/.test(key)) return 'm1128';
  if (/stryker|斯特赖克|斯崔克|^m1126(?!\d)/.test(key)) return 'stryker';
  if (/^acv30(?!\d)/.test(key)) return 'acv30';
  if (/lav(?:3|iii)/.test(key)) return 'lav3';
  if (/pcl171|171型车载/.test(key)) return 'pcl171';
  if (/pcl181|181型车载/.test(key)) return 'pcl181';
  if (/plz0?5/.test(key)) return 'plz05';
  if (/ptz89|89(?:式)?(?:自行)?反坦克炮/.test(key)) return 'ptz89';
  if (/phz89|89式(?:122毫米)?自行火箭炮/.test(key)) return 'phz89';
  if (/m142(?!\d)|himars/.test(key)) return 'm142';
  if (/^m777(?!\d)/.test(key)) return 'm777';
  if (/m109/.test(key)) return 'm109';
  if (/榴弹炮|自行火炮|howitzer|artillery/.test(key)) return 'artillery';
  if (/坦克|tank/.test(key)) return 'tank';
  if (/步战车|步兵战车|装甲车|战车|ifv/.test(key)) return 'ifv';
  return key === '步兵' || key === '新兵' || key === 'infantry' || key.startsWith('m4a1') ? 'infantry' : 'rifleman';
}
