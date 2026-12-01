import type { Player } from '../models/player';
import { STORAGE_KEYS } from './storageKeys';

/**
 * Persistence contract for players.
 * Replace LocalStoragePlayerRepository with an API implementation later without modifying stores or UI.
 */
export interface IPlayerRepository {
  getAll(): Promise<Player[]>;
  saveAll(players: Player[]): Promise<void>;
}

class LocalStoragePlayerRepository implements IPlayerRepository {
  async getAll(): Promise<Player[]> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Player[]) : [];
    } catch {
      return [];
    }
  }

  async saveAll(players: Player[]): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
  }
}

export const playerRepository: IPlayerRepository = new LocalStoragePlayerRepository();
