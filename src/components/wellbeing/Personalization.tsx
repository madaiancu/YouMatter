import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Palette, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const avatars = [
  { id: 'bear', emoji: 'ðŸ»', name: 'Urs' },
  { id: 'cat', emoji: 'ðŸ±', name: 'Pisică' },
  { id: 'dog', emoji: 'ðŸ¶', name: 'Cățel' },
  { id: 'rabbit', emoji: 'ðŸ°', name: 'Iepure' },
  { id: 'fox', emoji: 'ðŸ¦Š', name: 'Vulpe' },
  { id: 'panda', emoji: 'ðŸ¼', name: 'Panda' },
  { id: 'koala', emoji: 'ðŸ¨', name: 'Koala' },
  { id: 'unicorn', emoji: 'ðŸ¦„', name: 'Unicorn' },
  { id: 'star', emoji: 'â­', name: 'Stea' },
  { id: 'heart', emoji: 'ðŸ’œ', name: 'Inimă' },
  { id: 'flower', emoji: 'ðŸŒ¸', name: 'Floare' },
  { id: 'rainbow', emoji: 'ðŸŒˆ', name: 'Curcubeu' },
];

const themeColors = [
  { id: 'indigo', name: 'Indigo', primary: '#6366f1', secondary: '#818cf8' },
  { id: 'violet', name: 'Violet', primary: '#8b5cf6', secondary: '#a78bfa' },
  { id: 'pink', name: 'Roz', primary: '#ec4899', secondary: '#f472b6' },
  { id: 'rose', name: 'Trandafir', primary: '#f43f5e', secondary: '#fb7185' },
  { id: 'orange', name: 'Portocaliu', primary: '#f97316', secondary: '#fb923c' },
  { id: 'amber', name: 'Chihlimbar', primary: '#f59e0b', secondary: '#fbbf24' },
  { id: 'emerald', name: 'Smarald', primary: '#10b981', secondary: '#34d399' },
  { id: 'teal', name: 'Turcoaz', primary: '#14b8a6', secondary: '#2dd4bf' },
  { id: 'cyan', name: 'Cyan', primary: '#06b6d4', secondary: '#22d3ee' },
  { id: 'blue', name: 'Albastru', primary: '#3b82f6', secondary: '#60a5fa' },
];

interface PersonalizationSettings {
  avatar: string;
  nickname: string;
  themeColor: string;
}

export function usePersonalization() {
  const [settings, setSettings] = useState<PersonalizationSettings>({
    avatar: 'bear',
    nickname: '',
    themeColor: 'indigo',
  });

  useEffect(() => {
    const saved = localStorage.getItem('personalization');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, []);

  const updateSettings = (newSettings: Partial<PersonalizationSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('personalization', JSON.stringify(updated));

    if (newSettings.themeColor) {
      const color = themeColors.find(c => c.id === newSettings.themeColor);
      if (color) {
        document.documentElement.style.setProperty('--personalized-primary', color.primary);
        document.documentElement.style.setProperty('--personalized-secondary', color.secondary);
      }
    }
  };

  return { settings, updateSettings };
}

export function PersonalizationCard() {
  const { settings, updateSettings } = usePersonalization();
  const [nickname, setNickname] = useState(settings.nickname);

  const selectedAvatar = avatars.find(a => a.id === settings.avatar);

  return (
    <div className="space-y-6">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          Numele tău de cod
        </label>
        <p className="text-xs text-muted-foreground mb-2">
          Poți folosi un nume de cod pentru mai multă siguranță
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Alege un nume de cod"
            className="flex-1 px-4 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            maxLength={20}
          />
          <Button
            onClick={() => updateSettings({ nickname })}
            disabled={nickname === settings.nickname}
          >
            Salvează
          </Button>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <User className="h-4 w-4 text-primary" />
          Alege avatarul tău
        </label>
        <div className="grid grid-cols-6 gap-2">
          {avatars.map((avatar) => (
            <motion.button
              key={avatar.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateSettings({ avatar: avatar.id })}
              className={`relative p-3 rounded-xl transition-all ${
                settings.avatar === avatar.id
                  ? 'bg-primary/20 border-2 border-primary'
                  : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
              }`}
            >
              <span className="text-2xl">{avatar.emoji}</span>
              {settings.avatar === avatar.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                >
                  <Check className="h-3 w-3 text-primary-foreground" />
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <Palette className="h-4 w-4 text-primary" />
          Culoarea preferată
        </label>
        <div className="grid grid-cols-5 gap-2">
          {themeColors.map((color) => (
            <motion.button
              key={color.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateSettings({ themeColor: color.id })}
              className={`relative p-3 rounded-xl transition-all ${
                settings.themeColor === color.id
                  ? 'ring-2 ring-offset-2 ring-offset-background ring-primary'
                  : ''
              }`}
              style={{ backgroundColor: color.primary }}
            >
              {settings.themeColor === color.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <Check className="h-5 w-5 text-white" />
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      
      <div className="p-4 rounded-xl bg-muted/50 border">
        <p className="text-sm text-muted-foreground mb-2">Preview</p>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
            {selectedAvatar?.emoji}
          </div>
          <div>
            <p className="font-medium">
              {settings.nickname || 'Utilizator Anonim'}
            </p>
            <p className="text-sm text-muted-foreground">
              Membru YouMatter
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
