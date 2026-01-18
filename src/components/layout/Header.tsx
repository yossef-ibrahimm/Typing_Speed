import React from 'react';
import { Keyboard, BarChart3, Settings, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeaderProps {
  currentView: 'game' | 'stats' | 'settings';
  onViewChange: (view: 'game' | 'stats' | 'settings') => void;
}

export function Header({ currentView, onViewChange }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Keyboard className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-lg gradient-text">TypeFlow</h1>
            <p className="text-xs text-muted-foreground">Speed Typing Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
          <NavButton
            active={currentView === 'game'}
            onClick={() => onViewChange('game')}
            icon={<Keyboard className="w-4 h-4" />}
            label="Type"
          />
          <NavButton
            active={currentView === 'stats'}
            onClick={() => onViewChange('stats')}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Stats"
          />
          <NavButton
            active={currentView === 'settings'}
            onClick={() => onViewChange('settings')}
            icon={<Settings className="w-4 h-4" />}
            label="Settings"
          />
        </nav>

        {/* User */}
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
