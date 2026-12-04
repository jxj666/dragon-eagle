import type { Team, UnitDef } from '../config';
import { pieceFamily, type PieceDesign } from '../models/PieceDesign';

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
  special: '支援卡',
} as const;

export type CardType = keyof typeof CARD_TYPE_LABELS;

export function getCardType(card: CardDef): CardType {
  if (isEffectCard(card)) return 'special';
  return card.flightAltitude > 0 && pieceFamily(card.model) !== 'helicopter' ? 'special' : 'normal';
}

function speedFromReferenceKmh(referenceKmh: number): number {
  const speed = Math.cbrt(referenceKmh) / 2;
  return Math.round(speed * 10) / 10;
}

export const MISSILE_BLAST_DIAMETER = 3;

// 参考时速和取值依据见 rules/unit-speeds.md。
export const EFFECT_CARDS: Record<Team, EffectCardDef> = {
  ally: { kind: 'missile', id: 'df11', name: '东风-11短程弹道导弹', cost: 3, stars: 3, damage: 30, speed: speedFromReferenceKmh(5310), maxDeviation: 2 },
  enemy: { kind: 'missile', id: 'tomahawk', name: '战斧导弹', cost: 3, stars: 3, damage: 30, speed: speedFromReferenceKmh(885), maxDeviation: 1 },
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
