import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import {
  HeartCrack, Brain, Clock, AlertTriangle, CheckCircle,
  Frown, Moon, Users, TrendingDown, ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';
import { useState } from 'react';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const physicalSigns = [
  { icon: 'ðŸ¤•', text: 'Dureri de cap frecvente' },
  { icon: 'ðŸ˜´', text: 'Probleme de somn, coșmaruri' },
  { icon: 'ðŸ¤¢', text: 'Dureri de stomac, grețuri' },
  { icon: 'ðŸ˜“', text: 'Oboseală persistentă' },
  { icon: 'ðŸ½ï¸', text: 'Schimbări în apetit' },
  { icon: 'ðŸ¤’', text: 'Semne fizice inexplicabile (vânătăi)' }
];

const emotionalSigns = [
  { icon: 'ðŸ˜°', text: 'Anxietate, atacuri de panică' },
  { icon: 'ðŸ˜¢', text: 'Tristețe, depresie' },
  { icon: 'ðŸ˜¨', text: 'Frică de școală sau anumite locuri' },
  { icon: 'ðŸ˜¤', text: 'Furie, iritabilitate' },
  { icon: 'ðŸ˜”', text: 'Stimă de sine scăzută' },
  { icon: 'ðŸ™', text: 'Sentimente de singurătate' }
];

const behavioralSigns = [
  { icon: 'ðŸ“š', text: 'Scăderea performanței școlare' },
  { icon: 'ðŸš«', text: 'Evitarea școlii sau a activităților' },
  { icon: 'ðŸ‘¥', text: 'Izolare de prieteni și familie' },
  { icon: 'ðŸ“±', text: 'Evitarea telefonului sau rețelelor sociale' },
  { icon: 'ðŸ˜¶', text: 'Refuzul de a vorbi despre ce s-a întâmplat' },
  { icon: 'ðŸ’”', text: 'Pierderea interesului pentru hobby-uri' }
];

const shortTermEffects = [
  'Dificultăți de concentrare',
  'Scăderea notelor',
  'Probleme de somn',
  'Anxietate la școală',
  'Izolare temporară'
];

const longTermEffects = [
  'Depresie cronică',
  'Anxietate generalizată',
  'Probleme de încredere în sine',
  'Dificultăți în relații',
  'Risc de gânduri suicidale'
];

const checklist = [
  'Te simți în siguranță la școală?',
  'Ai prieteni care te sprijină?',
  'Poți să vorbești cu cineva despre problemele tale?',
  'Ți-e frică să mergi la școală?',
  'Te simți trist/tristă de cele mai multe ori?',
  'Ai fost rănit/rănită fizic sau verbal de cineva în mod repetat?',
  'Te simți exclus/exclusă din grupuri sau activități?',
  'Ai primit mesaje negative online?'
];

export default function SignsEffects() {
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);

  const toggleCheck = (index: number) => {
    setCheckedItems(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const warningCount = checkedItems.filter(i => [3, 4, 5, 6, 7].includes(i)).length;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="fixed top-0 left-0 right-0 z-50">
          <Progress value={scrollProgress} className="h-1 rounded-none" />
        </div>

          <div className="container mx-auto px-4 py-8 max-w-6xl">
            <Breadcrumbs items={[
              { label: 'Resurse', href: '/resurse' },
              { label: 'Semne și Efecte' }
            ]} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Semne și Efecte ale Bullying-ului
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Recunoașterea semnelor timpurii te poate ajuta să ceri ajutor mai devreme.
              Nu ești singur/singură în această situație.
            </p>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-6 w-6 text-primary" />
                  Cum recunoști că ești victimă?
                </CardTitle>
                <p className="text-muted-foreground">
                  Bifează afirmațiile care se aplică în cazul tău:
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-3">
                  {checklist.map((item, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        checkedItems.includes(index)
                          ? [3, 4, 5, 6, 7].includes(index)
                            ? 'bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700'
                            : 'bg-green-100 dark:bg-green-900/30 border-2 border-green-300 dark:border-green-700'
                          : 'bg-card border-2 border-border hover:border-primary/50'
                      }`}
                      onClick={() => toggleCheck(index)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          checkedItems.includes(index)
                            ? 'bg-primary border-primary'
                            : 'border-muted-foreground'
                        }`}>
                          {checkedItems.includes(index) && (
                            <CheckCircle className="h-4 w-4 text-primary-foreground" />
                          )}
                        </div>
                        <span className="text-foreground">{item}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {warningCount >= 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-amber-700 dark:text-amber-300">
                          Ai răspuns pozitiv la {warningCount} semne de îngrijorare
                        </p>
                        <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                          Te încurajăm să vorbești cu un adult de încredere sau să folosești chat-ul nostru pentru suport.
                        </p>
                        <Link to="/get-help">
                          <Button className="mt-3" size="sm">
                            Află cum să ceri ajutor <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <HeartCrack className="h-6 w-6 text-red-500" />
              Semne Fizice
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {physicalSigns.map((sign, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <Card className="p-4 text-center hover:shadow-md transition-shadow bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900">
                    <span className="text-3xl mb-2 block">{sign.icon}</span>
                    <p className="text-sm text-muted-foreground">{sign.text}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-500" />
              Semne Emoționale
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {emotionalSigns.map((sign, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <Card className="p-4 text-center hover:shadow-md transition-shadow bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900">
                    <span className="text-3xl mb-2 block">{sign.icon}</span>
                    <p className="text-sm text-muted-foreground">{sign.text}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Users className="h-6 w-6 text-purple-500" />
              Semne Comportamentale
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {behavioralSigns.map((sign, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <Card className="p-4 text-center hover:shadow-md transition-shadow bg-purple-50/50 dark:bg-purple-900/10 border-purple-100 dark:border-purple-900">
                    <span className="text-3xl mb-2 block">{sign.icon}</span>
                    <p className="text-sm text-muted-foreground">{sign.text}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Efectele Bullying-ului în Timp
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="h-6 w-6 text-amber-500" />
                  <h3 className="font-semibold text-foreground">Efecte pe Termen Scurt</h3>
                </div>
                <ul className="space-y-2">
                  {shortTermEffects.map((effect, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <TrendingDown className="h-4 w-4 text-amber-500" />
                      {effect}
                    </motion.li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6 bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
                <div className="flex items-center gap-3 mb-4">
                  <Frown className="h-6 w-6 text-red-500" />
                  <h3 className="font-semibold text-foreground">Efecte pe Termen Lung</h3>
                </div>
                <ul className="space-y-2">
                  {longTermEffects.map((effect, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      {effect}
                    </motion.li>
                  ))}
                </ul>
              </Card>
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <Card className="p-8 bg-primary/5 border-primary/20">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Când să ceri ajutor?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Dacă te recunoști în oricare dintre semnele de mai sus sau dacă te simți în pericol,
                nu ezita să ceri ajutor. Nu trebuie să treci prin asta singur/singură.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/get-help">
                  <Button size="lg" className="w-full sm:w-auto">
                    Cum să ceri ajutor <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/chat">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Vorbește cu YouMatter
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.section>

          <NextResource currentPath="/signs-effects" />
        </div>
      </div>
    </Layout>
  );
}
