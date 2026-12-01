import { getAllDefaultCards, getDefaultCardsForLocale } from '../data/defaultCards';
import type { GameCard, Locale } from '../models/card';
import { STORAGE_KEYS } from './storageKeys';

/**
 * Persistence contract for game cards (questions & dares).
 * Replace LocalStorageCardRepository with an API implementation later without modifying stores or UI.
 */
export interface ICardRepository {
  getAll(): Promise<GameCard[]>;
  saveAll(cards: GameCard[]): Promise<void>;
  resetDefaultsForLocale(locale: Locale, currentCards: GameCard[]): Promise<GameCard[]>;
}

class LocalStorageCardRepository implements ICardRepository {
  async getAll(): Promise<GameCard[]> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CARDS);
      if (!raw) {
        const seeded = getAllDefaultCards();
        await this.saveAll(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const seeded = getAllDefaultCards();
        await this.saveAll(seeded);
        return seeded;
      }

      // Ensure any newly introduced default cards for supported locales exist without overwriting user edits
      const existingIds = new Set((parsed as GameCard[]).map((c) => c.id));
      const missingDefaults = getAllDefaultCards().filter((c) => !existingIds.has(c.id));
      if (missingDefaults.length > 0) {
        const merged = [...(parsed as GameCard[]), ...missingDefaults];
        await this.saveAll(merged);
        return merged;
      }

      return parsed as GameCard[];
    } catch {
      return getAllDefaultCards();
    }
  }

  async saveAll(cards: GameCard[]): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
  }

  async resetDefaultsForLocale(locale: Locale, currentCards: GameCard[]): Promise<GameCard[]> {
    const keptCards = currentCards.filter(
      (card) => card.locale !== locale || card.isCustom,
    );
    const defaultsForLocale = getDefaultCardsForLocale(locale);
    const updated = [...defaultsForLocale, ...keptCards];
    await this.saveAll(updated);
    return updated;
  }
}

export const cardRepository: ICardRepository = new LocalStorageCardRepository();
