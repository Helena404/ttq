
import { useReducer } from 'react';

import {
  gameReducer,
  initialGameState,
} from '../features/game/gameReducer';

export const useGame = () => {
  const [state, dispatch] = useReducer(
    gameReducer,
    initialGameState,
  );

  const addPlayer = (name: string) => {
    dispatch({
      type: 'ADD_PLAYER',
      player: {
        id: crypto.randomUUID(),
        name,
        wins: 0,
      },
    });
  };

  const removePlayer = (playerId: string) => {
    dispatch({
      type: 'REMOVE_PLAYER',
      playerId,
    });
  };

  const playerWon = (winnerId: string) => {
    dispatch({
      type: 'PLAYER_WON',
      winnerId,
      date: new Date().toISOString(),
    });
  };

  const updateMaxWins = (value: number) => {
    dispatch({
      type: 'UPDATE_MAX_WINS',
      value,
    });
  };

  const resetGame = () => {
    dispatch({ type: 'RESET_GAME' });
  };

  return {
    state,
    addPlayer,
    removePlayer,
    playerWon,
    updateMaxWins,
    resetGame,
  };
};
