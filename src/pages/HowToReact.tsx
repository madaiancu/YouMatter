import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import {
  Shield, MessageCircle, Camera, ArrowRight, ArrowLeft,
  CheckCircle, XCircle, Lightbulb, Users, Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const strategies = [
  {
    title: 'Păstrează-ți calmul',
    icon: 'ðŸ§˜',
    description: 'Respiră adânc și nu reacționa impulsiv. Agresorul vrea să te vadă supărat.',
    tips: ['Numără până la 10 înainte să răspunzi', 'Respiră adânc de 3 ori', 'Încearcă să nu arăți că te-a afectat']
  },
  {
    title: 'Folosește vocea',
    icon: 'ðŸ—£ï¸',
    description: 'Spune clar și ferm că nu ești de acord cu comportamentul.',
    tips: ['"Nu e ok ce faci"', '"Oprește-te acum"', '"Lasă-mă în pace"']
  },
  {
    title: 'Pleacă din situație',
    icon: 'ðŸš¶',
    description: 'Uneori, cea mai bună strategie este să te îndepărtezi.',
    tips: ['Îndreaptă-te spre un adult', 'Mergi într-un loc aglomerat', 'Nu rămâne singur/singură']
  },
  {
    title: 'Caută ajutor',
    icon: 'ðŸ¤',
    description: 'Spune unui adult de încredere ce s-a întâmplat.',
    tips: ['Părinți sau tutori', 'Profesori sau consilier', 'Prieten apropiat']
  }
];

const deescalationTechniques = [
  { step: 1, title: 'Nu escalada', text: 'Evită să insulți sau să ameninți înapoi' },
  { step: 2, title: 'Folosește umorul', text: 'Dacă e sigur, o glumă poate dezamorsa tensiunea' },
  { step: 3, title: 'Schimbă subiectul', text: 'Încearcă să redirecționezi conversația' },
  { step: 4, title: 'Găsește aliați', text: 'Caută pe cineva care poate ajuta' },
  { step: 5, title: 'Pleacă cu demnitate', text: 'Ridică-te drept și pleacă fără să te grăbești' }
];

const documentationSteps = [
  { icon: 'ðŸ“…', title: 'Notează data și ora', text: 'Când s-a întâmplat incidentul?' },
  { icon: 'ðŸ“', title: 'Locația', text: 'Unde s-a întâmplat?' },
  { icon: 'ðŸ‘¤', title: 'Cine a fost implicat?', text: 'Agresor, martori' },
  { icon: 'ðŸ“', title: 'Ce s-a spus/făcut?', text: 'Citate exacte dacă le ții minte' },
  { icon: 'ðŸ“¸', title: 'Screenshot-uri', text: 'Pentru cyberbullying - salvează dovezile' },
  { icon: 'ðŸ˜”', title: 'Cum te-ai simțit?', text: 'Emoțiile tale contează' }
];

const scenarios = [
  {
    situation: 'Un coleg te tachinează în pauză în fața celorlalți despre cum arăți.',
    options: [
      { text: 'Îl lovești', correct: false, feedback: 'Violența nu e soluția și te poate pune în probleme.' },
      { text: 'Pleci și spui unui profesor', correct: true, feedback: 'Corect! Îndepărtarea și căutarea ajutorului sunt cele mai bune opțiuni.' },
      { text: 'Îl insulți la rândul tău', correct: false, feedback: 'Escaladarea situației nu ajută și te coboară la nivelul agresorului.' },
      { text: 'Ignori și continui să te joci cu prietenii', correct: true, feedback: 'Bine! A nu reacționa îi ia puterea agresorului. Dar poți și să raportezi mai târziu.' }
    ]
  },
  {
    situation: 'Primești mesaje negative pe social media de la un grup de colegi.',
    options: [
      { text: 'Le răspunzi cu mesaje și mai agresive', correct: false, feedback: 'Nu escalada online - totul rămâne permanent.' },
      { text: 'Faci screenshot, blochezi și raportezi', correct: true, feedback: 'Perfect! Documentează, blochează și raportează platformei și unui adult.' },
      { text: 'Ștergi mesajele și pretinzi că nu s-a întâmplat', correct: false, feedback: 'Ignorarea nu rezolvă problema și pierzi dovezile.' },
      { text: 'Postezi public despre situație', correct: false, feedback: 'Postarea publică poate escalada și mai mult situația.' }
    ]
  }
];

export default function HowToReact() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleOptionClick = (index: number) => {
    setSelectedOption(index);
    setShowFeedback(true);
  };

  const nextScenario = () => {
    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(prev => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    }
  };

  const prevScenario = () => {
    if (currentScenario > 0) {
      setCurrentScenario(prev => prev - 1);
      setSelectedOption(null);
      setShowFeedback(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Breadcrumbs items={[
            { label: 'Resurse', href: '/resurse' },
            { label: 'Cum să Reacționezi' }
          ]} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Cum să Reacționezi la Bullying
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Învață strategii eficiente pentru a face față situațiilor de bullying în siguranță.
            </p>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Strategii de Răspuns
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {strategies.map((strategy, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-3">
                        <span className="text-3xl">{strategy.icon}</span>
                        <span>{strategy.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-3">{strategy.description}</p>
                      <div className="space-y-1">
                        {strategy.tips.map((tip, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-muted-foreground">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-blue-500" />
              Tehnici de Dezescaladare
            </h2>
            <Card className="p-6">
              <div className="space-y-4">
                {deescalationTechniques.map((technique, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-primary">{technique.step}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{technique.title}</h4>
                      <p className="text-sm text-muted-foreground">{technique.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Când să te aperi vs Când să pleci
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-800">
                <div className="flex items-center gap-3 mb-4">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <h3 className="font-semibold text-foreground">Când să vorbești/stai</h3>
                </div>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Ești în siguranță și nu ești singur/singură</li>
                  <li>• Sunt adulți în apropiere</li>
                  <li>• Situația este doar verbală</li>
                  <li>• Te simți în stare să vorbești calm</li>
                  <li>• Ai martori care te pot susține</li>
                </ul>
              </Card>

              <Card className="p-6 bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-3 mb-4">
                  <XCircle className="h-6 w-6 text-amber-500" />
                  <h3 className="font-semibold text-foreground">Când să pleci</h3>
                </div>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Te simți în pericol fizic</li>
                  <li>• Sunt mai mulți agresori</li>
                  <li>• Ești singur/singură fără ajutor</li>
                  <li>• Situația escaladează</li>
                  <li>⬢ Agresorul devine violent</li>
                </ul>
              </Card>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Camera className="h-6 w-6 text-purple-500" />
              Cum să Documentezi
            </h2>
            <Card className="p-6">
              <p className="text-muted-foreground mb-6">
                Documentarea incidentelor te ajută să ai dovezi când raportezi. Iată ce să notezi:
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                {documentationSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="p-4 bg-muted/50 rounded-lg text-center"
                  >
                    <span className="text-3xl mb-2 block">{step.icon}</span>
                    <h4 className="font-semibold text-foreground mb-1">{step.title}</h4>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Lightbulb className="h-6 w-6 text-yellow-500" />
              Exerciții Practice: Ce ai face dacă...
            </h2>
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Scenariul {currentScenario + 1} din {scenarios.length}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={prevScenario}
                    disabled={currentScenario === 0}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={nextScenario}
                    disabled={currentScenario === scenarios.length - 1}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="bg-primary/5 p-4 rounded-lg mb-6">
                <p className="text-foreground font-medium">
                  {scenarios[currentScenario].situation}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                {scenarios[currentScenario].options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleOptionClick(index)}
                    className={`p-4 rounded-lg text-left transition-all border-2 ${
                      selectedOption === index
                        ? option.correct
                          ? 'bg-green-100 dark:bg-green-900/30 border-green-500'
                          : 'bg-red-100 dark:bg-red-900/30 border-red-500'
                        : 'bg-card border-border hover:border-primary/50'
                    }`}
                  >
                    <p className="text-foreground">{option.text}</p>
                    {showFeedback && selectedOption === index && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`text-sm mt-2 ${
                          option.correct ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {option.feedback}
                      </motion.p>
                    )}
                  </motion.button>
                ))}
              </div>
            </Card>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <Card className="p-8 bg-primary/5 border-primary/20">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Ai nevoie de mai mult ajutor?
              </h2>
              <p className="text-muted-foreground mb-6">
                Dacă treci printr-o situație dificilă, suntem aici pentru tine.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/get-help">
                  <Button size="lg">
                    Cum să ceri ajutor <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/chat">
                  <Button size="lg" variant="outline">
                    Vorbește cu YouMatter
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.section>

          <NextResource currentPath="/how-to-react" />
        </div>
      </div>
    </Layout>
  );
}
