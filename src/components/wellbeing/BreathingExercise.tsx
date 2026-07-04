import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, X, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AmbientSounds } from './AmbientSounds';

interface BreathingExerciseProps {
  isOpen: boolean;
  onClose: () => void;
}

const phases = [
  { name: 'Inspiră', duration: 4, color: 'from-blue-400 to-cyan-400' },
  { name: 'Ține', duration: 7, color: 'from-purple-400 to-pink-400' },
  { name: 'Expiră', duration: 8, color: 'from-green-400 to-emerald-400' },
];

export function BreathingExercise({ isOpen, onClose }: BreathingExerciseProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [countdown, setCountdown] = useState(phases[0].duration);
  const [cycles, setCycles] = useState(0);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentPhase(0);
    setCountdown(phases[0].duration);
    setCycles(0);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCurrentPhase((phase) => {
            const nextPhase = (phase + 1) % phases.length;
            if (nextPhase === 0) {
              setCycles((c) => c + 1);
            }
            return nextPhase;
          });
          return phases[(currentPhase + 1) % phases.length].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, currentPhase]);

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  const phase = phases[currentPhase];
  const progress = 1 - countdown / phase.duration;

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
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-sm p-8 rounded-3xl bg-card border shadow-xl text-center">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <Wind className="h-4 w-4" />
                  <span className="text-sm font-medium">Exercițiu de respirație</span>
                </div>
                <h2 className="text-2xl font-bold mb-2">Respirația 4-7-8</h2>
                <p className="text-sm text-muted-foreground">
                  Această tehnică te ajută să te calmezi rapid
                </p>
              </div>

              <div className="relative w-48 h-48 mx-auto mb-6">
                <motion.div
                  animate={{
                    scale: isPlaying
                      ? currentPhase === 0 ? [1, 1.3]
                      : currentPhase === 1 ? 1.3
                      : [1.3, 1]
                      : 1,
                  }}
                  transition={{
                    duration: phase.duration,
                    ease: 'easeInOut',
                  }}
                  className={`absolute inset-0 rounded-full bg-gradient-to-br ${phase.color} opacity-30`}
                />
                <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center flex-col">
                  <motion.span
                    key={phase.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-lg font-medium text-muted-foreground"
                  >
                    {phase.name}
                  </motion.span>
                  <span className="text-5xl font-bold">{countdown}</span>
                </div>

                
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-muted/30"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="text-primary"
                    strokeDasharray={289}
                    animate={{ strokeDashoffset: 289 * (1 - progress) }}
                    transition={{ duration: 0.5 }}
                  />
                </svg>
              </div>

              
              <div className="mb-6">
                <AmbientSounds isPlaying={isPlaying} />
              </div>

              <div className="flex items-center justify-center gap-4 mb-6">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={reset}
                  className="h-12 w-12 rounded-full"
                >
                  <RotateCcw className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="h-16 w-16 rounded-full gradient-bg"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6 ml-1" />
                  )}
                </Button>
                <div className="h-12 w-12 flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">
                    {cycles} {cycles === 1 ? 'ciclu' : 'cicluri'}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Repetă de 3-4 ori pentru efect maxim
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
