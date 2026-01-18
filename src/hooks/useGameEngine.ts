import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  GameState, 
  GameMode, 
  Difficulty, 
  TimerMode, 
  Keystroke, 
  GameStats, 
  TextMetadata,
  SessionResult
} from '@/types/game';
import { getRandomText } from '@/data/texts';

interface UseGameEngineOptions {
  mode: GameMode;
  difficulty: Difficulty;
  timerDuration: TimerMode | null;
  onGameEnd?: (result: SessionResult) => void;
}

interface GameEngineState {
  gameState: GameState;
  currentText: TextMetadata | null;
  currentPosition: number;
  keystrokes: Keystroke[];
  timeElapsed: number;
  timeRemaining: number | null;
  stats: GameStats;
  pressedKeys: Set<string>;
  errorKeys: Set<string>;
}

const initialStats: GameStats = {
  wpm: 0,
  rawWpm: 0,
  accuracy: 100,
  errorCount: 0,
  correctCount: 0,
  totalChars: 0,
  consistency: 100,
  timeElapsed: 0,
  charactersPerSecond: 0,
};

export function useGameEngine(options: UseGameEngineOptions) {
  const { mode, difficulty, timerDuration, onGameEnd } = options;
  
  const [state, setState] = useState<GameEngineState>({
    gameState: 'idle',
    currentText: null,
    currentPosition: 0,
    keystrokes: [],
    timeElapsed: 0,
    timeRemaining: timerDuration,
    stats: initialStats,
    pressedKeys: new Set(),
    errorKeys: new Set(),
  });

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const wpmHistoryRef = useRef<number[]>([]);
  const peakWpmRef = useRef<number>(0);

  // Calculate stats
  const calculateStats = useCallback((
    keystrokes: Keystroke[],
    timeElapsedMs: number
  ): GameStats => {
    const correctStrokes = keystrokes.filter(k => k.correct);
    const incorrectStrokes = keystrokes.filter(k => !k.correct);
    
    const totalChars = keystrokes.length;
    const correctCount = correctStrokes.length;
    const errorCount = incorrectStrokes.length;
    
    const minutes = timeElapsedMs / 60000;
    const wpm = minutes > 0 ? Math.round((correctCount / 5) / minutes) : 0;
    const rawWpm = minutes > 0 ? Math.round((totalChars / 5) / minutes) : 0;
    const accuracy = totalChars > 0 ? Math.round((correctCount / totalChars) * 100) : 100;
    
    // Calculate consistency (standard deviation of inter-keystroke intervals)
    let consistency = 100;
    if (keystrokes.length > 2) {
      const intervals: number[] = [];
      for (let i = 1; i < keystrokes.length; i++) {
        intervals.push(keystrokes[i].timestamp - keystrokes[i - 1].timestamp);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);
      consistency = Math.max(0, Math.round(100 - (stdDev / avgInterval) * 50));
    }
    
    const charactersPerSecond = timeElapsedMs > 0 ? (totalChars / (timeElapsedMs / 1000)) : 0;

    return {
      wpm,
      rawWpm,
      accuracy,
      errorCount,
      correctCount,
      totalChars,
      consistency,
      timeElapsed: timeElapsedMs,
      charactersPerSecond,
    };
  }, []);

  // Initialize game
  const initGame = useCallback(() => {
    const text = getRandomText(difficulty);
    wpmHistoryRef.current = [];
    peakWpmRef.current = 0;
    
    setState({
      gameState: 'ready',
      currentText: text,
      currentPosition: 0,
      keystrokes: [],
      timeElapsed: 0,
      timeRemaining: timerDuration,
      stats: initialStats,
      pressedKeys: new Set(),
      errorKeys: new Set(),
    });
  }, [difficulty, timerDuration]);

  // Start game
  const startGame = useCallback(() => {
    startTimeRef.current = Date.now();
    setState(prev => ({ ...prev, gameState: 'playing' }));

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - (startTimeRef.current || Date.now());
      
      setState(prev => {
        if (prev.gameState !== 'playing') return prev;
        
        const newTimeElapsed = elapsed;
        let newTimeRemaining = prev.timeRemaining;
        
        if (timerDuration !== null) {
          newTimeRemaining = Math.max(0, timerDuration * 1000 - elapsed);
          if (newTimeRemaining <= 0) {
            return { ...prev, gameState: 'finished', timeElapsed: newTimeElapsed, timeRemaining: 0 };
          }
        }
        
        const newStats = calculateStats(prev.keystrokes, newTimeElapsed);
        
        // Track peak WPM
        if (newStats.wpm > peakWpmRef.current) {
          peakWpmRef.current = newStats.wpm;
        }
        wpmHistoryRef.current.push(newStats.wpm);
        
        return {
          ...prev,
          timeElapsed: newTimeElapsed,
          timeRemaining: newTimeRemaining,
          stats: newStats,
        };
      });
    }, 100);
  }, [timerDuration, calculateStats]);

  // Handle keystroke
  const handleKeystroke = useCallback((key: string) => {
    setState(prev => {
      if (prev.gameState === 'finished' || !prev.currentText) return prev;
      
      // Start game on first keystroke
      if (prev.gameState === 'ready') {
        startGame();
      }
      
      const expectedChar = prev.currentText.text[prev.currentPosition];
      if (!expectedChar) return prev;
      
      // Handle backspace
      if (key === 'Backspace') {
        if (mode === 'hardcore') return prev; // No backspace in hardcore mode
        if (prev.currentPosition === 0) return prev;
        
        return {
          ...prev,
          currentPosition: prev.currentPosition - 1,
          keystrokes: prev.keystrokes.slice(0, -1),
        };
      }
      
      // Only accept printable characters
      if (key.length !== 1) return prev;
      
      const isCorrect = key === expectedChar;
      const keystroke: Keystroke = {
        character: key,
        expected: expectedChar,
        timestamp: Date.now(),
        correct: isCorrect,
        position: prev.currentPosition,
      };
      
      const newKeystrokes = [...prev.keystrokes, keystroke];
      const newPosition = prev.currentPosition + 1;
      const newStats = calculateStats(newKeystrokes, prev.timeElapsed);
      
      // Check if finished
      const isFinished = newPosition >= prev.currentText.text.length;
      
      // Accuracy mode check
      if (mode === 'accuracy' && newStats.accuracy < 90) {
        return { ...prev, gameState: 'finished' };
      }
      
      // Update error keys
      const newErrorKeys = new Set(prev.errorKeys);
      if (!isCorrect) {
        newErrorKeys.add(key.toLowerCase());
      }
      
      return {
        ...prev,
        currentPosition: newPosition,
        keystrokes: newKeystrokes,
        stats: newStats,
        gameState: isFinished ? 'finished' : prev.gameState,
        errorKeys: newErrorKeys,
      };
    });
  }, [mode, startGame, calculateStats]);

  // Handle key press visual
  const handleKeyDown = useCallback((key: string) => {
    setState(prev => ({
      ...prev,
      pressedKeys: new Set(prev.pressedKeys).add(key.toLowerCase()),
    }));
  }, []);

  const handleKeyUp = useCallback((key: string) => {
    setState(prev => {
      const newPressedKeys = new Set(prev.pressedKeys);
      newPressedKeys.delete(key.toLowerCase());
      return { ...prev, pressedKeys: newPressedKeys };
    });
  }, []);

  // Reset game
  const resetGame = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startTimeRef.current = null;
    initGame();
  }, [initGame]);

  // Pause game
  const pauseGame = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setState(prev => ({ ...prev, gameState: 'paused' }));
  }, []);

  // Resume game
  const resumeGame = useCallback(() => {
    if (state.gameState === 'paused') {
      startTimeRef.current = Date.now() - state.timeElapsed;
      setState(prev => ({ ...prev, gameState: 'playing' }));
      // Restart timer... (simplified for now)
    }
  }, [state.gameState, state.timeElapsed]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Call onGameEnd when game finishes
  useEffect(() => {
    if (state.gameState === 'finished' && state.currentText && onGameEnd) {
      const result: SessionResult = {
        ...state.stats,
        sessionId: `session-${Date.now()}`,
        timestamp: Date.now(),
        mode,
        difficulty,
        text: state.currentText.text,
        peakWpm: peakWpmRef.current,
      };
      onGameEnd(result);
    }
  }, [state.gameState, state.currentText, state.stats, mode, difficulty, onGameEnd]);

  // Initialize on mount
  useEffect(() => {
    initGame();
  }, [initGame]);

  return {
    ...state,
    initGame,
    startGame,
    resetGame,
    pauseGame,
    resumeGame,
    handleKeystroke,
    handleKeyDown,
    handleKeyUp,
  };
}
