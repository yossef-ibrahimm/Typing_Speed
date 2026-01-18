import React from 'react';
import { cn } from '@/lib/utils';
import { GameStats, TimerMode } from '@/types/game';
import { Zap, Target, Timer, TrendingUp, Flame } from 'lucide-react';

interface LiveStatsProps {
  stats: GameStats;
  timeRemaining: number | null;
  timerDuration: TimerMode | null;
  showWpm?: boolean;
  showAccuracy?: boolean;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  colorClass?: string;
  highlight?: boolean;
}

function StatCard({ icon, label, value, subValue, colorClass, highlight }: StatCardProps) {
  return (
    <div className={cn(
      "stat-card flex flex-col items-center min-w-[120px] relative overflow-hidden",
      highlight && "ring-2 ring-primary/30"
    )}>
      {highlight && (
        <div className="absolute inset-0 opacity-10" style={{ background: 'var(--gradient-glow)' }} />
      )}
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2 uppercase tracking-wider">
        {icon}
        <span>{label}</span>
      </div>
      <div className={cn(
        'text-3xl md:text-4xl font-mono font-bold tabular-nums transition-all duration-200',
        colorClass || 'stat-value'
      )}>
        {value}
      </div>
      {subValue && (
        <div className="text-muted-foreground text-xs mt-1.5 font-medium">
          {subValue}
        </div>
      )}
    </div>
  );
}

export function LiveStats({
  stats,
  timeRemaining,
  timerDuration,
  showWpm = true,
  showAccuracy = true,
}: LiveStatsProps) {
  const formatTime = (ms: number | null) => {
    if (ms === null) {
      const seconds = Math.floor(stats.timeElapsed / 1000);
      return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
    }
    const seconds = Math.ceil(ms / 1000);
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const getAccuracyColor = () => {
    if (stats.accuracy >= 98) return 'text-success';
    if (stats.accuracy >= 95) return 'text-success/80';
    if (stats.accuracy >= 90) return 'text-warning';
    if (stats.accuracy >= 80) return 'text-warning/80';
    return 'text-destructive';
  };

  const getConsistencyColor = () => {
    if (stats.consistency >= 85) return 'text-success';
    if (stats.consistency >= 70) return 'text-warning';
    return 'text-destructive';
  };

  const isLowTime = timeRemaining !== null && timeRemaining < 10000;
  const isHighWpm = stats.wpm >= 80;

  return (
    <div className="flex flex-wrap items-stretch justify-center gap-4" dir="ltr">
      {/* Timer */}
      <StatCard
        icon={<Timer className="w-4 h-4" />}
        label="Time"
        value={formatTime(timeRemaining)}
        colorClass={cn(
          isLowTime && 'text-destructive animate-pulse'
        )}
      />

      {/* WPM */}
      {showWpm && (
        <StatCard
          icon={isHighWpm ? <Flame className="w-4 h-4 text-warning" /> : <Zap className="w-4 h-4" />}
          label="WPM"
          value={stats.wpm}
          subValue={`raw: ${stats.rawWpm}`}
          highlight={isHighWpm}
        />
      )}

      {/* Accuracy */}
      {showAccuracy && (
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Accuracy"
          value={`${stats.accuracy}%`}
          subValue={`${stats.errorCount} errors`}
          colorClass={getAccuracyColor()}
        />
      )}

      {/* Consistency */}
      <StatCard
        icon={<TrendingUp className="w-4 h-4" />}
        label="Consistency"
        value={`${stats.consistency}%`}
        colorClass={getConsistencyColor()}
      />

      {/* Characters typed */}
      <StatCard
        icon={<span className="text-xs">✎</span>}
        label="Chars"
        value={stats.totalChars}
        subValue={`${stats.correctCount} correct`}
      />
    </div>
  );
}
