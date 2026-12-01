import { create } from 'zustand';
import {
  pickRandomAvatar,
  pickRandomNeonColor,
  type Player,
} from '../models/player';
import { playerRepository } from '../repositories/playerRepository';

interface PlayerState {
  players: Player[];
  isLoaded: boolean;
  loadPlayers: () => Promise<void>;
  addPlayer: (
    name: string,
  ) => Promise<{ ok: boolean; id?: string; error?: 'empty' | 'duplicate' }>;
  removePlayer: (id: string) => Promise<void>;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `player-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  players: [],
  isLoaded: false,

  loadPlayers: async () => {
    const players = await playerRepository.getAll();
    set({ players, isLoaded: true });
  },

  addPlayer: async (rawName) => {
    const trimmed = rawName.trim();
    if (!trimmed) {
      return { ok: false, error: 'empty' };
    }

    const current = get().players;
    const exists = current.some(
      (p) => p.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) {
      return { ok: false, error: 'duplicate' };
    }

    const newPlayer: Player = {
      id: generateId(),
      name: trimmed,
      avatar: pickRandomAvatar(current.map((p) => p.avatar)),
      color: pickRandomNeonColor(current.map((p) => p.color)),
      createdAt: Date.now(),
    };

    const updated = [...current, newPlayer];
    set({ players: updated });
    await playerRepository.saveAll(updated);
    return { ok: true, id: newPlayer.id };
  },

  removePlayer: async (id) => {
    const updated = get().players.filter((p) => p.id !== id);
    set({ players: updated });
    await playerRepository.saveAll(updated);
  },
}));
