const families = {
  rifleman: 'infantry',
  infantry: 'infantry',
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
  pcl181: 'artillery',
  plz05: 'artillery',
  m777: 'artillery',
  m109: 'artillery',
  artillery: 'artillery',
  tank: 'tank',
  ifv: 'ifv',
} as const;

export type PieceDesign = keyof typeof families;

export function pieceFamily(design: PieceDesign) {
  return families[design];
}

export function resolvePieceDesign(name: string): PieceDesign {
  const key = name.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');
  if (/59式|ztz59|type59/.test(key)) return 'type59';
  if (/15式|ztq15|type15/.test(key)) return 'type15';
  if (/96式|96主战坦克|ztz96|type96/.test(key)) return 'type96';
  if (/99式|ztz99|type99/.test(key)) return 'type99';
  if (/^m10(?!\d)|booker|布克/.test(key)) return 'booker';
  if (/^m1(?:a\d)?(?:sep|主战坦克|tank|$)|abrams|艾布拉姆斯/.test(key)) return 'abrams';
  if (/04a式|zbd04a|^04a$/.test(key)) return 'zbd04a';
  if (/^m2(?:a\d|步兵战车|步战车|ifv|$)|bradley|布拉德利/.test(key)) return 'bradley';
  if (/zbl0?8|08式轮式/.test(key)) return 'zbl08';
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
