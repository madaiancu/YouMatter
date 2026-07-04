import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, X, Play, Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface PositiveWordsPauseProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FallingLeaf {
  id: number;
  text: string;
  isPositive: boolean;
  x: number;
  y: number;
  speed: number;
}

const POSITIVE_MESSAGES = [
  'Ești suficient',
  'Nu ești singur',
  'Vorbește cu cineva de încredere',
  'Meriți respect',
  'Sentimentele tale contează',
  'Poți cere ajutor',
  'Nu e vina ta',
  'Ești valoros',
  'Ai dreptul să te simți în siguranță',
  'Mâine poate fi mai bine',
  'Cineva crede în tine',
  'E ok să nu fii bine',
  'Forța ta e mai mare decât crezi',
  'Ai dreptul la sprijin',
  'Nu trebuie să treci singur prin asta',
  'Fiecare zi e un nou început',
  'Vocea ta contează',
  'Ești important pentru cineva',
];

const NEGATIVE_MESSAGES = [
  'Ești inutil',
  'Nu meriți',
  'Nimeni nu te place',
  'E vina ta',
  'Ești o povară',
  'Nu ai valoare',
];

const SESSION_SECONDS = 60;
const MAX_MISTAKES = 3;
const MAX_LEAVES_ON_SCREEN = 3;
const SPAWN_MIN_MS = 1500;
const SPAWN_MAX_MS = 2500;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createMessagePicker() {
  let positiveQueue: string[] = [];
  let negativeQueue: string[] = [];
  let lastPositive = '';
  let lastNegative = '';

  const refillPositive = () => {
    const pool = POSITIVE_MESSAGES.filter((msg) => msg !== lastPositive);
    positiveQueue = shuffleArray(pool.length > 0 ? pool : POSITIVE_MESSAGES);
  };

  const refillNegative = () => {
    const pool = NEGATIVE_MESSAGES.filter((msg) => msg !== lastNegative);
    negativeQueue = shuffleArray(pool.length > 0 ? pool : NEGATIVE_MESSAGES);
  };

  return {
    pick(): { text: string; isPositive: boolean } {
      const isPositive = Math.random() < 0.82;

      if (isPositive) {
        if (positiveQueue.length === 0) refillPositive();
        const text = positiveQueue.pop()!;
        lastPositive = text;
        return { text, isPositive: true };
      }

      if (negativeQueue.length === 0) refillNegative();
      const text = negativeQueue.pop()!;
      lastNegative = text;
      return { text, isPositive: false };
    },
    reset() {
      positiveQueue = [];
      negativeQueue = [];
      lastPositive = '';
      lastNegative = '';
    },
  };
}

