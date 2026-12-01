import { createInitialGameSession, type GameSession } from '../models/game';
import { STORAGE_KEYS } from './storageKeys';

export interface IGameSessionRepository {
  get(): Promise<GameSession>;
  save(session: GameSession): Promise<void>;
  clear(): Promise<void>;
}

class LocalStorageGameSessionRepository implements IGameSessionRepository {
  async get(): Promise<GameSession> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!raw) return createInitialGameSession();
      const parsed = JSON.parse(raw);
      return {
        ...createInitialGameSession(),
        ...parsed,
      };
    } catch {
      return createInitialGameSession();
    }
  }

  async save(session: GameSession): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  }

  async clear(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

export const gameSessionRepository: IGameSessionRepository =
  new LocalStorageGameSessionRepository();
