import React, { useState, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { TypingGame } from '@/components/game/TypingGame';
import { StatsView } from '@/components/stats/StatsView';
import { SettingsView } from '@/components/settings/SettingsView';
import { usePreferences, useSessionHistory, useHighScores } from '@/hooks/useLocalStorage';
import { useToast } from '@/hooks/use-toast';

type ViewType = 'game' | 'stats' | 'settings';

const Index = () => {
  const [currentView, setCurrentView] = useState<ViewType>('game');
  const { preferences, setPreferences } = usePreferences();
  const { sessions, clearSessions } = useSessionHistory();
  const { highScores } = useHighScores();
  const { toast } = useToast();

  const handleClearData = useCallback(() => {
    clearSessions();
    toast({
      title: 'Data Cleared',
      description: 'All your typing history has been deleted.',
    });
  }, [clearSessions, toast]);

  return (
    <div className="min-h-screen bg-background">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="pb-16">
        {currentView === 'game' && <TypingGame />}
        {currentView === 'stats' && (
          <StatsView sessions={sessions} highScores={highScores} />
        )}
        {currentView === 'settings' && (
          <SettingsView
            preferences={preferences}
            onPreferencesChange={setPreferences}
            onClearData={handleClearData}
          />
        )}
      </main>

      {/* Background glow effect */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, hsl(175 80% 50% / 0.08) 0%, transparent 50%)',
        }}
      />
    </div>
  );
};

export default Index;
