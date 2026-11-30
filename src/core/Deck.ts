import { HAND_SIZE } from '../config';
import type { UnitDef } from '../config';

/** 每张牌先等概率抽一个已解锁的星级，再抽该星级中的兵种。 */
export function drawHand(deck: readonly UnitDef[], baseLevel: number): UnitDef[] {
  const ranks = new Map<number, UnitDef[]>();
  for (const unit of deck) {
    if (unit.stars > baseLevel) continue;
    const rank = ranks.get(unit.stars);
    if (rank) rank.push(unit);
    else ranks.set(unit.stars, [unit]);
  }
  const eligible = [...ranks.values()];
  if (!eligible.length) return [];
  return Array.from({ length: HAND_SIZE }, () => {
    const rank = eligible[Math.floor(Math.random() * eligible.length)];
    return rank[Math.floor(Math.random() * rank.length)];
  });
}
