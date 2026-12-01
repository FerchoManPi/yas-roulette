import { DEFAULT_GAME_SETTINGS, type GameSettings } from '../models/game';
import { STORAGE_KEYS } from './storageKeys';

export interface ISettingsRepository {
  get(): Promise<GameSettings>;
  save(settings: GameSettings): Promise<void>;
}

class LocalStorageSettingsRepository implements ISettingsRepository {
  async get(): Promise<GameSettings> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return DEFAULT_GAME_SETTINGS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_GAME_SETTINGS,
        ...parsed,
      };
    } catch {
      return DEFAULT_GAME_SETTINGS;
    }
  }

  async save(settings: GameSettings): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
}

export const settingsRepository: ISettingsRepository = new LocalStorageSettingsRepository();
