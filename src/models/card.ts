export type Locale = 'es' | 'en';

export type CardCategory = 'soft' | 'spicy';

export interface GameCard {
  id: string;
  text: string;
  category: CardCategory;
  locale: Locale;
  isCustom: boolean;
  enabled: boolean;
  createdAt: number;
}

export interface CreateCardInput {
  text: string;
  category: CardCategory;
  locale: Locale;
}

export function formatCardText(template: string, playerName: string): string {
  return template.replace(/\{player\}/gi, playerName);
}
