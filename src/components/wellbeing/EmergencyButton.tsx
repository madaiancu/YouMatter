import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X, Heart, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const emergencyContacts = [
  { name: 'Telefonul Copilului', number: '116 111', description: 'Gratuit, 24/7', bgClass: 'bg-[#2563eb]' },
  { name: 'Telefonul Sufletului', number: '0800 801 200', description: 'Gratuit, non-stop', bgClass: 'bg-[#16a34a]' },
  { name: 'Urgențe', number: '112', description: 'Situații de urgență', bgClass: 'bg-[#dc2626]' },
];

export function EmergencyButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 p-5 rounded-full bg-destructive text-destructive-foreground shadow-lg hover:shadow-xl transition-shadow group"
        aria-label="Ajutor de urgență"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Phone className="h-7 w-7" />
        </motion.div>
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-card text-foreground text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg border">
          Am nevoie de ajutor
        </span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-4 top-4 bottom-4 z-50 max-w-md mx-auto p-6 rounded-2xl bg-card border shadow-xl overflow-y-auto flex flex-col"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-destructive/20">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Ai nevoie de ajutor ACUM?</h2>
                  <p className="text-sm text-muted-foreground">Suntem aici pentru tine</p>
                </div>
              </div>

              <p className="text-muted-foreground mb-6">
                Dacă te afli într-o situație dificilă, nu ezita să suni la una din aceste linii de ajutor.
                Sunt gratuite și confidențiale.
              </p>

              <div className="space-y-3 mb-6">
                {emergencyContacts.map((contact) => (
                  <a
                    key={contact.number}
                    href={`tel:${contact.number.replace(/\s/g, '')}`}
                    className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/50 transition-colors group"
                  >
                    <div className={`p-3 rounded-full ${contact.bgClass}`}>
                      <Phone className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold group-hover:text-primary transition-colors">
                        {contact.name}
                      </p>
                      <p className="text-2xl font-bold">{contact.number}</p>
                      <p className="text-sm text-muted-foreground">{contact.description}</p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="flex items-center gap-2 p-4 rounded-xl bg-primary/10 border border-primary/20">
                <Heart className="h-5 w-5 text-primary flex-shrink-0" />
                <p className="text-sm">
                  <strong>Nu ești singur.</strong> Suntem aici să te ajutăm să treci prin orice.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
