import React from 'react';
import { cn } from '@/lib/utils';

interface VirtualKeyboardProps {
  pressedKeys: Set<string>;
  errorKeys: Set<string>;
}

const keyboardRows = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const specialKeys = {
  backspace: 'Backspace',
  tab: 'Tab',
  caps: 'Caps',
  enter: 'Enter',
  shift: 'Shift',
  space: 'Space',
};

export function VirtualKeyboard({ pressedKeys, errorKeys }: VirtualKeyboardProps) {
  const renderKey = (key: string, width?: string) => {
    const isPressed = pressedKeys.has(key.toLowerCase());
    const isError = errorKeys.has(key.toLowerCase());
    
    return (
      <div
        key={key}
        className={cn(
          'key',
          isPressed && 'key-active',
          isError && !isPressed && 'border-destructive/50',
          width
        )}
        style={width ? { minWidth: width, flex: `0 0 ${width}` } : undefined}
      >
        {key.length === 1 ? key.toUpperCase() : key}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-1.5 p-4 bg-card rounded-xl border border-border">
      {/* Row 1: Number row */}
      <div className="flex gap-1.5">
        {keyboardRows[0].map(key => renderKey(key))}
        {renderKey('⌫', '4rem')}
      </div>
      
      {/* Row 2: QWERTY row */}
      <div className="flex gap-1.5">
        {renderKey('Tab', '3.5rem')}
        {keyboardRows[1].map(key => renderKey(key))}
      </div>
      
      {/* Row 3: ASDF row */}
      <div className="flex gap-1.5">
        {renderKey('Caps', '4rem')}
        {keyboardRows[2].map(key => renderKey(key))}
        {renderKey('Enter', '4rem')}
      </div>
      
      {/* Row 4: ZXCV row */}
      <div className="flex gap-1.5">
        {renderKey('Shift', '5rem')}
        {keyboardRows[3].map(key => renderKey(key))}
        {renderKey('Shift', '5rem')}
      </div>
      
      {/* Row 5: Space bar */}
      <div className="flex gap-1.5">
        {renderKey('Ctrl', '3rem')}
        {renderKey('Alt', '3rem')}
        <div
          className={cn(
            'key',
            pressedKeys.has(' ') && 'key-active'
          )}
          style={{ minWidth: '20rem' }}
        >
          Space
        </div>
        {renderKey('Alt', '3rem')}
        {renderKey('Ctrl', '3rem')}
      </div>
    </div>
  );
}
