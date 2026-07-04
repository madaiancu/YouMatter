import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ChevronRight, ChevronLeft, RotateCcw, TrendingUp, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, NextResource } from '@/components/navigation';
import { useBadges } from '@/components/wellbeing/BadgeSystem';
import { testsAPI } from '@/services/api';
import { toast } from 'sonner';

interface Question {
  id: number;
  text: string;
  options: { value: number; label: string }[];
}

interface ResilienceResult {
  score: number;
  level: 'developing' | 'growing' | 'strong' | 'champion';
  title: string;
  description: string;
  areas: { name: string; score: number; max: number }[];
  tips: string[];
}

const questions: Question[] = [
  {
    id: 1,
    text: 'Când ceva nu merge bine, cât de repede îți revii și încerci din nou?',
    options: [
      { value: 1, label: 'Îmi ia foarte mult timp să mă motivez din nou' },
      { value: 2, label: 'Uneori renunț, alteori încerc' },
      { value: 3, label: 'De obicei încerc din nou după puțin timp' },
      { value: 4, label: 'Mă ridic rapid și caut soluții noi' }
    ]
  },
  {
    id: 2,
    text: 'Când te confrunți cu o problemă dificilă, ce gândești?',
    options: [
      { value: 1, label: 'Că nu voi reuși niciodată' },
      { value: 2, label: 'Că e foarte greu și nu știu dacă pot' },
      { value: 3, label: 'Că e dificil dar pot încerca' },
      { value: 4, label: 'Că e o provocare din care pot învăța' }
    ]
  },
  {
    id: 3,
    text: 'Cum reacționezi când cineva te critică?',
    options: [
      { value: 1, label: 'Mă simt devastat/ă și mă gândesc zile întregi' },
      { value: 2, label: 'Mă afectează mult, dar trece după un timp' },
      { value: 3, label: 'Încerc să văd dacă e ceva util în critică' },
      { value: 4, label: 'Iau ce e constructiv și las restul deoparte' }
    ]
  },
  {
    id: 4,
    text: 'Când te simți stresat/ă sau copleșit/ă, ce faci?',
    options: [
      { value: 1, label: 'Mă retrag și nu mai fac nimic' },
      { value: 2, label: 'Mă simt blocat/ă un timp' },
      { value: 3, label: 'Încerc tehnici de calmare (respirație, muzică)' },
      { value: 4, label: 'Am strategii clare care mă ajută să mă reechilibrez' }
    ]
  },
  {
    id: 5,
    text: 'Cât de ușor îți ceri ajutorul când ai nevoie?',
    options: [
      { value: 1, label: 'Aproape niciodată, îmi e rușine' },
      { value: 2, label: 'Rar, doar în situații extreme' },
      { value: 3, label: 'Uneori, când știu că nu pot singur/ă' },
      { value: 4, label: 'De fiecare dată când am nevoie, fără rușine' }
    ]
  },
  {
    id: 6,
    text: 'Cum gestionezi schimbările neașteptate în viața ta?',
    options: [
      { value: 1, label: 'Mă panchez și nu știu ce să fac' },
      { value: 2, label: 'Îmi ia mult timp să mă adaptez' },
      { value: 3, label: 'Încerc să mă adaptez treptat' },
      { value: 4, label: 'Le văd ca oportunități și mă adaptez bine' }
    ]
  },
  {
    id: 7,
    text: 'Când faci o greșeală, cum reacționezi?',
    options: [
      { value: 1, label: 'Mă blamez și mă simt prost mult timp' },
      { value: 2, label: 'Mă simt vinovat/ă câteva zile' },
      { value: 3, label: 'Încerc să învăț din ea și să trec mai departe' },
      { value: 4, label: 'Văd greșelile ca lecții valoroase' }
    ]
  },
  {
    id: 8,
    text: 'Ai oameni de încredere cu care poți vorbi despre probleme?',
    options: [
      { value: 1, label: 'Nu am pe nimeni cu care să vorbesc' },
      { value: 2, label: 'Am 1-2 persoane, dar nu vorbesc des' },
      { value: 3, label: 'Am câțiva oameni de încredere' },
      { value: 4, label: 'Am o rețea solidă de sprijin' }
    ]
  },
  {
    id: 9,
    text: 'Cum te vezi pe tine în general?',
    options: [
      { value: 1, label: 'Nu cred că am calități speciale' },
      { value: 2, label: 'Am unele calități, dar multe defecte' },
      { value: 3, label: 'Îmi cunosc calitățile și accept defectele' },
      { value: 4, label: 'Mă accept și cred în potențialul meu' }
    ]
  },
  {
    id: 10,
    text: 'Când ai un obiectiv, cât de perseverent/ă ești?',
    options: [
      { value: 1, label: 'Renunț la primul obstacol' },
      { value: 2, label: 'Încerc puțin, apoi renunț' },
      { value: 3, label: 'Continui chiar dacă e greu' },
      { value: 4, label: 'Perseverez până reușesc sau găsesc altă cale' }
    ]
  }
];

