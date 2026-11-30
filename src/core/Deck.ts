import { HAND_SIZE } from '../config';

/** 每张牌先等概率抽一个已解锁的星级，再抽该星级中的兵种。 */
export function drawHand<Card extends { stars: number }>(deck: readonly Card[], baseLevel: number): Card[] {
  const ranks = new Map<number, Card[]>();
  for (const card of deck) {
    if (card.stars > baseLevel) continue;
    const rank = ranks.get(card.stars);
    if (rank) rank.push(card);
    else ranks.set(card.stars, [card]);
  }
  const eligible = [...ranks.values()];
  if (!eligible.length) return [];
  return Array.from({ length: HAND_SIZE }, () => {
    const rank = eligible[Math.floor(Math.random() * eligible.length)];
    return rank[Math.floor(Math.random() * rank.length)];
  });
}
