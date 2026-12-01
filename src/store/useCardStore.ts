import { create } from 'zustand';
import type { CreateCardInput, GameCard, Locale } from '../models/card';
import { cardRepository } from '../repositories/cardRepository';

interface CardState {
  cards: GameCard[];
  isLoaded: boolean;
  loadCards: () => Promise<void>;
  addCard: (input: CreateCardInput) => Promise<string | null>;
  toggleCard: (id: string) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  resetDefaults: (locale: Locale) => Promise<void>;
}

function generateCardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useCardStore = create<CardState>((set, get) => ({
  cards: [],
  isLoaded: false,

  loadCards: async () => {
    const cards = await cardRepository.getAll();
    set({ cards, isLoaded: true });
  },

  addCard: async ({ text, category, locale }) => {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const newCard: GameCard = {
      id: generateCardId(),
      text: trimmed,
      category,
      locale,
      isCustom: true,
      enabled: true,
      createdAt: Date.now(),
    };

    const updated = [newCard, ...get().cards];
    set({ cards: updated });
    await cardRepository.saveAll(updated);
    return newCard.id;
  },

  toggleCard: async (id) => {
    const updated = get().cards.map((card) =>
      card.id === id ? { ...card, enabled: !card.enabled } : card,
    );
    set({ cards: updated });
    await cardRepository.saveAll(updated);
  },

  deleteCard: async (id) => {
    const updated = get().cards.filter((card) => card.id !== id);
    set({ cards: updated });
    await cardRepository.saveAll(updated);
  },

  resetDefaults: async (locale) => {
    const updated = await cardRepository.resetDefaultsForLocale(locale, get().cards);
    set({ cards: updated });
  },
}));
