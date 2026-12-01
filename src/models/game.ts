import type { Locale } from './card';

export type AppScreen = 'menu' | 'players' | 'game' | 'cards';

export interface GameSettings {
  locale: Locale;
  includeSpicy: boolean;
  soundEnabled: boolean;
}

export interface GameSession {
  roundNumber: number;
  playedInCurrentRound: string[];
  /**
   * Maps cardId -> array of playerIds who have already seen this card in the current match.
   */
  seenByPlayerMap: Record<string, string[]>;
  playerDrinks: Record<string, number>;
  currentPlayerId: string | null;
  currentCardId: string | null;
  isGameFinished: boolean;
  totalTurnsPlayed: number;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  locale: 'es',
  includeSpicy: true,
  soundEnabled: true,
};

export function createInitialGameSession(): GameSession {
  return {
    roundNumber: 1,
    playedInCurrentRound: [],
    seenByPlayerMap: {},
    playerDrinks: {},
    currentPlayerId: null,
    currentCardId: null,
    isGameFinished: false,
    totalTurnsPlayed: 0,
  };
}
