import React from 'react';
import { SessionResult, HighScore } from '@/types/game';
import { 
  Zap, 
  Target, 
  TrendingUp, 
  Trophy,
  Calendar,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsViewProps {
  sessions: SessionResult[];
  highScores: HighScore[];
}

export function StatsView({ sessions, highScores }: StatsViewProps) {
  // Calculate aggregate stats
  const totalSessions = sessions.length;
  const avgWpm = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / totalSessions)
    : 0;
  const avgAccuracy = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / totalSessions)
    : 0;
  const bestWpm = totalSessions > 0
    ? Math.max(...sessions.map(s => s.wpm))
    : 0;
  const totalTime = sessions.reduce((acc, s) => acc + s.timeElapsed, 0);
  const totalChars = sessions.reduce((acc, s) => acc + s.totalChars, 0);

  const recentSessions = sessions.slice(0, 10);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-8 gradient-text">Your Statistics</h2>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <OverviewCard
          icon={<Zap className="w-5 h-5" />}
          label="Average WPM"
          value={avgWpm}
          color="text-primary"
        />
        <OverviewCard
          icon={<Trophy className="w-5 h-5" />}
          label="Best WPM"
          value={bestWpm}
          color="text-warning"
        />
        <OverviewCard
          icon={<Target className="w-5 h-5" />}
          label="Avg Accuracy"
          value={`${avgAccuracy}%`}
          color="text-success"
        />
        <OverviewCard
          icon={<BarChart3 className="w-5 h-5" />}
          label="Total Sessions"
          value={totalSessions}
          color="text-secondary-foreground"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Performance Summary
          </h3>
          <div className="space-y-3">
            <StatRow label="Total Characters Typed" value={totalChars.toLocaleString()} />
            <StatRow label="Total Time Typing" value={`${Math.round(totalTime / 60000)} min`} />
            <StatRow label="Characters per Second" value={totalTime > 0 ? (totalChars / (totalTime / 1000)).toFixed(1) : '0'} />
          </div>
        </div>

        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" />
            High Scores
          </h3>
          {highScores.length === 0 ? (
            <p className="text-muted-foreground text-sm">Complete some sessions to see your high scores!</p>
          ) : (
            <div className="space-y-2">
              {highScores.slice(0, 5).map((hs, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <span className="font-medium capitalize">{hs.mode.replace('-', ' ')}</span>
                    <span className="text-muted-foreground text-sm ml-2">({hs.difficulty})</span>
                  </div>
                  <div className="font-mono font-bold text-primary">{hs.wpm} WPM</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="stat-card">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Recent Sessions
        </h3>
        {recentSessions.length === 0 ? (
          <p className="text-muted-foreground text-sm">No sessions yet. Start typing to track your progress!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground text-left border-b border-border">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Mode</th>
                  <th className="pb-3 font-medium">WPM</th>
                  <th className="pb-3 font-medium">Accuracy</th>
                  <th className="pb-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((session, i) => (
                  <tr key={i} className="border-b border-border/50 last:border-0">
                    <td className="py-3 text-muted-foreground">
                      {new Date(session.timestamp).toLocaleDateString()}
                    </td>
                    <td className="py-3 capitalize">{session.mode.replace('-', ' ')}</td>
                    <td className="py-3 font-mono font-bold text-primary">{session.wpm}</td>
                    <td className={cn(
                      'py-3',
                      session.accuracy >= 95 ? 'text-success' : session.accuracy >= 85 ? 'text-warning' : 'text-destructive'
                    )}>
                      {session.accuracy}%
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {Math.round(session.timeElapsed / 1000)}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function OverviewCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="stat-card text-center">
      <div className="flex justify-center mb-2 text-muted-foreground">{icon}</div>
      <div className={cn('text-3xl font-mono font-bold', color)}>{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-medium">{value}</span>
    </div>
  );
}
