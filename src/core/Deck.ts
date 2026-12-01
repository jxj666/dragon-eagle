import { HAND_SIZE } from '../config';

/** 当前基地星级占一半概率，其余概率由可用的低星档位均分。 */
export function drawHand<Card extends { stars: number }>(deck: readonly Card[], baseLevel: number): Card[] {
  const ranks = new Map<number, Card[]>();
  for (const card of deck) {
    if (card.stars > baseLevel) continue;
    const rank = ranks.get(card.stars);
    if (rank) rank.push(card);
    else ranks.set(card.stars, [card]);
  }
  const currentRank = ranks.get(baseLevel);
  ranks.delete(baseLevel);
  const lowerRanks = [...ranks.values()];
  if (!currentRank && lowerRanks.length === 0) return [];

  return Array.from({ length: HAND_SIZE }, () => {
    const rank = currentRank && (lowerRanks.length === 0 || Math.random() < 0.5)
      ? currentRank
      : lowerRanks[Math.floor(Math.random() * lowerRanks.length)];
    return rank[Math.floor(Math.random() * rank.length)];
  });
}
