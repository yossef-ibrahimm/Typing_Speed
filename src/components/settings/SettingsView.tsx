import React from 'react';
import { UserPreferences } from '@/types/game';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  Keyboard, 
  Volume2, 
  Eye, 
  Gauge, 
  Target,
  Type,
  Trash2
} from 'lucide-react';

interface SettingsViewProps {
  preferences: UserPreferences;
  onPreferencesChange: (updates: Partial<UserPreferences>) => void;
  onClearData: () => void;
}

export function SettingsView({
  preferences,
  onPreferencesChange,
  onClearData,
}: SettingsViewProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-8 gradient-text">Settings</h2>

      <div className="space-y-6">
        {/* Display Settings */}
        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Display
          </h3>
          
          <div className="space-y-4">
            <SettingRow
              icon={<Keyboard className="w-4 h-4" />}
              label="Show Virtual Keyboard"
              description="Display an on-screen keyboard below the typing area"
            >
              <Switch
                checked={preferences.showKeyboard}
                onCheckedChange={(checked) => onPreferencesChange({ showKeyboard: checked })}
              />
            </SettingRow>

            <SettingRow
              icon={<Gauge className="w-4 h-4" />}
              label="Show Live WPM"
              description="Display real-time words per minute while typing"
            >
              <Switch
                checked={preferences.showLiveWpm}
                onCheckedChange={(checked) => onPreferencesChange({ showLiveWpm: checked })}
              />
            </SettingRow>

            <SettingRow
              icon={<Target className="w-4 h-4" />}
              label="Show Accuracy"
              description="Display real-time accuracy percentage"
            >
              <Switch
                checked={preferences.showAccuracy}
                onCheckedChange={(checked) => onPreferencesChange({ showAccuracy: checked })}
              />
            </SettingRow>
          </div>
        </div>

        {/* Typing Settings */}
        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Type className="w-5 h-5 text-primary" />
            Typing
          </h3>
          
          <div className="space-y-4">
            <SettingRow
              icon={<Keyboard className="w-4 h-4" />}
              label="Keyboard Layout"
              description="Choose your preferred keyboard layout"
            >
              <Select
                value={preferences.keyboardLayout}
                onValueChange={(value) => onPreferencesChange({ keyboardLayout: value as UserPreferences['keyboardLayout'] })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="qwerty">QWERTY</SelectItem>
                  <SelectItem value="dvorak">Dvorak</SelectItem>
                  <SelectItem value="colemak">Colemak</SelectItem>
                </SelectContent>
              </Select>
            </SettingRow>

            <SettingRow
              icon={<Type className="w-4 h-4" />}
              label="Caret Style"
              description="Choose how the cursor appears"
            >
              <Select
                value={preferences.caretStyle}
                onValueChange={(value) => onPreferencesChange({ caretStyle: value as UserPreferences['caretStyle'] })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Line</SelectItem>
                  <SelectItem value="block">Block</SelectItem>
                  <SelectItem value="underline">Underline</SelectItem>
                </SelectContent>
              </Select>
            </SettingRow>
          </div>
        </div>

        {/* Sound Settings */}
        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-primary" />
            Sound
          </h3>
          
          <SettingRow
            icon={<Volume2 className="w-4 h-4" />}
            label="Typing Sounds"
            description="Play sounds on keystrokes"
          >
            <Switch
              checked={preferences.soundEnabled}
              onCheckedChange={(checked) => onPreferencesChange({ soundEnabled: checked })}
            />
          </SettingRow>
        </div>

        {/* Data Management */}
        <div className="stat-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-destructive">
            <Trash2 className="w-5 h-5" />
            Data Management
          </h3>
          
          <p className="text-muted-foreground text-sm mb-4">
            Clear all your typing history, high scores, and statistics. This action cannot be undone.
          </p>
          
          <Button 
            variant="destructive" 
            onClick={onClearData}
            className="w-full sm:w-auto"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Data
          </Button>
        </div>
      </div>
    </div>
  );
}

function SettingRow({
  icon,
  label,
  description,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="text-muted-foreground mt-0.5">{icon}</div>
        <div>
          <Label className="font-medium">{label}</Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
