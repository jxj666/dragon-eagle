// ============ 龙与鹰 · 全局配置 ============

import { pieceDB } from './data/PieceDatabase';

export type Team = 'ally' | 'enemy';

export interface UnitStats {
  id: string;
  name: string;
  icon: string;
  cost: number; // 圣水消耗
  hp: number;
  damage: number;
  speed: number; // 单位/秒
  range: number; // 攻击距离（0 = 近战）
  attackCooldown: number; // 秒
  flying: boolean; // 是否飞行
  scale: number;
  color: number; // 主体色
}

export const ARENA = {
  width: 32, // X 方向（格子 32 列）
  depth: 36, // Z 方向（格子 36 行）
  maxZ: 18,
};

export const ELIXIR = {
  start: 5,
  cap: 10,
  regenPerSec: 0.2, // 5 秒生成 1 点
};

/**
 * 兵种定义：由可扩展数据库（PieceDatabase）派生。
 * 新增兵种只需在 PieceDatabase 的 unit 类别追加条目。
 */
export const UNIT_DEFS: Record<string, UnitStats> = Object.fromEntries(
  pieceDB.list('unit').map((p) => [
    p.id,
    {
      id: p.id as string,
      name: p.name as string,
      icon: p.icon as string,
      cost: p.cost as number,
      hp: p.hp as number,
      damage: p.damage as number,
      speed: p.speed as number,
      range: p.range as number,
      attackCooldown: p.attackCooldown as number,
      flying: p.flying as boolean,
      scale: p.scale as number,
      color: p.color as number,
    },
  ]),
);

export const HAND_SIZE = 4;
export const DECK: string[] = pieceDB.list('unit').map((p) => p.id as string);

/** 阵营色：龙方（ally）红旗、鹰方（enemy）蓝旗 */
export const TEAM_COLORS: Record<Team, number> = { ally: 0xe63946, enemy: 0x3a86ff };

/** 占领规则：旗帜邻近格有己方棋子且无对手棋子时开始占领 */
export const OCCUPY = {
  grayTime: 10, // 秒：占领进行 10s 后旗面变灰
  totalTime: 20, // 秒：再过 10s（共 20s）旗帜归占领方所有
  grayColor: 0x9e9e9e, // 占领中的灰色
};
