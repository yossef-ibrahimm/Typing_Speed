import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { SessionResult } from '@/types/game';
import { 
  Zap, 
  Target, 
  Clock, 
  TrendingUp, 
  AlertCircle, 
  RotateCcw,
  Trophy,
  Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: SessionResult | null;
  onPlayAgain: () => void;
  isHighScore?: boolean;
}

export function ResultsModal({
  isOpen,
  onClose,
  result,
  onPlayAgain,
  isHighScore = false,
}: ResultsModalProps) {
  if (!result) return null;

  const getWpmRating = (wpm: number) => {
    if (wpm >= 100) return { label: 'Legendary', color: 'text-primary', bg: 'bg-primary/20' };
    if (wpm >= 80) return { label: 'Expert', color: 'text-success', bg: 'bg-success/20' };
    if (wpm >= 60) return { label: 'Proficient', color: 'text-warning', bg: 'bg-warning/20' };
    if (wpm >= 40) return { label: 'Intermediate', color: 'text-secondary-foreground', bg: 'bg-secondary' };
    return { label: 'Beginner', color: 'text-muted-foreground', bg: 'bg-muted' };
  };

  const rating = getWpmRating(result.wpm);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            {isHighScore ? (
              <span className="flex items-center justify-center gap-2 gradient-text">
                <Trophy className="w-6 h-6" />
                New High Score!
              </span>
            ) : (
              'Session Complete'
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Main WPM Display */}
          <div className="text-center animate-slide-up">
            <div className={cn('inline-block px-4 py-1 rounded-full text-sm font-medium mb-2', rating.bg, rating.color)}>
              {rating.label}
            </div>
            <div className="text-7xl font-mono font-bold gradient-text mb-1">
              {result.wpm}
            </div>
            <div className="text-muted-foreground text-lg">words per minute</div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<Target className="w-5 h-5" />}
              label="Accuracy"
              value={`${result.accuracy}%`}
              valueColor={result.accuracy >= 95 ? 'text-success' : result.accuracy >= 85 ? 'text-warning' : 'text-destructive'}
            />
            <StatCard
              icon={<Flame className="w-5 h-5" />}
              label="Peak WPM"
              value={result.peakWpm.toString()}
              valueColor="text-primary"
            />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label="Time"
              value={`${Math.round(result.timeElapsed / 1000)}s`}
            />
            <StatCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Consistency"
              value={`${result.consistency}%`}
              valueColor={result.consistency >= 80 ? 'text-success' : 'text-warning'}
            />
            <StatCard
              icon={<Zap className="w-5 h-5" />}
              label="Raw WPM"
              value={result.rawWpm.toString()}
            />
            <StatCard
              icon={<AlertCircle className="w-5 h-5" />}
              label="Errors"
              value={result.errorCount.toString()}
              valueColor={result.errorCount === 0 ? 'text-success' : 'text-destructive'}
            />
          </div>

          {/* Characters Typed */}
          <div className="text-center text-muted-foreground text-sm">
            {result.correctCount} / {result.totalChars} characters typed correctly
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onPlayAgain}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Play Again
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              View Details
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  valueColor = 'text-foreground' 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="stat-card flex items-center gap-3">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
        <div className={cn('text-xl font-mono font-bold', valueColor)}>{value}</div>
      </div>
    </div>
  );
}
