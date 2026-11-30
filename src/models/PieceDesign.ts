const families = {
  rifleman: 'infantry',
  infantry: 'infantry',
  type99: 'tank',
  abrams: 'tank',
  zbd04a: 'ifv',
  bradley: 'ifv',
  tank: 'tank',
  ifv: 'ifv',
} as const;

export type PieceDesign = keyof typeof families;

export function pieceFamily(design: PieceDesign) {
  return families[design];
}

export function resolvePieceDesign(name: string): PieceDesign {
  const key = name.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');
  if (/99式|ztz99|type99/.test(key)) return 'type99';
  if (/^m1(?:a\d)?(?:sep|主战坦克|tank|$)|abrams|艾布拉姆斯/.test(key)) return 'abrams';
  if (/04a式|zbd04a|^04a$/.test(key)) return 'zbd04a';
  if (/^m2(?:a\d|步兵战车|步战车|ifv|$)|bradley|布拉德利/.test(key)) return 'bradley';
  if (/坦克|tank/.test(key)) return 'tank';
  if (/步战车|步兵战车|装甲车|战车|ifv/.test(key)) return 'ifv';
  return key === '步兵' || key === 'infantry' ? 'infantry' : 'rifleman';
}
