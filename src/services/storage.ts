import type { GameState } from '../features/game/types';

const STORAGE_KEY = 'ping-pong-queue';

export const storage = {
  load(): GameState | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);

      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  save(state: GameState): void {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state),
    );
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};