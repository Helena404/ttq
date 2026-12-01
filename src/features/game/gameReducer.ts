import type { GameResult, GameSettings, GameState, Player } from "./types";
export const DEFAULT_SETTINGS: GameSettings = {
  maxWins: 3,
};

export const initialGameState: GameState = {
  players: [],
  queue: [],
  currentPlayers: [],
  settings: DEFAULT_SETTINGS,
  gameHistory: [],
};

export type GameAction =
  | {
      type: 'PLAYER_WON';
      winnerId: string;
      date: string;
    }
  | {
      type: 'ADD_PLAYER';
      player: Player;
    }
  | {
      type: 'REMOVE_PLAYER';
      playerId: string;
    }
  | {
      type: 'UPDATE_MAX_WINS';
      value: number;
    }
  | {
      type: 'UNDO_LAST_ACTION';
    }
  | {
      type: 'RESET_GAME';
    };

export const createInitialGameState = (
  players: Player[],
  settings: GameSettings = DEFAULT_SETTINGS,
): GameState => {
  const normalizedPlayers = players.map(player => ({
    ...player,
    wins: 0,
  }));

  return {
    players: normalizedPlayers,
    currentPlayers: normalizedPlayers
      .slice(0, 2)
      .map(player => player.id),
    queue: normalizedPlayers
      .slice(2)
      .map(player => player.id),
    settings,
    gameHistory: [],
  };
};

const fillTable = (state: GameState): GameState => {
  const currentPlayers = [...state.currentPlayers];
  const queue = [...state.queue];

  while (currentPlayers.length < 2 && queue.length > 0) {
    const nextPlayerId = queue.shift();

    if (nextPlayerId) {
      currentPlayers.push(nextPlayerId);
    }
  }

  return {
    ...state,
    currentPlayers,
    queue,
  };
};

const addPlayer = (
  state: GameState,
  player: Player,
): GameState => {
  const alreadyExists = state.players.some(
    item => item.id === player.id,
  );

  if (alreadyExists || !player.name.trim()) {
    return state;
  }

  const newState: GameState = {
    ...state,
    players: [
      ...state.players,
      {
        ...player,
        name: player.name.trim(),
        wins: 0,
      },
    ],
    queue: [...state.queue, player.id],
  };

  return fillTable(newState);
};

const removePlayer = (
  state: GameState,
  playerId: string,
): GameState => {
  const playerExists = state.players.some(
    player => player.id === playerId,
  );

  if (!playerExists) {
    return state;
  }

  const newState: GameState = {
    ...state,

    players: state.players.filter(
      player => player.id !== playerId,
    ),

    queue: state.queue.filter(
      id => id !== playerId,
    ),

    currentPlayers: state.currentPlayers.filter(
      id => id !== playerId,
    ),

    gameHistory: state.gameHistory.filter(
      result =>
        result.winnerId !== playerId &&
        result.loserId !== playerId,
    ),
  };

  return fillTable(newState);
};

const handlePlayerWin = (
  state: GameState,
  winnerId: string,
  date: string,
): GameState => {
  // Проверяем, что за столом действительно два участника
  if (
    state.currentPlayers.length !== 2 ||
    !state.currentPlayers.includes(winnerId)
  ) {
    return state;
  }

  const loserId = state.currentPlayers.find(
    id => id !== winnerId,
  );

  if (!loserId) {
    return state;
  }

  const winner = state.players.find(
    player => player.id === winnerId,
  );

  if (!winner) {
    return state;
  }

  const newWins = winner.wins + 1;

  const isMaxWinsReached =
    newWins >= state.settings.maxWins;

  // Записываем результат игры
  const newResult: GameResult = {
    winnerId,
    loserId,
    date,
  };

  const gameHistory = [
    ...state.gameHistory,
    newResult,
  ];

  // Обновляем количество побед участников
  const players = state.players.map(player => {
    if (player.id === winnerId) {
      return {
        ...player,
        wins: isMaxWinsReached
          ? 0
          : newWins,
      };
    }

    if (player.id === loserId) {
      return {
        ...player,
        wins: 0,
      };
    }

    return player;
  });

  // Если победитель достиг лимита,
  // оба участника отправляются в конец очереди
  if (isMaxWinsReached) {
    const newState: GameState = {
      ...state,
      players,
      gameHistory,
      currentPlayers: [],
      queue: [
        ...state.queue,
        loserId,
        winnerId,
      ],
    };

    return fillTable(newState);
  }

  // Если лимит не достигнут,
  // победитель остаётся за столом
  const newState: GameState = {
    ...state,
    players,
    gameHistory,
    currentPlayers: [winnerId],
    queue: [
      ...state.queue,
      loserId,
    ],
  };

  return fillTable(newState);
};


export const gameReducer = (
  state: GameState,
  action: GameAction,
): GameState => {
  switch (action.type) {
    case 'PLAYER_WON':
      return handlePlayerWin(
        state,
        action.winnerId,
        action.date,
      );

    case 'ADD_PLAYER':
      return addPlayer(state, action.player);

    case 'REMOVE_PLAYER':
      return removePlayer(state, action.playerId);

    case 'UPDATE_MAX_WINS': {
      if (
        !Number.isInteger(action.value) ||
        action.value < 1
      ) {
        return state;
      }

      return {
        ...state,
        settings: {
          ...state.settings,
          maxWins: action.value,
        },
      };
    }

    case 'RESET_GAME':
      return createInitialGameState(
        state.players,
        state.settings,
      );

    default:
      return state;
  }
};