const getResult = (score: number, answers: number[]): ResilienceResult => {

  const recoveryScore = (answers[0] || 1) + (answers[6] || 1);
  const mindsetScore = (answers[1] || 1) + (answers[8] || 1);
  const copingScore = (answers[2] || 1) + (answers[3] || 1);
  const supportScore = (answers[4] || 1) + (answers[7] || 1);
  const adaptabilityScore = (answers[5] || 1) + (answers[9] || 1);

  const areas = [
    { name: 'Recuperare', score: recoveryScore, max: 8 },
    { name: 'Mentalitate', score: mindsetScore, max: 8 },
    { name: 'Gestionare emoții', score: copingScore, max: 8 },
    { name: 'Rețea de sprijin', score: supportScore, max: 8 },
    { name: 'Adaptabilitate', score: adaptabilityScore, max: 8 }
  ];

  if (score <= 15) {
    return {
      score,
      level: 'developing',
      title: 'Reziliență în Dezvoltare',
      description: 'Reziliența ta este încă în proces de dezvoltare. Asta e complet normal! Cu practică și sprijin, poți construi strategii mai puternice pentru a face față provocărilor.',
      areas,
      tips: [
        'Începe cu pași mici - celebrează orice progres',
        'Vorbește cu un adult de încredere despre cum te simți',
        'Încearcă tehnici simple de relaxare (respirație profundă)',
        'Ține un jurnal cu 3 lucruri bune în fiecare zi',
        'Folosește chat-ul YouMatter când ai nevoie de sprijin'
      ]
    };
  } else if (score <= 25) {
    return {
      score,
      level: 'growing',
      title: 'Reziliență în Creștere',
      description: 'Ai deja fundația rezilienței și ești pe drumul cel bun! Ai unele strategii bune, dar mai este loc de îmbunătățire în anumite zone.',
      areas,
      tips: [
        'Identifică zonele unde ai nevoie de mai mult sprijin',
        'Dezvoltă-ți rețeaua de oameni de încredere',
        'Practică reîncadrarea pozitivă a situațiilor',
        'Setează obiective mici și realizabile',
        'Fii răbdător/ă cu tine în procesul de creștere'
      ]
    };
  } else if (score <= 35) {
    return {
      score,
      level: 'strong',
      title: 'Reziliență Puternică',
      description: 'Ai o reziliență bine dezvoltată! Știi să faci față provocărilor și ai strategii eficiente de gestionare. Continuă să le folosești și să le împărtășești altora.',
      areas,
      tips: [
        'Continuă să-ți folosești strategiile eficiente',
        'Poți fi un sprijin pentru colegii care au nevoie',
        'Explorează noi tehnici de creștere personală',
        'Menține-ți rețeaua de sprijin activă',
        'Reflectează regulat la ce funcționează pentru tine'
      ]
    };
  } else {
    return {
      score,
      level: 'champion',
      title: 'Campion al Rezilienței',
      description: 'Ești un model de reziliență! Ai dezvoltat abilități excepționale de a face față provocărilor și de a transforma obstacolele în oportunități de creștere.',
      areas,
      tips: [
        'Împărtășește-ți experiența cu alții care au nevoie',
        'Continuă să te dezvolți și să înveți',
        'Fii mentor pentru colegi în situații dificile',
        'Menține echilibrul și ai grijă de tine',
        'Celebrează-ți progresul și fii mândru/ă de tine'
      ]
    };
  }
};

