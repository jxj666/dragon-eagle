import type { Team, UnitDef } from '../config';
import { pieceFamily, type PieceDesign } from '../models/PieceDesign';

export type MissileVariant = 'df11' | 'tomahawk' | 'cj1000' | 'mgm140';
export type MissileClass = 'cruise' | 'supersonicCruise' | 'ballistic';

const interceptRates = {
  thaad: { cruise: 0.8, supersonicCruise: 0.7, ballistic: 0.6 },
  hq9: { cruise: 0.6, supersonicCruise: 0.5, ballistic: 0.4 },
} satisfies Partial<Record<PieceDesign, Record<MissileClass, number>>>;

export function missileInterceptRates(model: PieceDesign) {
  if (model === 'thaad' || model === 'hq9') return interceptRates[model];
}
export type CardModel = PieceDesign | MissileVariant;

export interface EffectCardDef {
  kind: 'missile';
  id: MissileVariant;
  missileClass: MissileClass;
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
export const EFFECT_CARDS: Record<Team, readonly EffectCardDef[]> = {
  ally: [{ kind: 'missile', id: 'df11', missileClass: 'ballistic', name: '东风-11短程弹道导弹', cost: 3, stars: 3, damage: 30, speed: speedFromReferenceKmh(5310), maxDeviation: 2 },
    { kind: 'missile', id: 'cj1000', missileClass: 'supersonicCruise', name: '长剑-1000巡航导弹', cost: 4, stars: 4, damage: 40, speed: 10, maxDeviation: 0.8 }],
  enemy: [{ kind: 'missile', id: 'tomahawk', missileClass: 'cruise', name: '战斧导弹', cost: 3, stars: 3, damage: 30, speed: speedFromReferenceKmh(885), maxDeviation: 1 },
    { kind: 'missile', id: 'mgm140', missileClass: 'ballistic', name: 'MGM-140战术弹道导弹', cost: 6, stars: 4, damage: 48, speed: 9.2, maxDeviation: 1.2 }],
};

export function getEffectCard(team: Team, id: string): EffectCardDef | undefined {
  return EFFECT_CARDS[team].find(card => card.id === id);
}

export function isEffectCard(card: CardDef): card is EffectCardDef {
  return 'kind' in card;
}

export function isMissileVariant(design: CardModel): design is MissileVariant {
  return design === 'df11' || design === 'tomahawk' || design === 'cj1000' || design === 'mgm140';
}
