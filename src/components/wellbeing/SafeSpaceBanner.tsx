import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, X, Heart } from 'lucide-react';

const messages = [
  { icon: Shield, text: "Acesta este un spațiu sigur pentru tine. Nu judecăm, doar ascultăm." },
  { icon: Heart, text: "Nu ești singur. Suntem aici să te ajutăm să treci prin orice." },
  { icon: Shield, text: "Conversațiile tale sunt confidențiale și protejate." },
];

export function SafeSpaceBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(messages[0]);

  useEffect(() => {

    const lastDismissed = localStorage.getItem('safeSpaceBannerDismissed');
    const now = Date.now();

    if (!lastDismissed || now - parseInt(lastDismissed) > 24 * 60 * 60 * 1000) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * messages.length);
    setCurrentMessage(messages[randomIndex]);
  }, []);

  const dismiss = () => {
    setIsVisible(false);
    localStorage.setItem('safeSpaceBannerDismissed', Date.now().toString());
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 left-4 right-4 z-40 md:left-auto md:right-6 md:max-w-sm"
        >
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 backdrop-blur-sm shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/20 flex-shrink-0">
                <currentMessage.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-relaxed">
                  {currentMessage.text}
                </p>
              </div>
              <button
                onClick={dismiss}
                className="p-1 rounded-lg hover:bg-primary/20 transition-colors flex-shrink-0"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