const levelColors = {
  developing: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-500', fill: 'bg-amber-500' },
  growing: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-500', fill: 'bg-blue-500' },
  strong: { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-500', fill: 'bg-green-500' },
  champion: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-500', fill: 'bg-violet-500' }
};

const levelIcons = {
  developing: AlertTriangle,
  growing: TrendingUp,
  strong: CheckCircle2,
  champion: Sparkles
};

const ResilienceTest = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const { checkAndUnlockBadge } = useBadges();

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);
  };

  const nextQuestion = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
      checkAndUnlockBadge('first_test');

      const finalScore = answers.reduce((sum, val) => sum + (val || 0), 0);
      const finalResult = getResult(finalScore, answers);

      try {
        await testsAPI.save({
          testType: 'REZILIENTA',
          score: finalScore,
          result: {
            level: finalResult.level,
            title: finalResult.title,
            areas: finalResult.areas,
            maxScore: questions.length * 4
          },
          answers: answers
        });
        toast.success('Rezultatul testului a fost salvat!');
      } catch (error) {
        console.error('Failed to save test result:', error);
      }
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResult(false);
    setTestStarted(false);
  };

  const totalScore = answers.reduce((sum, val) => sum + (val || 0), 0);
  const result = getResult(totalScore, answers);
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const colors = levelColors[result.level];
  const LevelIcon = levelIcons[result.level];

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Breadcrumbs
            items={[
              { label: 'Resurse', href: '/resurse' },
              { label: 'Teste', href: '/resurse' },
              { label: 'Test Reziliență' }
            ]}
          />

          {!testStarted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mt-8"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 mb-6">
                <Shield className="w-10 h-10 text-emerald-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Test de Reziliență
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
                Descoperă cât de bine faci față provocărilor și ce strategii de coping poți dezvolta pentru a deveni mai puternic/ă.
              </p>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft mb-8 text-left">
                <h3 className="font-semibold text-foreground mb-4">Ce măsoară acest test:</h3>
                <div className="grid gap-3">
                  {['Capacitatea de recuperare', 'Mentalitate și gândire', 'Gestionarea emoțiilor', 'Rețea de sprijin', 'Adaptabilitate la schimbare'].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-emerald-500">{i + 1}</span>
                      </div>
                      <span className="text-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={() => setTestStarted(true)} size="lg" className="px-8">
                Începe Testul
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          ) : showResult ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8"
            >
              <div className="text-center mb-8">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${colors.bg} mb-6`}>
                  <LevelIcon className={`w-12 h-12 ${colors.text}`} />
                </div>

                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  {result.title}
                </h2>
                <p className="text-muted-foreground mb-4">
                  Scor: {result.score} din {questions.length * 4}
                </p>

                <div className={`rounded-2xl p-6 mb-6 ${colors.bg} border ${colors.border}`}>
                  <p className="text-foreground">{result.description}</p>
                </div>
              </div>

              
              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft mb-6">
                <h3 className="font-semibold text-foreground mb-4">Analiza pe domenii:</h3>
                <div className="space-y-4">
                  {result.areas.map((area, index) => (
                    <motion.div
                      key={area.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-foreground font-medium">{area.name}</span>
                        <span className="text-muted-foreground">{area.score}/{area.max}</span>
                      </div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={colors.fill}
                          initial={{ width: 0 }}
                          animate={{ width: `${(area.score / area.max) * 100}%` }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          style={{ height: '100%', borderRadius: '9999px' }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              
              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft mb-8">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Recomandări pentru tine
                </h3>
                <ul className="space-y-3">
                  {result.tips.map((tip, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + 0.5 }}
                      className="flex items-start gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-primary">{index + 1}</span>
                      </div>
                      <span className="text-muted-foreground">{tip}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
                <Button onClick={resetTest} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Refă Testul
                </Button>
                <Button onClick={() => window.location.href = '/chat'}>
                  Vorbește cu YouMatter
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <NextResource currentPath="/resilience-test" />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
              <div className="mb-8">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Întrebarea {currentQuestion + 1} din {questions.length}</span>
                  <span>{Math.round(progress)}% completat</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-soft mb-6"
                >
                  <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-6">
                    {questions[currentQuestion].text}
                  </h2>

                  <div className="space-y-3">
                    {questions[currentQuestion].options.map((option) => (
                      <motion.button
                        key={option.value}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => handleAnswer(option.value)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                          answers[currentQuestion] === option.value
                            ? 'border-emerald-500 bg-emerald-500/5 text-foreground'
                            : 'border-border bg-background hover:border-emerald-500/50 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            answers[currentQuestion] === option.value
                              ? 'border-emerald-500 bg-emerald-500'
                              : 'border-muted-foreground'
                          }`}>
                            {answers[currentQuestion] === option.value && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-2 h-2 rounded-full bg-white"
                              />
                            )}
                          </div>
                          <span>{option.label}</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-between">
                <Button onClick={prevQuestion} variant="outline" disabled={currentQuestion === 0}>
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Înapoi
                </Button>
                <Button onClick={nextQuestion} disabled={answers[currentQuestion] === undefined}>
                  {currentQuestion === questions.length - 1 ? 'Vezi Rezultatul' : 'Continuă'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ResilienceTest;
