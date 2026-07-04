import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, RefreshCw, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { shareContent } from '@/utils/share';

const quotes = [
  { text: "Ești mai puternic decât crezi și mai curajos decât îți imaginezi.", author: "A.A. Milne" },
  { text: "Nu trebuie să fii perfect pentru a fi uimitor.", author: "Anonim" },
  { text: "Fiecare zi este o nouă șansă de a fi mai bun.", author: "Anonim" },
  { text: "Curajul nu înseamnă să nu-ți fie frică. Înseamnă să mergi înainte în ciuda fricii.", author: "Anonim" },
  { text: "Tu contezi. Vocea ta contează. Povestea ta contează.", author: "Anonim" },
  { text: "A cere ajutor este un semn de putere, nu de slăbiciune.", author: "Anonim" },
  { text: "Nu ești definit de ceea ce ți se întâmplă, ci de cum reacționezi.", author: "Anonim" },
  { text: "Fii blând cu tine. Faci tot ce poți.", author: "Anonim" },
  { text: "Mâine este o pagină nouă. Tu ești autorul.", author: "Anonim" },
  { text: "Nu ești singur în această luptă. Suntem aici pentru tine.", author: "YouMatter" },
  { text: "Empatia începe cu a te înțelege pe tine însuți.", author: "Anonim" },
  { text: "Fiecare pas mic contează pe drumul către vindecare.", author: "Anonim" },
];

export function InspirationalQuote() {
  const [currentQuote, setCurrentQuote] = useState(quotes[0]);
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setCurrentQuote(quotes[randomIndex]);
  }, []);

  const changeQuote = () => {
    setIsChanging(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setCurrentQuote(quotes[randomIndex]);
      setIsChanging(false);
    }, 300);
  };

  const shareQuote = () => {
    void shareContent({
      title: 'Citat YouMatter',
      text: `"${currentQuote.text}" — ${currentQuote.author}`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/20 border border-primary/20 overflow-hidden"
    >
      <div className="absolute top-4 right-4 opacity-10">
        <Quote className="h-24 w-24 text-primary" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-primary/20">
            <Quote className="h-4 w-4 text-primary" />
          </div>
          <span className="text-sm font-medium text-primary">Citatul zilei</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuote.text}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-lg md:text-xl font-medium mb-3 leading-relaxed">
              "{currentQuote.text}"
            </p>
            <p className="text-sm text-muted-foreground">— {currentQuote.author}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-2 mt-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={changeQuote}
            disabled={isChanging}
            className="text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isChanging ? 'animate-spin' : ''}`} />
            Alt citat
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={shareQuote}
            className="text-muted-foreground hover:text-foreground"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Distribuie
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
