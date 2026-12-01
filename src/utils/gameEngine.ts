import type { GameCard, Locale } from '../models/card';
import type { GameSession } from '../models/game';
import type { Player } from '../models/player';

export function getActiveDeck(
  cards: GameCard[],
  locale: Locale,
  includeSpicy: boolean,
): GameCard[] {
  return cards.filter(
    (card) =>
      card.locale === locale &&
      card.enabled &&
      (includeSpicy || card.category === 'soft'),
  );
}

export function getUnseenCardsForPlayer(
  playerId: string,
  activeDeck: GameCard[],
  seenByPlayerMap: Record<string, string[]>,
): GameCard[] {
  return activeDeck.filter((card) => {
    const seenBy = seenByPlayerMap[card.id];
    return !seenBy || !seenBy.includes(playerId);
  });
}

export function getRemainingTotalTurns(
  players: Player[],
  activeDeck: GameCard[],
  seenByPlayerMap: Record<string, string[]>,
): number {
  return players.reduce(
    (sum, player) =>
      sum + getUnseenCardsForPlayer(player.id, activeDeck, seenByPlayerMap).length,
    0,
  );
}

export function pickRandomItem<T>(items: T[]): T | null {
  if (items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

export interface NextSpinSelection {
  player: Player;
  playerIndex: number;
  shouldAdvanceRound: boolean;
}

export function pickNextPlayerForSpin(
  players: Player[],
  activeDeck: GameCard[],
  session: GameSession,
): NextSpinSelection | null {
  if (players.length === 0 || activeDeck.length === 0) return null;

  const eligibleInCurrentRound = players.filter((player) => {
    const alreadyPlayed = session.playedInCurrentRound.includes(player.id);
    if (alreadyPlayed) return false;
    return getUnseenCardsForPlayer(player.id, activeDeck, session.seenByPlayerMap).length > 0;
  });

  if (eligibleInCurrentRound.length > 0) {
    const chosen = pickRandomItem(eligibleInCurrentRound)!;
    return {
      player: chosen,
      playerIndex: players.findIndex((p) => p.id === chosen.id),
      shouldAdvanceRound: false,
    };
  }

  const eligibleAnyRound = players.filter(
    (player) => getUnseenCardsForPlayer(player.id, activeDeck, session.seenByPlayerMap).length > 0,
  );

  if (eligibleAnyRound.length > 0) {
    const chosen = pickRandomItem(eligibleAnyRound)!;
    return {
      player: chosen,
      playerIndex: players.findIndex((p) => p.id === chosen.id),
      shouldAdvanceRound: true,
    };
  }

  return null;
}

/**
 * Computes the clockwise rotation (in degrees) so that the winning slice lands under the top 12 o'clock pointer.
 */
export function computeNextWheelRotation(
  currentRotationDeg: number,
  winningIndex: number,
  totalSlices: number,
): number {
  if (totalSlices <= 0) return currentRotationDeg;

  const sliceDeg = 360 / totalSlices;
  const centerDeg = (winningIndex + 0.5) * sliceDeg;
  const safeJitter = (Math.random() - 0.5) * sliceDeg * 0.5;
  const targetAngleFromTop = centerDeg + safeJitter;

  const desiredMod = (((360 - targetAngleFromTop) % 360) + 360) % 360;
  const currentMod = (((currentRotationDeg % 360) + 360) % 360);
  const delta = (((desiredMod - currentMod) % 360) + 360) % 360;
  const fullSpins = (5 + Math.floor(Math.random() * 2)) * 360;

  return currentRotationDeg + fullSpins + delta;
}
