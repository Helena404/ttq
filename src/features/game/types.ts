export interface Player {
  id: string;
  name: string;
  wins: number;
}

export interface GameSettings {
  maxWins: number;
}

export interface GameResult {
  winnerId: string;
  loserId: string;
  date: string;
}

export interface GameState {
  players: Player[];
  queue: string[];
  currentPlayers: string[];
  settings: GameSettings;
  gameHistory: GameResult[];
}