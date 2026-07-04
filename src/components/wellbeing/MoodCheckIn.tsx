import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { moodAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

const moods = [
  { emoji: '😢', label: 'Foarte rău', value: 1, color: 'from-red-400 to-red-500', apiValue: 'FOARTE_RAU' as const },
  { emoji: '😟', label: 'Nu prea bine', value: 2, color: 'from-orange-400 to-orange-500', apiValue: 'RAU' as const },
  { emoji: '😐', label: 'Ok', value: 3, color: 'from-yellow-400 to-yellow-500', apiValue: 'NEUTRU' as const },
  { emoji: '😊', label: 'Bine', value: 4, color: 'from-green-400 to-green-500', apiValue: 'BINE' as const },
  { emoji: '😄', label: 'Excelent', value: 5, color: 'from-emerald-400 to-teal-500', apiValue: 'FOARTE_BINE' as const },
];

function getLocalDateKey(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function getCompletedKey(userId: string): string {
  return `youmatter_mood_checkin_done_${userId}_${getLocalDateKey()}`;
}

function wasCompletedToday(userId: string): boolean {
  return localStorage.getItem(getCompletedKey(userId)) === 'completed';
}

function markCompletedToday(userId: string): void {
  localStorage.setItem(getCompletedKey(userId), 'completed');
}

function getSessionDismissKey(userId: string): string {
  return `youmatter_mood_checkin_dismissed_${userId}`;
}

function wasDismissedThisSession(userId: string): boolean {
  return sessionStorage.getItem(getSessionDismissKey(userId)) === '1';
}

function markDismissedThisSession(userId: string): void {
  sessionStorage.setItem(getSessionDismissKey(userId), '1');
}

const motivationalMessages: Record<number, string[]> = {
  1: [
    "Îmi pare rău că treci prin asta. Nu ești singur. 💙",
    "E în regulă să nu fii bine. Suntem aici pentru tine.",
    "Mâine poate fi o zi mai bună. Ai grijă de tine."
  ],
  2: [
    "Zilele grele trec. Ești mai puternic decât crezi.",
    "E ok să ai zile mai puțin bune. Fii blând cu tine.",
    "Fiecare pas mic contează. Continuă să mergi înainte."
  ],
  3: [
    "Zilele normale sunt și ele importante. Savurează liniștea.",
    "Ești pe drumul cel bun. Continuă așa!",
    "Echilibrul e o victorie. Felicitări!"
  ],
  4: [
    "Ce frumos! Bucură-te de această energie bună! ✨",
    "Zâmbetul tău e contagios. Continuă să strălucești!",
    "Energia ta pozitivă face lumea mai bună!"
  ],
  5: [
    "Uau! Radiezi de energie! Zi minunată! 🌟",
    "Ești fantastic! Împărtășește bucuria cu cei din jur!",
    "Această energie e magică! Păstreaz-o!"
  ],
};

export function MoodCheckIn() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const checkInFlightRef = useRef(false);

  const isStudent = isAuthenticated && user?.role === 'ELEV';

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;

    const checkTodayMood = async () => {
      if (isLoading || !isStudent || !user?.id || checkInFlightRef.current) return;
      checkInFlightRef.current = true;

      const complete = () => {
        if (isMounted) setHasChecked(true);
      };

      const showCheckIn = () => {
        timer = setTimeout(() => {
          if (isMounted) {
            setIsOpen(true);
            complete();
          }
        }, 800);
      };

      if (wasCompletedToday(user.id)) {
        complete();
        return;
      }

      if (wasDismissedThisSession(user.id)) {
        complete();
        return;
      }

      try {
        const todayMood = await moodAPI.getToday();

        if (!isMounted) return;

        if (todayMood) {
          markCompletedToday(user.id);
          complete();
          return;
        }

        showCheckIn();
      } catch {
        if (isMounted) showCheckIn();
      }
    };

    if (!hasChecked && !isLoading && isStudent && user?.id) {
      checkTodayMood();
    }

    return () => {
      isMounted = false;
      checkInFlightRef.current = false;
      if (timer) clearTimeout(timer);
    };
  }, [hasChecked, isStudent, isLoading, user?.id]);

  if (isLoading || !isStudent) return null;

  const handleMoodSelect = async (mood: number) => {
    setSelectedMood(mood);
    setIsSaving(true);

    try {

      const moodObj = moods.find(m => m.value === mood);
      if (!moodObj) return;

      await moodAPI.save({
        mood: moodObj.apiValue,
        score: mood * 2,
      });

      if (user?.id) markCompletedToday(user.id);

      const messages = motivationalMessages[mood];
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      setMessage(randomMessage);
      setShowMessage(true);
    } catch (error) {
      console.error('Error saving mood:', error);

      const messages = motivationalMessages[mood];
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      setMessage(randomMessage);
      setShowMessage(true);
    } finally {
      setIsSaving(false);
    }
  };

  const close = () => {
    if (user?.id && !showMessage) {
      markDismissedThisSession(user.id);
    }
    setIsOpen(false);
    setSelectedMood(null);
    setShowMessage(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-md mx-auto"
          >
            <div className="p-6 rounded-2xl bg-card border shadow-xl">
              <button
                onClick={close}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <AnimatePresence mode="wait">
                {!showMessage ? (
                  <motion.div
                    key="selection"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                      <Sparkles className="h-4 w-4" />
                      <span className="text-sm font-medium">Check-in zilnic</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Cum te simți azi? 💭</h2>
                    <p className="text-muted-foreground mb-6">
                      Alege starea care te descrie cel mai bine acum
                    </p>

                    <div className="flex justify-center gap-2 mb-4">
                      {moods.map((mood) => (
                        <motion.button
                          key={mood.value}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMoodSelect(mood.value)}
                          disabled={isSaving}
                          className={`relative p-4 rounded-2xl transition-all ${
                            selectedMood === mood.value
                              ? `bg-gradient-to-br ${mood.color} shadow-lg`
                              : 'hover:bg-muted'
                          } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <span className="text-4xl">{mood.emoji}</span>
                          <p className="text-xs mt-1 font-medium">{mood.label}</p>
                        </motion.button>
                      ))}
                    </div>

                    <Button variant="ghost" onClick={close} className="mt-2">
                      Poate mai târziu
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="message"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                      className="text-6xl mb-4"
                    >
                      {moods.find((m) => m.value === selectedMood)?.emoji}
                    </motion.div>
                    <p className="text-lg font-medium mb-6">{message}</p>
                    <Button onClick={close} className="gradient-bg">
                      Mulțumesc! 💙
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