export function PositiveWordsPause({ isOpen, onClose }: PositiveWordsPauseProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'finished'>('intro');
  const [timeLeft, setTimeLeft] = useState(SESSION_SECONDS);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [leaves, setLeaves] = useState<FallingLeaf[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [basketX, setBasketX] = useState(50);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const leafIdRef = useRef(0);
  const basketXRef = useRef(50);
  const rafRef = useRef<number>();
  const nextSpawnAtRef = useRef(0);
  const messagePickerRef = useRef(createMessagePicker());

  const reset = useCallback(() => {
    setPhase('intro');
    setTimeLeft(SESSION_SECONDS);
    setScore(0);
    setMistakes(0);
    setLeaves([]);
    setFeedback(null);
    setBasketX(50);
    basketXRef.current = 50;
    leafIdRef.current = 0;
    nextSpawnAtRef.current = 0;
    messagePickerRef.current.reset();
  }, []);

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  useEffect(() => {
    if (phase !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;

    const scheduleNextSpawn = (from: number) => {
      nextSpawnAtRef.current = from + SPAWN_MIN_MS + Math.random() * (SPAWN_MAX_MS - SPAWN_MIN_MS);
    };

    scheduleNextSpawn(performance.now());

    const gameLoop = (timestamp: number) => {
      setLeaves((prev) => {
        const area = gameAreaRef.current;
        if (!area) return prev;

        const basketWidth = 28;
        const basketLeft = basketXRef.current - basketWidth / 2;
        const basketRight = basketXRef.current + basketWidth / 2;
        const catchZoneTop = 78;

        const next: FallingLeaf[] = [];
        let positiveCaught = 0;
        let negativeCaught = 0;

        for (const leaf of prev) {
          const newY = leaf.y + leaf.speed;

          if (newY >= catchZoneTop && newY <= catchZoneTop + 12) {
            const leafLeft = leaf.x - 12;
            const leafRight = leaf.x + 12;

            if (leafRight >= basketLeft && leafLeft <= basketRight) {
              if (leaf.isPositive) positiveCaught += 1;
              else negativeCaught += 1;
              continue;
            }
          }

          if (newY < 105) {
            next.push({ ...leaf, y: newY });
          }
        }

        if (timestamp >= nextSpawnAtRef.current && next.length < MAX_LEAVES_ON_SCREEN) {
          const { text, isPositive } = messagePickerRef.current.pick();
          leafIdRef.current += 1;
          next.push({
            id: leafIdRef.current,
            text,
            isPositive,
            x: 12 + Math.random() * 76,
            y: -6,
            speed: 0.28 + Math.random() * 0.1,
          });
          scheduleNextSpawn(timestamp);
        }

        if (positiveCaught > 0) {
          setScore((s) => s + positiveCaught);
          setFeedback('Frumos! Ai ales un mesaj care te ridică 💚');
        }
        if (negativeCaught > 0) {
          setMistakes((m) => m + negativeCaught);
          setFeedback(
            'Acest mesaj reflectă bullying-ul — nu e adevărat despre tine. Continuă să alegi ce lași să ajungă la tine.'
          );
        }

        return next;
      });

      rafRef.current = requestAnimationFrame(gameLoop);
    };

    rafRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 2800);
    return () => clearTimeout(t);
  }, [feedback]);

  const updateBasketPosition = useCallback((clientX: number) => {
    const area = gameAreaRef.current;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const percent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(14, Math.min(86, percent));
    basketXRef.current = clamped;
    setBasketX(clamped);
  }, []);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (phase !== 'playing') return;
    updateBasketPosition(e.clientX);
  };

  const startGame = useCallback(() => {
    setTimeLeft(SESSION_SECONDS);
    setScore(0);
    setMistakes(0);
    setLeaves([]);
    setFeedback(null);
    setBasketX(50);
    basketXRef.current = 50;
    leafIdRef.current = 0;
    nextSpawnAtRef.current = 0;
    messagePickerRef.current.reset();
    setPhase('playing');
  }, []);

  const heartsLeft = MAX_MISTAKES - mistakes;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-lg rounded-3xl bg-card border shadow-xl overflow-hidden">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-lg hover:bg-muted transition-colors"
                aria-label="Închide"
              >
                <X className="h-5 w-5" />
              </button>

              {phase === 'intro' && (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-600 mb-4">
                    <Leaf className="h-4 w-4" />
                    <span className="text-sm font-medium">Pauză de 1 minut</span>
                  </div>
                  <h2 className="text-2xl font-bold mb-3">Alege ce lași să ajungă la tine</h2>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    Cad mesaje ca frunze. Prinde cele care te ridică — cele negative le lași să treacă.
                    Dacă prinzi un mesaj de bullying, nu e o pedeapsă: e un reminder că acele cuvinte nu sunt adevărate.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mb-8 text-sm">
                    <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      Prinde mesajele pozitive
                    </div>
                    <div className="p-3 rounded-xl bg-muted text-muted-foreground">
                      Evită mesajele negative
                    </div>
                  </div>
                  <Button onClick={startGame} className="gradient-bg h-12 px-8">
                    <Play className="h-4 w-4 mr-2" />
                    Începe pauza
                  </Button>
                </div>
              )}

              {phase === 'playing' && (
                <div className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 pr-10">
                    <div>
                      <p className="text-sm text-muted-foreground">Timp rămas</p>
                      <p className="text-2xl font-bold tabular-nums">{timeLeft}s</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Prinse</p>
                      <p className="text-2xl font-bold text-emerald-600">{score}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                        <Heart
                          key={i}
                          className={`h-5 w-5 ${
                            i < heartsLeft
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-muted-foreground/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-3 p-3 rounded-xl bg-primary/10 text-sm text-foreground leading-relaxed"
                      >
                        {feedback}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div
                    ref={gameAreaRef}
                    onPointerMove={handlePointerMove}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      updateBasketPosition(e.clientX);
                    }}
                    className="relative h-72 sm:h-80 rounded-2xl bg-gradient-to-b from-sky-100/80 via-emerald-50/50 to-emerald-100/80 dark:from-sky-950/40 dark:via-emerald-950/20 dark:to-emerald-900/30 border overflow-hidden touch-none select-none cursor-none"
                  >
                    {leaves.map((leaf) => (
                      <div
                        key={leaf.id}
                        className={`absolute -translate-x-1/2 px-2 py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shadow-sm border max-w-[90%] truncate ${
                          leaf.isPositive
                            ? 'bg-emerald-100/95 text-emerald-800 border-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-100 dark:border-emerald-700'
                            : 'bg-muted/90 text-muted-foreground border-muted-foreground/20 line-through opacity-80'
                        }`}
                        style={{ left: `${leaf.x}%`, top: `${leaf.y}%` }}
                      >
                        {leaf.text}
                      </div>
                    ))}

                    <div
                      className="absolute bottom-3 -translate-x-1/2 w-28 h-10 rounded-full bg-gradient-to-r from-amber-200 to-amber-300 dark:from-amber-700 dark:to-amber-600 border-2 border-amber-400/50 shadow-md flex items-center justify-center"
                      style={{ left: `${basketX}%` }}
                    >
                      <Leaf className="h-4 w-4 text-amber-800 dark:text-amber-100" />
                    </div>

                    <p className="absolute bottom-14 left-0 right-0 text-center text-xs text-muted-foreground pointer-events-none">
                      Mișcă mouse-ul sau degetul pentru a prinde mesajele
                    </p>
                  </div>
                </div>
              )}

              {phase === 'finished' && (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 mb-4">
                    <Sparkles className="h-8 w-8 text-emerald-500" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Ai făcut o pauză bună</h2>
                  <p className="text-muted-foreground mb-6">
                    Ai prins {score} mesaje pozitive
                    {mistakes > 0 ? ` și ai învățat să recunoști ${mistakes} mesaje de bullying` : ''}.
                    Continuă să alegi ce lași să ajungă la tine.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={startGame} variant="outline">
                      Încearcă din nou
                    </Button>
                    <Link to="/get-help" onClick={onClose}>
                      <Button className="gradient-bg w-full sm:w-auto">
                        Vorbește cu cineva
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
