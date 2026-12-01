import { create } from 'zustand';
import type { Locale } from '../models/card';
import { DEFAULT_GAME_SETTINGS, type GameSettings } from '../models/game';
import { settingsRepository } from '../repositories/settingsRepository';

interface SettingsState extends GameSettings {
  isLoaded: boolean;
  loadSettings: () => Promise<void>;
  setLocale: (locale: Locale) => Promise<void>;
  setIncludeSpicy: (includeSpicy: boolean) => Promise<void>;
  toggleSound: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_GAME_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    const saved = await settingsRepository.get();
    set({ ...saved, isLoaded: true });
  },

  setLocale: async (locale) => {
    const next: GameSettings = {
      locale,
      includeSpicy: get().includeSpicy,
      soundEnabled: get().soundEnabled,
    };
    set({ locale });
    await settingsRepository.save(next);
  },

  setIncludeSpicy: async (includeSpicy) => {
    const next: GameSettings = {
      locale: get().locale,
      includeSpicy,
      soundEnabled: get().soundEnabled,
    };
    set({ includeSpicy });
    await settingsRepository.save(next);
  },

  toggleSound: async () => {
    const soundEnabled = !get().soundEnabled;
    const next: GameSettings = {
      locale: get().locale,
      includeSpicy: get().includeSpicy,
      soundEnabled,
    };
    set({ soundEnabled });
    await settingsRepository.save(next);
  },
}));
