import { create } from 'zustand';
import type { GameCard } from '../models/card';
import { createInitialGameSession, type GameSession } from '../models/game';
import type { Player } from '../models/player';
import { gameSessionRepository } from '../repositories/gameSessionRepository';
import {
  getRemainingTotalTurns,
  getUnseenCardsForPlayer,
  pickNextPlayerForSpin,
  pickRandomItem,
  type NextSpinSelection,
} from '../utils/gameEngine';

interface GameState {
  session: GameSession;
  isLoaded: boolean;
  isSpinning: boolean;
  justStartedRound: number | null;
  loadSession: () => Promise<void>;
  setSpinning: (spinning: boolean) => void;
  clearRoundNotice: () => void;
  prepareSpin: (players: Player[], activeDeck: GameCard[]) => NextSpinSelection | null;
  commitSpinResult: (
    selection: NextSpinSelection,
    activeDeck: GameCard[],
    players: Player[],
  ) => Promise<GameCard | null>;
  resolveTurn: (
    action: 'done' | 'drink',
    players: Player[],
    activeDeck: GameCard[],
  ) => Promise<void>;
  markGameFinished: () => Promise<void>;
  resetMatch: () => Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
  session: createInitialGameSession(),
  isLoaded: false,
  isSpinning: false,
  justStartedRound: null,

  loadSession: async () => {
    const session = await gameSessionRepository.get();
    set({ session, isLoaded: true });
  },

  setSpinning: (isSpinning) => set({ isSpinning }),

  clearRoundNotice: () => set({ justStartedRound: null }),

  prepareSpin: (players, activeDeck) => {
    const selection = pickNextPlayerForSpin(players, activeDeck, get().session);
    return selection;
  },

  commitSpinResult: async (selection, activeDeck, players) => {
    const { session } = get();
    const baseRound = selection.shouldAdvanceRound
      ? session.roundNumber + 1
      : session.roundNumber;
    const basePlayedInRound = selection.shouldAdvanceRound
      ? []
      : session.playedInCurrentRound;

    const unseen = getUnseenCardsForPlayer(
      selection.player.id,
      activeDeck,
      session.seenByPlayerMap,
    );
    const chosenCard = pickRandomItem(unseen);

    if (!chosenCard) {
      const remaining = getRemainingTotalTurns(players, activeDeck, session.seenByPlayerMap);
      const finishedSession: GameSession = {
        ...session,
        currentPlayerId: null,
        currentCardId: null,
        isGameFinished: remaining === 0,
      };
      set({ session: finishedSession, isSpinning: false });
      await gameSessionRepository.save(finishedSession);
      return null;
    }

    const previousSeen = session.seenByPlayerMap[chosenCard.id] ?? [];
    const nextSeenByPlayerMap = {
      ...session.seenByPlayerMap,
      [chosenCard.id]: [...previousSeen, selection.player.id],
    };

    const nextPlayedInRound = basePlayedInRound.includes(selection.player.id)
      ? basePlayedInRound
      : [...basePlayedInRound, selection.player.id];

    const updatedSession: GameSession = {
      ...session,
      roundNumber: baseRound,
      playedInCurrentRound: nextPlayedInRound,
      seenByPlayerMap: nextSeenByPlayerMap,
      currentPlayerId: selection.player.id,
      currentCardId: chosenCard.id,
      totalTurnsPlayed: session.totalTurnsPlayed + 1,
      isGameFinished: false,
    };

    set({
      session: updatedSession,
      isSpinning: false,
      justStartedRound: selection.shouldAdvanceRound ? baseRound : null,
    });
    await gameSessionRepository.save(updatedSession);
    return chosenCard;
  },

  resolveTurn: async (action, players, activeDeck) => {
    const { session } = get();
    const playerId = session.currentPlayerId;

    const nextDrinks = { ...session.playerDrinks };
    if (action === 'drink' && playerId) {
      nextDrinks[playerId] = (nextDrinks[playerId] ?? 0) + 1;
    }

    // Check if any player still has unseen cards in the active deck
    const playersWithUnseenCards = players.filter(
      (p) => getUnseenCardsForPlayer(p.id, activeDeck, session.seenByPlayerMap).length > 0,
    );

    if (playersWithUnseenCards.length === 0) {
      const finishedSession: GameSession = {
        ...session,
        playerDrinks: nextDrinks,
        currentPlayerId: null,
        currentCardId: null,
        isGameFinished: true,
      };
      set({ session: finishedSession, justStartedRound: null });
      await gameSessionRepository.save(finishedSession);
      return;
    }

    // Check if every player who still has unseen cards has played in the current round
    const stillPendingThisRound = playersWithUnseenCards.some(
      (p) => !session.playedInCurrentRound.includes(p.id),
    );

    const nextRoundNumber = stillPendingThisRound
      ? session.roundNumber
      : session.roundNumber + 1;
    const nextPlayedInRound = stillPendingThisRound ? session.playedInCurrentRound : [];

    const nextSession: GameSession = {
      ...session,
      roundNumber: nextRoundNumber,
      playedInCurrentRound: nextPlayedInRound,
      playerDrinks: nextDrinks,
      currentPlayerId: null,
      currentCardId: null,
      isGameFinished: false,
    };

    set({
      session: nextSession,
      justStartedRound: stillPendingThisRound ? null : nextRoundNumber,
    });
    await gameSessionRepository.save(nextSession);
  },

  markGameFinished: async () => {
    const nextSession: GameSession = {
      ...get().session,
      currentPlayerId: null,
      currentCardId: null,
      isGameFinished: true,
    };
    set({ session: nextSession, isSpinning: false });
    await gameSessionRepository.save(nextSession);
  },

  resetMatch: async () => {
    const fresh = createInitialGameSession();
    set({ session: fresh, isSpinning: false, justStartedRound: null });
    await gameSessionRepository.save(fresh);
  },
}));
