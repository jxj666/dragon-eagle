import type { Team, UnitDef } from '../config';
import { isStationaryUnit, type PieceDesign } from '../models/PieceDesign';

export type MissileVariant = 'df11' | 'tomahawk';
export type CardModel = PieceDesign | MissileVariant;

export interface EffectCardDef {
  kind: 'missile';
  id: MissileVariant;
  name: string;
  cost: number;
  stars: number;
  damage: number;
  speed: number;
  maxDeviation: number;
}

export type CardDef = UnitDef | EffectCardDef;

export const CARD_TYPE_LABELS = {
  normal: '普通卡',
  stationary: '驻留卡',
  effect: '效果卡',
} as const;

export type CardType = keyof typeof CARD_TYPE_LABELS;

export function getCardType(card: CardDef): CardType {
  if (isEffectCard(card)) return 'effect';
  return isStationaryUnit(card) ? 'stationary' : 'normal';
}

export const MISSILE_BLAST_DIAMETER = 3;

export const EFFECT_CARDS: Record<Team, EffectCardDef> = {
  ally: { kind: 'missile', id: 'df11', name: '东风-11短程弹道导弹', cost: 5, stars: 3, damage: 30, speed: 60, maxDeviation: 2 },
  enemy: { kind: 'missile', id: 'tomahawk', name: '战斧导弹', cost: 5, stars: 3, damage: 30, speed: 24, maxDeviation: 1 },
};

export function getEffectCard(team: Team, id: string): EffectCardDef | undefined {
  const card = EFFECT_CARDS[team];
  return card.id === id ? card : undefined;
}

export function isEffectCard(card: CardDef): card is EffectCardDef {
  return 'kind' in card;
}

export function isMissileVariant(design: CardModel): design is MissileVariant {
  return design === 'df11' || design === 'tomahawk';
}
