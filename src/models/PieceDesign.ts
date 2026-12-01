const families = {
  rifleman: 'infantry',
  infantry: 'infantry',
  hj12: 'infantry',
  javelin: 'infantry',
  qbu203: 'infantry',
  mk22: 'infantry',
  qw12: 'infantry',
  stinger: 'infantry',
  mengshi3: 'lightVehicle',
  humvee: 'lightVehicle',
  type59: 'tank',
  type15: 'tank',
  type96: 'tank',
  type99: 'tank',
  booker: 'tank',
  abrams: 'tank',
  zbd04a: 'ifv',
  bradley: 'ifv',
  zbl08: 'ifv',
  lav3: 'ifv',
  stryker: 'ifv',
  pcl181: 'artillery',
  plz05: 'artillery',
  m777: 'artillery',
  m109: 'artillery',
  z9w: 'helicopter',
  z10: 'helicopter',
  z19: 'helicopter',
  apache: 'helicopter',
  viper: 'helicopter',
  littleBird: 'helicopter',
  j10: 'fighter',
  f16: 'fighter',
  type625: 'airDefense',
  hq17: 'airDefense',
  pgz09: 'airDefense',
  mshorad: 'airDefense',
  avenger: 'airDefense',
  m163: 'airDefense',
  hq16f: 'airDefense',
  patriot: 'airDefense',
  hq9: 'airDefense',
  typhon: 'airDefense',
  artillery: 'artillery',
  tank: 'tank',
  ifv: 'ifv',
} as const;

export type PieceDesign = keyof typeof families;
export type StationaryAirDefenseDesign = 'hq16f' | 'patriot' | 'hq9' | 'typhon';

export const INFANTRY_MODEL_SCALE = 0.8;
export const INFANTRY_DEPLOYMENT_COUNT = 3;
export const FIGHTER_PATROL_RADIUS = 5;
export const FIGHTER_ALTITUDE = 16;

export function pieceFamily(design: PieceDesign) {
  return families[design];
}

export function isAntiTankInfantry(design: PieceDesign): boolean {
  return design === 'hj12' || design === 'javelin';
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
  return design === 'hq16f' || design === 'patriot' || design === 'hq9' || design === 'typhon';
}

export function isFighterDesign(design: PieceDesign): boolean {
  return pieceFamily(design) === 'fighter';
}

export function targetsOnlyAir({ model, airDefense }: { model: PieceDesign; airDefense: boolean }): boolean {
  return airDefense || isAirDefenseInfantry(model) || isFighterDesign(model) || isStationaryAirDefenseDesign(model);
}

export function canTargetAltitude(
  attacker: { model: PieceDesign; airDefense: boolean; maxTargetAltitude: number },
  altitude: number,
  target?: PieceDesign,
): boolean {
  const targetFamily = target && pieceFamily(target);
  if (targetFamily && isAirDefenseInfantry(attacker.model) && targetFamily !== 'helicopter') return false;
  return altitude <= attacker.maxTargetAltitude &&
    (!targetsOnlyAir(attacker) || altitude > 0) &&
    !(targetFamily === 'fighter' && pieceFamily(attacker.model) === 'helicopter');
}

export function isStationaryUnit({ model }: { model: PieceDesign }): boolean {
  return model === 'm777' || isFighterDesign(model) || isStationaryAirDefenseDesign(model);
}

export function unitDeploymentCount(design: PieceDesign): number {
  return design === 'rifleman' || design === 'infantry' ? INFANTRY_DEPLOYMENT_COUNT : 1;
}

export type WeaponKind = 'rifle' | 'machineGun' | 'autocannon' | 'cannon' | 'artillery' | 'rocket' | 'airMissile';

export function pieceWeapon(design: PieceDesign): WeaponKind {
  const family = pieceFamily(design);
  if (family === 'fighter') return 'airMissile';
  if (family === 'helicopter' || isAntiTankInfantry(design) || isAirDefenseInfantry(design)
      || design === 'hq17' || design === 'avenger' || isStationaryAirDefenseDesign(design)) return 'rocket';
  if (family === 'tank') return 'cannon';
  if (family === 'artillery') return 'artillery';
  if (family === 'infantry') return 'rifle';
  if (family === 'lightVehicle' || design === 'zbl08' || design === 'stryker') return 'machineGun';
  return 'autocannon';
}

export function resolvePieceDesign(name: string): PieceDesign {
  const key = name.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');
  if (/(?:hj|红箭)12(?!\d)/.test(key)) return 'hj12';
  if (/fgm148(?!\d)|标枪|javelin/.test(key)) return 'javelin';
  if (/qbu203(?!\d)/.test(key)) return 'qbu203';
  if (/mk22(?!\d)/.test(key)) return 'mk22';
  if (/(?:qw|前卫)12(?!\d)/.test(key)) return 'qw12';
  if (/^(?:hq|红旗)16f(?![a-z0-9])/.test(key)) return 'hq16f';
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
  if (/^m163(?!\d)/.test(key)) return 'm163';
  if (/^(?:j|歼)10(?!\d)/.test(key)) return 'j10';
  if (/^f16(?!\d)/.test(key)) return 'f16';
  if (/^(?:z|wz|直|武直)9w(?!\d)/.test(key)) return 'z9w';
  if (/^(?:z|wz|直|武直)10(?!\d)/.test(key)) return 'z10';
  if (/^(?:z|wz|直|武直)19(?!\d)/.test(key)) return 'z19';
  if (/^ah64(?!\d)|apache|阿帕奇/.test(key)) return 'apache';
  if (/^ah1z(?!\d)|viper|蝰蛇/.test(key)) return 'viper';
  if (/^ah6(?!\d)|littlebird|小鸟/.test(key)) return 'littleBird';
  if (/59式|ztz59|type59/.test(key)) return 'type59';
  if (/15式|ztq15|type15/.test(key)) return 'type15';
  if (/96式|96主战坦克|ztz96|type96/.test(key)) return 'type96';
  if (/99式|ztz99|type99/.test(key)) return 'type99';
  if (/^m10(?!\d)|booker|布克/.test(key)) return 'booker';
  if (/^m1(?:a\d)?(?:sep|主战坦克|tank|$)|abrams|艾布拉姆斯/.test(key)) return 'abrams';
  if (/04a式|zbd04a|^04a$/.test(key)) return 'zbd04a';
  if (/^m2(?:a\d|步兵战车|步战车|ifv|$)|bradley|布拉德利/.test(key)) return 'bradley';
  if (/zbl0?8|08式轮式/.test(key)) return 'zbl08';
  if (/stryker|斯特赖克|^m1126(?!\d)/.test(key)) return 'stryker';
  if (/lav(?:3|iii)/.test(key)) return 'lav3';
  if (/pcl181|181型车载/.test(key)) return 'pcl181';
  if (/plz0?5/.test(key)) return 'plz05';
  if (/^m777(?!\d)/.test(key)) return 'm777';
  if (/m109/.test(key)) return 'm109';
  if (/榴弹炮|自行火炮|howitzer|artillery/.test(key)) return 'artillery';
  if (/坦克|tank/.test(key)) return 'tank';
  if (/步战车|步兵战车|装甲车|战车|ifv/.test(key)) return 'ifv';
  return key === '步兵' || key === '新兵' || key === 'infantry' || key.startsWith('m4a1') ? 'infantry' : 'rifleman';
}
