import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const PERMISSION_KEY = 'youmatter_notification_permission';

export function NotificationPermission() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [hasAsked, setHasAsked] = useState(false);

  useEffect(() => {

    const asked = localStorage.getItem(PERMISSION_KEY);
    if (asked) {
      setHasAsked(true);
      return;
    }

    if ('Notification' in window && Notification.permission === 'default') {
      const timer = setTimeout(() => setShowPrompt(true), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('Browserul tău nu suportă notificări');
      setShowPrompt(false);
      return;
    }

    try {
      const result = await Notification.requestPermission();
      localStorage.setItem(PERMISSION_KEY, 'asked');
      setHasAsked(true);

      if (result === 'granted') {
        toast.success('Notificările au fost activate!');

        new Notification('YouMatter', {
          body: 'Vei primi notificări de follow-up pentru a te ajuta.',
          icon: '/favicon.ico',
        });
      } else if (result === 'denied') {
        toast.info('Poți activa notificările oricând din setările browserului.');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('Nu am putut activa notificările');
    }

    setShowPrompt(false);
  };

  const dismissPrompt = () => {
    localStorage.setItem(PERMISSION_KEY, 'dismissed');
    setHasAsked(true);
    setShowPrompt(false);
  };

  if (!showPrompt || hasAsked) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
      >
        <div className="bg-card border border-border rounded-xl shadow-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">Activează notificările</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Primește notificări blânde de follow-up pentru a nu uita să vorbești cu un adult de încredere.
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={requestPermission} className="flex-1">
                  <Bell className="h-4 w-4 mr-1" />
                  Activează
                </Button>
                <Button size="sm" variant="ghost" onClick={dismissPrompt}>
                  Mai târziu
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                📧 Notificările prin email vor fi disponibile în curând.
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mt-1 -mr-1"
              onClick={dismissPrompt}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
