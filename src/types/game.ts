export type GameState = 'idle' | 'ready' | 'playing' | 'paused' | 'finished';

export type GameMode = 'time-attack' | 'text-completion' | 'accuracy' | 'hardcore' | 'blind' | 'code';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'insane';

export type TimerMode = 15 | 30 | 60 | 120;

export interface TextMetadata {
  id: string;
  text: string;
  difficulty: Difficulty;
  length: number;
  language: string;
  punctuationDensity: number;
  category?: string;
}

export interface Keystroke {
  character: string;
  expected: string;
  timestamp: number;
  correct: boolean;
  position: number;
}

export interface GameSession {
  id: string;
  startTime: number;
  endTime?: number;
  text: TextMetadata;
  keystrokes: Keystroke[];
  mode: GameMode;
  difficulty: Difficulty;
  timerDuration: TimerMode | null;
  state: GameState;
}

export interface GameStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errorCount: number;
  correctCount: number;
  totalChars: number;
  consistency: number;
  timeElapsed: number;
  charactersPerSecond: number;
}

export interface SessionResult extends GameStats {
  sessionId: string;
  timestamp: number;
  mode: GameMode;
  difficulty: Difficulty;
  text: string;
  peakWpm: number;
}

export interface UserPreferences {
  keyboardLayout: 'qwerty' | 'dvorak' | 'colemak';
  soundEnabled: boolean;
  showKeyboard: boolean;
  showLiveWpm: boolean;
  showAccuracy: boolean;
  caretStyle: 'line' | 'block' | 'underline';
}

export interface HighScore {
  wpm: number;
  accuracy: number;
  mode: GameMode;
  difficulty: Difficulty;
  timestamp: number;
}
