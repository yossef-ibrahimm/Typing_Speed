import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useGameEngine } from '@/hooks/useGameEngine';
import { usePreferences, useSessionHistory, useHighScores } from '@/hooks/useLocalStorage';
import { TypingArea } from '@/components/typing/TypingArea';
import { VirtualKeyboard } from '@/components/typing/VirtualKeyboard';
import { LiveStats } from '@/components/typing/LiveStats';
import { GameControls } from '@/components/typing/GameControls';
import { ResultsModal } from '@/components/typing/ResultsModal';
import { GameMode, Difficulty, TimerMode, SessionResult } from '@/types/game';

export function TypingGame() {
  const { preferences } = usePreferences();
  const { addSession } = useSessionHistory();
  const { addHighScore, getHighScore } = useHighScores();

  const [mode, setMode] = useState<GameMode>('time-attack');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [timerDuration, setTimerDuration] = useState<TimerMode>(30);
  const [showResults, setShowResults] = useState(false);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [isHighScore, setIsHighScore] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleGameEnd = useCallback((result: SessionResult) => {
    addSession(result);
    
    const existingHighScore = getHighScore(result.mode, result.difficulty);
    const isNew = !existingHighScore || result.wpm > existingHighScore.wpm;
    
    if (isNew) {
      addHighScore(result);
      setIsHighScore(true);
    } else {
      setIsHighScore(false);
    }
    
    setLastResult(result);
    setShowResults(true);
  }, [addSession, addHighScore, getHighScore]);

  const {
    gameState,
    currentText,
    currentPosition,
    keystrokes,
    stats,
    timeRemaining,
    pressedKeys,
    errorKeys,
    resetGame,
    handleKeystroke,
    handleKeyDown,
    handleKeyUp,
  } = useGameEngine({
    mode,
    difficulty,
    timerDuration,
    onGameEnd: handleGameEnd,
  });

  // Focus the hidden input on mount and when clicking the typing area
  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    focusInput();
  }, [focusInput]);

  // Handle keyboard events
  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Prevent default for special keys
    if (['Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
    
    // Prevent paste
    if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
      e.preventDefault();
      return;
    }

    handleKeyDown(e.key);
    
    if (gameState !== 'finished') {
      handleKeystroke(e.key);
    }
  }, [handleKeyDown, handleKeystroke, gameState]);

  const onKeyUp = useCallback((e: React.KeyboardEvent) => {
    handleKeyUp(e.key);
  }, [handleKeyUp]);

  // Handle mode/difficulty change
  const handleModeChange = useCallback((newMode: GameMode) => {
    setMode(newMode);
    resetGame();
  }, [resetGame]);

  const handleDifficultyChange = useCallback((newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    resetGame();
  }, [resetGame]);

  const handleTimerChange = useCallback((newTimer: TimerMode) => {
    setTimerDuration(newTimer);
    resetGame();
  }, [resetGame]);

  const handlePlayAgain = useCallback(() => {
    setShowResults(false);
    resetGame();
    setTimeout(focusInput, 100);
  }, [resetGame, focusInput]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Hidden input for capturing keyboard events */}
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 pointer-events-none"
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />

      <div className="space-y-8">
        {/* Controls */}
        <div className="animate-fade-in">
          <GameControls
            mode={mode}
            difficulty={difficulty}
            timerDuration={timerDuration}
            onModeChange={handleModeChange}
            onDifficultyChange={handleDifficultyChange}
            onTimerChange={handleTimerChange}
            onReset={resetGame}
            disabled={gameState === 'playing'}
          />
        </div>

        {/* Live Stats */}
        <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
          <LiveStats
            stats={stats}
            timeRemaining={timeRemaining}
            timerDuration={timerDuration}
            showWpm={preferences.showLiveWpm}
            showAccuracy={preferences.showAccuracy}
          />
        </div>

        {/* Typing Area */}
        <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
          {currentText && (
            <TypingArea
              text={currentText.text}
              currentPosition={currentPosition}
              keystrokes={keystrokes}
              gameState={gameState}
              mode={mode}
              onFocus={focusInput}
            />
          )}
        </div>

        {/* Mode Description */}
        <div className="text-center text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '300ms' }}>
          {mode === 'time-attack' && 'Type as fast as you can before time runs out!'}
          {mode === 'accuracy' && 'Maintain at least 90% accuracy or the game ends.'}
          {mode === 'hardcore' && 'No backspace allowed. Every mistake counts!'}
          {mode === 'blind' && 'The text is hidden while you type. Trust your muscle memory!'}
          {mode === 'code' && 'Practice typing code snippets with special characters.'}
        </div>

        {/* Virtual Keyboard */}
        {preferences.showKeyboard && (
          <div className="hidden md:block animate-fade-in" style={{ animationDelay: '400ms' }}>
            <VirtualKeyboard
              pressedKeys={pressedKeys}
              errorKeys={errorKeys}
            />
          </div>
        )}
      </div>

      {/* Results Modal */}
      <ResultsModal
        isOpen={showResults}
        onClose={() => setShowResults(false)}
        result={lastResult}
        onPlayAgain={handlePlayAgain}
        isHighScore={isHighScore}
      />
    </div>
  );
}
