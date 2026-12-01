import type { ArenaSize, Team } from '../config';
import { CARD_TYPE_LABELS, type CardType } from '../data/EffectCards';

export type Language = 'zh' | 'en';
export type Translation = readonly [chinese: string, english: string];

const storageKey = 'long-eagle-language';
const targets = ['text', 'title', 'aria-label', 'placeholder'] as const;
type Target = typeof targets[number];
const selector = targets.map((target) => `[data-lang-${target}-zh]`).join(',');

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // The switch still works for this session when storage is unavailable.
  }

  if (typeof navigator === 'undefined') return 'en';
  for (const locale of [...(navigator.languages ?? []), navigator.language]) {
    const primary = locale?.toLowerCase().split('-')[0];
    if (primary === 'zh' || primary === 'en') return primary;
  }
  return 'en';
}

let currentLanguage = initialLanguage();

export function getLanguage(): Language {
  return currentLanguage;
}

export function translate(chinese: string, english: string): string {
  return currentLanguage === 'zh' ? chinese : english;
}

export function updateDocumentLanguage(): void {
  document.documentElement.lang = translate('zh-CN', 'en');
  document.title = translate('龙与鹰', 'Long & Eagle');
}

export function setLanguage(language: Language, root: HTMLElement): void {
  currentLanguage = language;
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // Some contexts deny browser storage.
  }
  updateDocumentLanguage();
  for (const element of root.querySelectorAll(selector)) {
    for (const target of targets) {
      const value = element.getAttribute(`data-lang-${target}-${language}`);
      if (value !== null) applyTranslation(element, target, value);
    }
  }
}

function applyTranslation(element: Element, target: Target, value: string): void {
  if (target === 'text') element.textContent = value;
  else element.setAttribute(target, value);
}

export function bindTranslation(element: Element, target: Target, chinese: string, english: string): void {
  element.setAttribute(`data-lang-${target}-zh`, chinese);
  element.setAttribute(`data-lang-${target}-en`, english);
  applyTranslation(element, target, translate(chinese, english));
}

function escapeMarkup(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function translationAttrs(target: Target, chinese: string, english: string): string {
  const initial = target === 'text' ? '' : `${target}="${escapeMarkup(translate(chinese, english))}" `;
  return `${initial}data-lang-${target}-zh="${escapeMarkup(chinese)}" data-lang-${target}-en="${escapeMarkup(english)}"`;
}

export function localized(chinese: string, english: string): string {
  return `<span ${translationAttrs('text', chinese, english)}>${escapeMarkup(translate(chinese, english))}</span>`;
}

export function localizedOption(value: string, chinese: string, english: string, selected = false): string {
  return `<option value="${escapeMarkup(value)}"${selected ? ' selected' : ''} ${translationAttrs('text', chinese, english)}>${escapeMarkup(translate(chinese, english))}</option>`;
}

export const teamNames: Record<Team, Translation> = { ally: ['龙', 'Dragon'], enemy: ['鹰', 'Eagle'] };
export const mapNames: Record<ArenaSize, Translation> = { small: ['小型', 'Small'], medium: ['中型', 'Medium'], large: ['大型', 'Large'] };
const cardTypesEn: Record<CardType, string> = { normal: 'Standard', stationary: 'Stationary', effect: 'Effect' };

export function cardTypeName(type: CardType, language = currentLanguage): string {
  return language === 'zh' ? CARD_TYPE_LABELS[type] : cardTypesEn[type];
}
