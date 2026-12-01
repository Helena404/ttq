import type { GameState } from '../features/game/types';

const STORAGE_KEY = 'ping-pong-queue';
const HISTORY_KEY = 'ping-pong-queue-history';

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
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state),
      );
    } catch (error) {
      console.error('Не удалось сохранить состояние игры:', error);
    }
  },

  loadHistory(): GameState[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);

      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveHistory(history: GameState[]): void {
    try {
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history),
      );
    } catch (error) {
      console.error('Не удалось сохранить историю игры:', error);
    }
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(HISTORY_KEY);
  },
};