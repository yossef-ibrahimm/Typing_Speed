import React, { useRef, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { GameMode } from '@/types/game';

interface TypingAreaProps {
  text: string;
  currentPosition: number;
  keystrokes: { correct: boolean }[];
  gameState: 'idle' | 'ready' | 'playing' | 'paused' | 'finished';
  mode: GameMode;
  onFocus: () => void;
}

const CHARS_PER_LINE = 50;
const VISIBLE_LINES = 3;

export function TypingArea({
  text,
  currentPosition,
  keystrokes,
  gameState,
  mode,
  onFocus,
}: TypingAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Split text into words and calculate visible window
  const { visibleText, offsetInVisible } = useMemo(() => {
    const words = text.split(' ');
    let charCount = 0;
    let startWordIndex = 0;
    let charsBeforeStart = 0;

    // Find which word contains the current position
    for (let i = 0; i < words.length; i++) {
      const wordLen = words[i].length + (i < words.length - 1 ? 1 : 0); // +1 for space
      if (charCount + wordLen > currentPosition) {
        // Calculate how many chars into the visible area we should show
        const lineStart = Math.floor(charCount / CHARS_PER_LINE) * CHARS_PER_LINE;
        const currentLine = Math.floor(currentPosition / CHARS_PER_LINE);
        
        // Start from 1 line before current line for context
        const targetStartLine = Math.max(0, currentLine - 1);
        let accumulated = 0;
        startWordIndex = 0;
        
        for (let j = 0; j < words.length; j++) {
          const wLen = words[j].length + (j < words.length - 1 ? 1 : 0);
          if (accumulated >= targetStartLine * CHARS_PER_LINE) {
            startWordIndex = j;
            charsBeforeStart = accumulated;
            break;
          }
          accumulated += wLen;
        }
        break;
      }
      charCount += wordLen;
    }

    // Get visible words (enough for 3 lines)
    let visibleChars = 0;
    let endWordIndex = startWordIndex;
    for (let i = startWordIndex; i < words.length && visibleChars < CHARS_PER_LINE * VISIBLE_LINES; i++) {
      visibleChars += words[i].length + (i < words.length - 1 ? 1 : 0);
      endWordIndex = i + 1;
    }

    const visibleWords = words.slice(startWordIndex, endWordIndex);
    const visibleText = visibleWords.join(' ');
    const offsetInVisible = currentPosition - charsBeforeStart;

    return { visibleText, offsetInVisible, charsBeforeStart };
  }, [text, currentPosition]);

  const renderCharacters = () => {
    const chars = visibleText.split('');
    const startIndex = currentPosition - offsetInVisible;

    return chars.map((char, localIndex) => {
      const globalIndex = startIndex + localIndex;
      const keystroke = keystrokes[globalIndex];
      const isCurrent = globalIndex === currentPosition;
      const isTyped = globalIndex < currentPosition;
      const isCorrect = keystroke?.correct;
      
      // In blind mode, hide typed characters
      const hideChar = mode === 'blind' && isTyped;

      let charClass = 'typing-char-pending';
      if (isTyped) {
        charClass = isCorrect ? 'typing-char-correct' : 'typing-char-incorrect';
      }

      return (
        <span
          key={`${globalIndex}-${char}`}
          className={cn(
            'typing-char relative inline-block transition-all duration-100',
            charClass,
            isCurrent && 'typing-char-current'
          )}
        >
          {isCurrent && gameState !== 'finished' && (
            <span className="typing-caret" />
          )}
          {hideChar ? '•' : char === ' ' ? '\u00A0' : char}
        </span>
      );
    });
  };

  // Calculate progress
  const progress = text.length > 0 ? (currentPosition / text.length) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-150 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        ref={containerRef}
        onClick={onFocus}
        className={cn(
          'typing-container relative p-8 rounded-2xl overflow-hidden',
          'bg-card/80 backdrop-blur-sm border border-border cursor-text select-none',
          'transition-all duration-300 min-h-[180px]',
          gameState === 'playing' && 'ring-2 ring-primary/30 glow-effect',
          gameState === 'finished' && 'opacity-60'
        )}
      >
        {/* Background gradient */}
        <div className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ background: 'var(--gradient-glow)' }}
        />

        {gameState === 'idle' || gameState === 'ready' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/90 backdrop-blur-md rounded-2xl z-10 gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl">⌨️</span>
            </div>
            <p className="text-muted-foreground text-lg font-medium">
              Click here or press any key to start...
            </p>
          </div>
        ) : null}
        
        <div className="relative leading-[2.5] text-2xl md:text-3xl font-mono tracking-wider text-center" dir="ltr">
          {renderCharacters()}
        </div>
      </div>
    </div>
  );
}
