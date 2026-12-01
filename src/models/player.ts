export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: number;
}

export const PLAYER_AVATARS = [
  '🦄',
  '👑',
  '🪩',
  '🌈',
  '🍸',
  '🔥',
  '💅',
  '⚡',
  '🍑',
  '🍒',
  '🦋',
  '💋',
  '🌟',
  '🎭',
  '🍾',
  '💎',
] as const;

export const PLAYER_NEON_COLORS = [
  '#ff2a85', // Neon Pink
  '#00f0ff', // Electric Cyan
  '#a855f7', // Neon Purple
  '#39ff14', // Acid Lime
  '#ff9e00', // Cyber Amber
  '#ff4d4d', // Hot Coral
  '#3b82f6', // Electric Blue
  '#facc15', // Neon Gold
] as const;

export function pickRandomAvatar(existingAvatars: string[] = []): string {
  const available = PLAYER_AVATARS.filter((avatar) => !existingAvatars.includes(avatar));
  const pool = available.length > 0 ? available : [...PLAYER_AVATARS];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickRandomNeonColor(existingColors: string[] = []): string {
  const available = PLAYER_NEON_COLORS.filter((color) => !existingColors.includes(color));
  const pool = available.length > 0 ? available : [...PLAYER_NEON_COLORS];
  return pool[Math.floor(Math.random() * pool.length)];
}
