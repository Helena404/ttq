import { useEffect, useReducer, useState } from 'react';

import {
  gameReducer,
  initialGameState,
  type GameAction,
} from '../features/game/gameReducer';

import { storage } from '../services/storage';
import type { GameState } from '../features/game/types';

const MAX_UNDO_STEPS = 20;

type GameActionWithoutRestore = Exclude<
  GameAction,
  { type: 'RESTORE_STATE' }
>;

export const useGame = () => {
  const [state, dispatch] = useReducer(
    gameReducer,
    initialGameState,
    (initialState) => storage.load() ?? initialState,
  );

  const [undoStack, setUndoStack] = useState<GameState[]>(
    () => storage.loadHistory(),
  );

  // Сохраняем текущее состояние
  useEffect(() => {
    storage.save(state);
  }, [state]);

  // Сохраняем историю отмены
  useEffect(() => {
    storage.saveHistory(undoStack);
  }, [undoStack]);

  // Выполняем действие с предварительным сохранением состояния
  const dispatchWithUndo = (action: GameActionWithoutRestore) => {
    setUndoStack((prev) =>
      [...prev, state].slice(-MAX_UNDO_STEPS),
    );

    dispatch(action);
  };

  const addPlayer = (name: string) => {
    dispatchWithUndo({
      type: 'ADD_PLAYER',
      player: {
        id: crypto.randomUUID(),
        name,
        wins: 0,
      },
    });
  };

  const removePlayer = (playerId: string) => {
    dispatchWithUndo({
      type: 'REMOVE_PLAYER',
      playerId,
    });
  };

  const playerWon = (winnerId: string) => {
    dispatchWithUndo({
      type: 'PLAYER_WON',
      winnerId,
      date: new Date().toISOString(),
    });
  };

  const updateMaxWins = (value: number) => {
    dispatchWithUndo({
      type: 'UPDATE_MAX_WINS',
      value,
    });
  };

const reorderPlayers = (playerIds: string[]) => {
  dispatchWithUndo({
    type: 'REORDER_PLAYERS',
    playerIds,
  });
};

const renamePlayers = (
  updates: { id: string; name: string }[],
) => {
  dispatchWithUndo({
    type: 'RENAME_PLAYERS',
    updates,
  });
};

  const resetGame = () => {
    dispatchWithUndo({ type: 'RESET_GAME' });
  };

  // Отменяем последнее действие
  const undoLastAction = () => {
    if (undoStack.length === 0) return;

    const previousState = undoStack[undoStack.length - 1];

    setUndoStack((prev) => prev.slice(0, -1));

    dispatch({
      type: 'RESTORE_STATE',
      state: previousState,
    });
  };

  return {
    state,
    addPlayer,
    removePlayer,
    playerWon,
    updateMaxWins,
    reorderPlayers,
    renamePlayers,
    resetGame,
    undoLastAction,
    canUndo: undoStack.length > 0,
    canReset: state !== initialGameState,
  };
};