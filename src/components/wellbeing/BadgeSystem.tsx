import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, MessageCircle, Brain, Heart, Flame, X, Award } from 'lucide-react';
import { badgesAPI } from '@/services/api';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: typeof Trophy;
  color: string;
  unlockedAt?: string;
}

const allBadges: Badge[] = [
  { id: 'first_chat', name: 'Primul Pas', description: 'Ai început prima conversație', icon: MessageCircle, color: 'from-blue-400 to-cyan-500' },
  { id: 'first_test', name: 'Explorator', description: 'Ai completat primul test', icon: Brain, color: 'from-purple-400 to-pink-500' },
  { id: 'mood_streak_3', name: 'Consistent', description: '3 zile consecutive de mood check-in', icon: Flame, color: 'from-orange-400 to-red-500' },
  { id: 'mood_streak_7', name: 'Dedicat', description: '7 zile consecutive de mood check-in', icon: Star, color: 'from-yellow-400 to-amber-500' },
  { id: 'breathing_5', name: 'Calm Interior', description: '5 exerciții de respirație completate', icon: Heart, color: 'from-green-400 to-emerald-500' },
  { id: 'resources_visited', name: 'Învățăcel', description: 'Ai vizitat 5 resurse educaționale', icon: Award, color: 'from-indigo-400 to-violet-500' },
  { id: 'brave_soul', name: 'Suflet Curajos', description: 'Ai cerut ajutor când ai avut nevoie', icon: Trophy, color: 'from-pink-400 to-rose-500' },
];

interface BadgeContextType {
  badges: Badge[];
  unlockedBadges: string[];
  unlockBadge: (badgeId: string) => void;
  checkAndUnlockBadge: (badgeId: string) => boolean;
}

const BadgeContext = createContext<BadgeContextType | null>(null);

export function useBadges() {
  const context = useContext(BadgeContext);
  if (!context) throw new Error('useBadges must be used within BadgeProvider');
  return context;
}

const badgeIdToType: Record<string, string> = {
  'first_chat': 'PRIMA_CONVERSATIE',
  'first_test': 'PRIMUL_PAS',
  'mood_streak_3': 'STREAK_7',
  'mood_streak_7': 'STREAK_30',
  'breathing_5': 'REZILIENT',
  'resources_visited': 'INVATA_MULT',
  'brave_soul': 'CURAJOS',
};

export function BadgeProvider({ children }: { children: ReactNode }) {
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {

    const saved = localStorage.getItem('unlockedBadges');
    if (saved) setUnlockedBadges(JSON.parse(saved));

    const loadFromBackend = async () => {
      try {
        const backendBadges = await badgesAPI.getMy();
        if (backendBadges && Array.isArray(backendBadges)) {

          const typeToId = Object.entries(badgeIdToType).reduce((acc, [id, type]) => {
            acc[type] = id;
            return acc;
          }, {} as Record<string, string>);

          const backendIds = backendBadges
            .map((b: any) => typeToId[b.badgeType])
            .filter(Boolean);

          const merged = [...new Set([...JSON.parse(saved || '[]'), ...backendIds])];
          setUnlockedBadges(merged);
          localStorage.setItem('unlockedBadges', JSON.stringify(merged));
        }
      } catch (error) {
        console.error('Failed to load badges from backend:', error);
      }
    };

    loadFromBackend();
  }, []);

  const unlockBadge = async (badgeId: string) => {
    if (unlockedBadges.includes(badgeId)) return;

    const badge = allBadges.find(b => b.id === badgeId);
    if (!badge) return;

    const updated = [...unlockedBadges, badgeId];
    setUnlockedBadges(updated);
    localStorage.setItem('unlockedBadges', JSON.stringify(updated));

    const backendType = badgeIdToType[badgeId];
    if (backendType) {
      try {
        await badgesAPI.award(backendType);
      } catch (error) {
        console.error('Failed to save badge to backend:', error);
      }
    }

    setNewBadge({ ...badge, unlockedAt: new Date().toISOString() });
    setShowConfetti(true);

    setTimeout(() => setShowConfetti(false), 3000);
  };

  const checkAndUnlockBadge = (badgeId: string) => {
    if (!unlockedBadges.includes(badgeId)) {
      unlockBadge(badgeId);
      return true;
    }
    return false;
  };

  const badges = allBadges.map(badge => ({
    ...badge,
    unlockedAt: unlockedBadges.includes(badge.id) ? 'unlocked' : undefined
  }));

  return (
    <BadgeContext.Provider value={{ badges, unlockedBadges, unlockBadge, checkAndUnlockBadge }}>
      {children}

      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  y: -20,
                  x: Math.random() * window.innerWidth,
                  rotate: 0,
                  opacity: 1
                }}
                animate={{
                  y: window.innerHeight + 20,
                  rotate: Math.random() * 360,
                  opacity: 0
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  delay: Math.random() * 0.5,
                  ease: 'easeOut'
                }}
                className="absolute w-3 h-3 rounded-sm"
                style={{
                  backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'][Math.floor(Math.random() * 5)]
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {newBadge && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[90] bg-background/80 backdrop-blur-sm"
              onClick={() => setNewBadge(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: 50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[95] max-w-sm mx-auto"
            >
              <div className="p-8 rounded-3xl bg-card border shadow-2xl text-center">
                <button
                  onClick={() => setNewBadge(null)}
                  className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className={`w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${newBadge.color} flex items-center justify-center shadow-lg`}
                >
                  <newBadge.icon className="h-12 w-12 text-white" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <p className="text-sm font-medium text-primary mb-2">ðŸŽ‰ Felicitări!</p>
                  <h2 className="text-2xl font-bold mb-2">{newBadge.name}</h2>
                  <p className="text-muted-foreground">{newBadge.description}</p>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6 text-sm text-muted-foreground"
                >
                  Ești curajos! Continuă așa! ðŸ’ª
                </motion.p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </BadgeContext.Provider>
  );
}

export function BadgeDisplay() {
  const { badges, unlockedBadges } = useBadges();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {badges.map((badge) => {
        const isUnlocked = unlockedBadges.includes(badge.id);
        return (
          <motion.div
            key={badge.id}
            whileHover={{ scale: 1.05 }}
            className={`p-4 rounded-xl border text-center transition-all ${
              isUnlocked
                ? 'bg-card shadow-md'
                : 'bg-muted/30 opacity-50 grayscale'
            }`}
          >
            <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${badge.color} flex items-center justify-center ${!isUnlocked && 'opacity-30'}`}>
              <badge.icon className="h-6 w-6 text-white" />
            </div>
            <p className="font-medium text-sm">{badge.name}</p>
            <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
            {isUnlocked && (
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                âœ“ Deblocat
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
