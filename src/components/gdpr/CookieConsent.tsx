import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, Shield, Settings, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Link } from 'react-router-dom';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const defaultPreferences: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);

  useEffect(() => {

    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {

      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      preferences: prefs,
      timestamp: new Date().toISOString(),
    }));
    setIsVisible(false);
  };

  const handleAcceptAll = () => {
    const allAccepted = { necessary: true, analytics: true, marketing: true };
    setPreferences(allAccepted);
    saveConsent(allAccepted);
  };

  const handleRejectAll = () => {
    const onlyNecessary = { necessary: true, analytics: false, marketing: false };
    setPreferences(onlyNecessary);
    saveConsent(onlyNecessary);
  };

  const handleSavePreferences = () => {
    saveConsent(preferences);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            {!showCustomize ? (

              <div className="p-5 md:p-6">
                <div className="flex items-start gap-4">
                  <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 shrink-0">
                    <Cookie className="w-6 h-6 text-primary" />
                  </div>

                  <div className="flex-1 space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <Cookie className="w-5 h-5 text-primary sm:hidden" />
                        Respectăm confidențialitatea ta
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                        Folosim cookie-uri esențiale pentru autentificare și funcționarea site-ului.
                        Cookie-urile opționale ne ajută să îmbunătățim platforma.
                        Poți alege să accepți sau să refuzi cookie-urile opționale.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Shield className="w-3.5 h-3.5 text-green-500" />
                      <span>Conform GDPR</span>
                      <span className="text-border">⬢</span>
                      <Link to="/politica-confidentialitate" className="hover:text-primary underline underline-offset-2">
                        Politica de confidențialitate
                      </Link>
                      <span className="text-border">⬢</span>
                      <Link to="/politica-cookies" className="hover:text-primary underline underline-offset-2">
                        Politica de cookies
                      </Link>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <Button
                        onClick={handleAcceptAll}
                        className="flex-1 sm:flex-none"
                      >
                        Acceptă toate
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleRejectAll}
                        className="flex-1 sm:flex-none"
                      >
                        Doar esențiale
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setShowCustomize(true)}
                        className="flex-1 sm:flex-none gap-2"
                      >
                        <Settings className="w-4 h-4" />
                        Personalizează
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (

              <div className="p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    Personalizează cookie-urile
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowCustomize(false)}
                    className="h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                    <div className="flex-1 pr-4">
                      <h4 className="font-medium text-foreground">Cookie-uri esențiale</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Necesare pentru funcționarea de bază a site-ului. Nu pot fi dezactivate.
                      </p>
                    </div>
                    <Switch checked={true} disabled className="opacity-50" />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                    <div className="flex-1 pr-4">
                      <h4 className="font-medium text-foreground">Cookie-uri analitice</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Ne ajută să înțelegem cum folosești platforma pentru a o îmbunătăți.
                      </p>
                    </div>
                    <Switch
                      checked={preferences.analytics}
                      onCheckedChange={(checked) =>
                        setPreferences({ ...preferences, analytics: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                    <div className="flex-1 pr-4">
                      <h4 className="font-medium text-foreground">Cookie-uri de marketing</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Folosite pentru a-ți arăta conținut relevant pe alte platforme.
                      </p>
                    </div>
                    <Switch
                      checked={preferences.marketing}
                      onCheckedChange={(checked) =>
                        setPreferences({ ...preferences, marketing: checked })
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-6">
                  <Button onClick={handleSavePreferences} className="flex-1 sm:flex-none">
                    Salvează preferințele
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCustomize(false)}
                    className="flex-1 sm:flex-none"
                  >
                    Înapoi
                  </Button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
