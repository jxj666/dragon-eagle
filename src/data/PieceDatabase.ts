// ============ 棋子参数数据库（多维数组结构，可扩展） ============
// 以「类别 → 棋子列表」的多维数组组织，支持注册/查询/更新/删除，
// 可随时新增兵种、旗帜、弹道等任意类型的棋子参数。

import { MAIN_BASE_HP } from '../config';

export interface PieceParams {
  id: string;
  name: string;
  icon: string; // icons.svg 中的图标标识
  category: string;
  desc?: string;
  // 通用战斗字段（按类别选用）
  cost?: number; // 部署消耗
  hp?: number;
  damage?: number;
  speed?: number; // 每格移动耗时 = 1/speed
  range?: number; // 攻击距离（格子）
  attackCooldown?: number; // 秒
  flying?: boolean;
  scale?: number;
  color?: number;
  mainBase?: boolean;
  // 可扩展：任意附加字段（技能、标签、特效等）
  [key: string]: unknown;
}

export interface PieceCategory {
  key: string;
  name: string;
  pieces: PieceParams[];
}

export class PieceDatabase {
  private categories: PieceCategory[] = [];

  /** 注册一个类别及其棋子列表 */
  register(categoryKey: string, categoryName: string, pieces: PieceParams[]): void {
    this.categories.push({ key: categoryKey, name: categoryName, pieces });
  }

  /** 按类别+id 查询 */
  get(categoryKey: string, id: string): PieceParams | undefined {
    return this.categories.find((c) => c.key === categoryKey)?.pieces.find((p) => p.id === id);
  }

  /** 全库按 id 查询（忽略类别） */
  getById(id: string): PieceParams | undefined {
    for (const c of this.categories) {
      const p = c.pieces.find((p) => p.id === id);
      if (p) return p;
    }
    return undefined;
  }

  /** 列出棋子：可指定类别，缺省返回全部 */
  list(categoryKey?: string): PieceParams[] {
    if (!categoryKey) return this.categories.flatMap((c) => c.pieces);
    return this.categories.find((c) => c.key === categoryKey)?.pieces ?? [];
  }

  /** 更新某棋子参数（局部补丁） */
  update(categoryKey: string, id: string, patch: Partial<PieceParams>): boolean {
    const piece = this.get(categoryKey, id);
    if (!piece) return false;
    Object.assign(piece, patch);
    return true;
  }

  /** 删除某棋子 */
  remove(categoryKey: string, id: string): boolean {
    const cat = this.categories.find((c) => c.key === categoryKey);
    if (!cat) return false;
    const idx = cat.pieces.findIndex((p) => p.id === id);
    if (idx < 0) return false;
    cat.pieces.splice(idx, 1);
    return true;
  }

  /** 导出全部类别（多维数组） */
  toArray(): PieceCategory[] {
    return this.categories;
  }

  /** 导出 JSON 字符串（便于存档/网络同步） */
  toJSON(): string {
    return JSON.stringify(this.categories);
  }
}

// ============ 默认数据 ============

export const pieceDB = new PieceDatabase();

pieceDB.register('unit', '兵种', [
  {
    id: 'soldier', name: '小兵', icon: 'shield', category: 'unit', desc: '基础近战单位',
    cost: 2, hp: 300, damage: 30, speed: 2.6, range: 1.5, attackCooldown: 1.1,
    flying: false, scale: 0.9, color: 0x06d6a0,
  },
  // 示例：后续可在此追加新兵种，例如
  // { id: 'long', name: '小龙', icon: 'dragon', category: 'unit', cost: 5, hp: 420, ... flying: true },
]);

pieceDB.register('building', '据点', [
  {
    id: 'main-base', name: '主基地', icon: 'flag', category: 'building', mainBase: true,
    hp: MAIN_BASE_HP, damage: 0, range: 0, attackCooldown: 0, scale: 1.0,
  },
  {
    id: 'flag-small', name: '城镇', icon: 'town', category: 'building',
    hp: 900, damage: 0, range: 0, attackCooldown: 0, scale: 1.0,
  },
]);

pieceDB.register('projectile', '弹道', [
  {
    id: 'arrow', name: '箭矢', icon: 'bow', category: 'projectile',
    speed: 8, damage: 30, scale: 0.09, color: 0xffd166,
  },
]);
