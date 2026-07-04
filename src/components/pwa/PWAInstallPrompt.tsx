import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Share, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const INSTALL_DISMISSED_KEY = 'youmatter_pwa_dismissed';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {

    const dismissed = localStorage.getItem(INSTALL_DISMISSED_KEY);
    if (dismissed) return;

    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standalone);
    if (standalone) return;

    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      setTimeout(() => setShowPrompt(true), 10000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (iOS) {
      setTimeout(() => setShowPrompt(true), 10000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        toast.success('YouMatter a fost instalată!');
      }

      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch (error) {
      console.error('Install error:', error);
    }
  };

  const dismissPrompt = () => {
    localStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    setShowPrompt(false);
  };

  if (!showPrompt || isStandalone) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="fixed bottom-6 right-[6.5rem] z-40 w-[min(calc(100vw-7.5rem),20rem)] sm:w-80 md:w-96"
      >
        <div className="bg-card border border-border rounded-2xl shadow-xl p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">
              <Smartphone className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base">Instalează YouMatter</h3>
              <p className="text-sm text-muted-foreground mt-1.5">
                Adaugă aplicația pe ecranul principal pentru acces rapid și notificări.
              </p>

              {isIOS ? (
                <div className="mt-3 p-3 bg-muted rounded-lg">
                  <p className="text-xs font-medium mb-2">Pe iPhone/iPad:</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Share className="h-4 w-4" />
                    <span>Apasă pe</span>
                    <span className="font-medium">Partajare</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Plus className="h-4 w-4" />
                    <span>Apoi pe</span>
                    <span className="font-medium">«Adaugă pe ecranul principal»</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <Button
                    onClick={handleInstall}
                    className="w-full sm:flex-1 h-11 gradient-bg text-primary-foreground shadow-soft"
                    disabled={!deferredPrompt}
                  >
                    <Download className="h-4 w-4" />
                    Instalează
                  </Button>
                  <Button variant="outline" onClick={dismissPrompt} className="w-full sm:w-auto shrink-0 h-11 px-5">
                    Mai târziu
                  </Button>
                </div>
              )}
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
