import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { GameMode, Difficulty, TimerMode } from '@/types/game';
import { 
  RotateCcw, 
  Timer, 
  Target, 
  Flame, 
  EyeOff, 
  Code, 
  Zap,
  Clock 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GameControlsProps {
  mode: GameMode;
  difficulty: Difficulty;
  timerDuration: TimerMode | null;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onTimerChange: (timer: TimerMode) => void;
  onReset: () => void;
  disabled?: boolean;
}

const modeOptions: { value: GameMode; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'time-attack', label: 'Time Attack', icon: <Timer className="w-4 h-4" />, description: 'Race against the clock' },
  { value: 'accuracy', label: 'Accuracy', icon: <Target className="w-4 h-4" />, description: 'Maintain 90%+ accuracy' },
  { value: 'hardcore', label: 'Hardcore', icon: <Flame className="w-4 h-4" />, description: 'No backspace allowed' },
  { value: 'blind', label: 'Blind', icon: <EyeOff className="w-4 h-4" />, description: 'Text hidden while typing' },
  { value: 'code', label: 'Code', icon: <Code className="w-4 h-4" />, description: 'Code snippets' },
];

const difficultyOptions: { value: Difficulty; label: string; color: string }[] = [
  { value: 'easy', label: 'Easy', color: 'text-success' },
  { value: 'medium', label: 'Medium', color: 'text-primary' },
  { value: 'hard', label: 'Hard', color: 'text-warning' },
  { value: 'insane', label: 'Insane', color: 'text-destructive' },
];

const timerOptions: TimerMode[] = [15, 30, 60, 120];

export function GameControls({
  mode,
  difficulty,
  timerDuration,
  onModeChange,
  onDifficultyChange,
  onTimerChange,
  onReset,
  disabled = false,
}: GameControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* Timer Duration Pills */}
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
        <Clock className="w-4 h-4 text-muted-foreground ml-2" />
        {timerOptions.map((time) => (
          <button
            key={time}
            onClick={() => onTimerChange(time)}
            disabled={disabled}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
              timerDuration === time
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {time}s
          </button>
        ))}
      </div>

      {/* Mode Selector */}
      <Select value={mode} onValueChange={(v) => onModeChange(v as GameMode)} disabled={disabled}>
        <SelectTrigger className="w-[160px] bg-secondary border-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {modeOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center gap-2">
                {option.icon}
                <span>{option.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Difficulty Selector */}
      <Select value={difficulty} onValueChange={(v) => onDifficultyChange(v as Difficulty)} disabled={disabled}>
        <SelectTrigger className="w-[130px] bg-secondary border-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {difficultyOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <span className={option.color}>{option.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Reset Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onReset}
        className="hover:bg-secondary"
      >
        <RotateCcw className="w-5 h-5" />
      </Button>
    </div>
  );
}
