import { useState, useEffect, useCallback } from 'react';
import { SessionResult, UserPreferences, HighScore } from '@/types/game';

const STORAGE_KEYS = {
  preferences: 'typing-game-preferences',
  sessions: 'typing-game-sessions',
  highScores: 'typing-game-highscores',
} as const;

const defaultPreferences: UserPreferences = {
  keyboardLayout: 'qwerty',
  soundEnabled: false,
  showKeyboard: true,
  showLiveWpm: true,
  showAccuracy: true,
  caretStyle: 'line',
};

export function usePreferences() {
  const [preferences, setPreferencesState] = useState<UserPreferences>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.preferences);
      return stored ? { ...defaultPreferences, ...JSON.parse(stored) } : defaultPreferences;
    } catch {
      return defaultPreferences;
    }
  });

  const setPreferences = useCallback((updates: Partial<UserPreferences>) => {
    setPreferencesState(prev => {
      const newPrefs = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(newPrefs));
      return newPrefs;
    });
  }, []);

  return { preferences, setPreferences };
}

export function useSessionHistory() {
  const [sessions, setSessions] = useState<SessionResult[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.sessions);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const addSession = useCallback((session: SessionResult) => {
    setSessions(prev => {
      const updated = [session, ...prev].slice(0, 100); // Keep last 100 sessions
      localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearSessions = useCallback(() => {
    setSessions([]);
    localStorage.removeItem(STORAGE_KEYS.sessions);
  }, []);

  return { sessions, addSession, clearSessions };
}

export function useHighScores() {
  const [highScores, setHighScores] = useState<HighScore[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.highScores);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const addHighScore = useCallback((session: SessionResult) => {
    setHighScores(prev => {
      // Check if this beats existing high score for this mode/difficulty combo
      const existingIndex = prev.findIndex(
        hs => hs.mode === session.mode && hs.difficulty === session.difficulty
      );
      
      const newScore: HighScore = {
        wpm: session.wpm,
        accuracy: session.accuracy,
        mode: session.mode,
        difficulty: session.difficulty,
        timestamp: session.timestamp,
      };

      let updated: HighScore[];
      if (existingIndex >= 0) {
        if (session.wpm > prev[existingIndex].wpm) {
          updated = [...prev];
          updated[existingIndex] = newScore;
        } else {
          return prev;
        }
      } else {
        updated = [...prev, newScore];
      }
      
      localStorage.setItem(STORAGE_KEYS.highScores, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getHighScore = useCallback((mode: string, difficulty: string): HighScore | null => {
    return highScores.find(hs => hs.mode === mode && hs.difficulty === difficulty) || null;
  }, [highScores]);

  return { highScores, addHighScore, getHighScore };
}
