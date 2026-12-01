import type { GameCard, Locale } from '../models/card';
import { DEFAULT_CARDS_ES } from './defaultCards.es';
import { DEFAULT_CARDS_EN } from './defaultCards.en';

const DEFAULT_CARDS_BY_LOCALE: Record<Locale, GameCard[]> = {
  es: DEFAULT_CARDS_ES,
  en: DEFAULT_CARDS_EN,
};

export function getDefaultCardsForLocale(locale: Locale): GameCard[] {
  return (DEFAULT_CARDS_BY_LOCALE[locale] ?? DEFAULT_CARDS_BY_LOCALE.es).map((card) => ({
    ...card,
  }));
}

export function getAllDefaultCards(): GameCard[] {
  return [...DEFAULT_CARDS_ES, ...DEFAULT_CARDS_EN].map((card) => ({ ...card }));
}
