import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';
import { BreathingExercise } from './BreathingExercise';

export function BreathingButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.2, type: 'spring', stiffness: 200 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-50 p-4 rounded-full bg-primary/10 text-primary border border-primary/20 shadow-lg hover:shadow-xl hover:bg-primary/20 transition-all group"
        aria-label="Exercițiu de respirație"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        >
          <Wind className="h-6 w-6" />
        </motion.div>
        <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-card text-foreground text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg border">
          Respiră
        </span>
      </motion.button>

      <BreathingExercise isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
