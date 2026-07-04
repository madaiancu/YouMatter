import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardCheck, ChevronRight, ChevronLeft, RotateCcw, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, NextResource } from '@/components/navigation';
import { useBadges } from '@/components/wellbeing/BadgeSystem';
import { useAuth } from '@/contexts/AuthContext';
import { testsAPI } from '@/services/api';
import { toast } from 'sonner';

interface Question {
  id: number;
  textMasculin: string;
  textFeminin: string;
  options: { value: number; label: string }[];
}

interface TestResult {
  score: number;
  level: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  recommendations: string[];
}

const questions: Question[] = [
  {
    id: 1,
    textMasculin: 'În ultima lună, cât de des ai fost insultat sau ai primit porecle jignitoare de la colegi?',
    textFeminin: 'În ultima lună, cât de des ai fost insultată sau ai primit porecle jignitoare de la colegi?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'O dată sau de două ori' },
      { value: 2, label: 'De câteva ori' },
      { value: 3, label: 'Aproape zilnic' }
    ]
  },
  {
    id: 2,
    textMasculin: 'Cât de des te-ai simțit exclus intenționat din activități sau grupuri de colegi?',
    textFeminin: 'Cât de des te-ai simțit exclusă intenționat din activități sau grupuri de colegi?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'O dată sau de două ori' },
      { value: 2, label: 'De câteva ori' },
      { value: 3, label: 'Aproape zilnic' }
    ]
  },
  {
    id: 3,
    textMasculin: 'Ai primit mesaje sau comentarii negative online (pe social media, în grupuri de chat)?',
    textFeminin: 'Ai primit mesaje sau comentarii negative online (pe social media, în grupuri de chat)?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'O dată sau de două ori' },
      { value: 2, label: 'De câteva ori' },
      { value: 3, label: 'Frecvent' }
    ]
  },
  {
    id: 4,
    textMasculin: 'Ți-a fost teamă să mergi la școală din cauza comportamentului unor colegi?',
    textFeminin: 'Ți-a fost teamă să mergi la școală din cauza comportamentului unor colegi?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'Rareori' },
      { value: 2, label: 'Uneori' },
      { value: 3, label: 'Des sau foarte des' }
    ]
  },
  {
    id: 5,
    textMasculin: 'Ai fost împins, lovit sau ți-au fost luate/distruse bunurile personale?',
    textFeminin: 'Ai fost împinsă, lovită sau ți-au fost luate/distruse bunurile personale?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'O dată' },
      { value: 2, label: 'De câteva ori' },
      { value: 3, label: 'Frecvent' }
    ]
  },
  {
    id: 6,
    textMasculin: 'S-au răspândit zvonuri false sau neplăcute despre tine?',
    textFeminin: 'S-au răspândit zvonuri false sau neplăcute despre tine?',
    options: [
      { value: 0, label: 'Niciodată' },
      { value: 1, label: 'O dată sau de două ori' },
      { value: 2, label: 'De câteva ori' },
      { value: 3, label: 'Frecvent' }
    ]
  },
  {
    id: 7,
    textMasculin: 'Cum te simți în general când ești la școală?',
    textFeminin: 'Cum te simți în general când ești la școală?',
    options: [
      { value: 0, label: 'Bine și în siguranță' },
      { value: 1, label: 'Destul de bine' },
      { value: 2, label: 'Anxios uneori' },
      { value: 3, label: 'Foarte anxios sau nesigur' }
    ]
  },
  {
    id: 8,
    textMasculin: 'Ai încercat să vorbești cu cineva despre aceste experiențe?',
    textFeminin: 'Ai încercat să vorbești cu cineva despre aceste experiențe?',
    options: [
      { value: 0, label: 'Da, și am primit ajutor' },
      { value: 1, label: 'Da, dar nu m-a ajutat prea mult' },
      { value: 2, label: 'Nu, dar aș vrea să vorbesc' },
      { value: 3, label: 'Nu, îmi e frică sau rușine' }
    ]
  }
];

const getResult = (score: number, isFemale: boolean): TestResult => {
  const genderSuffix = isFemale ? 'ă' : '';

  if (score <= 5) {
    return {
      score,
      level: 'low',
      title: 'Risc Scăzut',
      description: `Din răspunsurile tale, se pare că nu te confrunți cu situații frecvente de bullying. Asta e o veste bună! Continuă să fii atent${genderSuffix} la semnele de bullying și să susții colegii care ar putea avea nevoie de ajutor.`,
      recommendations: [
        'Continuă să fii un prieten bun pentru cei din jur',
        'Dacă observi pe cineva care trece prin bullying, oferă-i sprijin',
        'Informează-te despre bullying pentru a-l recunoaște',
        'Vorbește cu un adult dacă situația se schimbă'
      ]
    };
  } else if (score <= 12) {
    return {
      score,
      level: 'medium',
      title: 'Risc Moderat',
      description: 'Răspunsurile tale sugerează că ai experimentat unele situații neplăcute. Este important să nu ignori aceste experiențe și să cauți sprijin.',
      recommendations: [
        'Vorbește cu un adult de încredere (părinte, profesor, consilier)',
        'Nu te izola - stai aproape de prieteni',
        'Documentează incidentele (date, ce s-a întâmplat)',
        'Folosește chat-ul YouMatter pentru suport',
        'Nu răspunde agresiunii cu agresiune'
      ]
    };
  } else {
    return {
      score,
      level: 'high',
      title: 'Risc Ridicat',
      description: `Răspunsurile tale indică faptul că treci printr-o perioadă dificilă. Este foarte important să ceri ajutor. Nu ești singur${genderSuffix} și situația poate fi îmbunătățită cu sprijin adecvat.`,
      recommendations: [
        'Vorbește IMEDIAT cu un adult de încredere',
        'Contactează Telefonul Sufletului: 0800 801 200 (gratuit)',
        'Sau Telefonul Copilului: 116 111',
        'Folosește chat-ul YouMatter pentru suport imediat',
        `Nu încerca să rezolvi singur${genderSuffix} - cere ajutor`,
        'Păstrează dovezi ale incidentelor'
      ]
    };
  }
};

const Teste = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const { checkAndUnlockBadge } = useBadges();
  const { user } = useAuth();

  const isFemale = user?.gen === 'Fată';

  const getQuestionText = (question: Question) => {
    return isFemale ? question.textFeminin : question.textMasculin;
  };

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
      const finalResult = getResult(finalScore, isFemale);

      try {
        await testsAPI.save({
          testType: 'AUTO_EVALUARE',
          score: finalScore,
          result: {
            level: finalResult.level,
            title: finalResult.title,
            maxScore: questions.length * 3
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
  const result = getResult(totalScore, isFemale);
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Breadcrumbs
            items={[
              { label: 'Resurse', href: '/resurse' },
              { label: 'Teste', href: '/resurse' },
              { label: 'Test Auto-Evaluare' }
            ]}
          />

          {!testStarted ? (

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                <ClipboardCheck className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Test de Auto-Evaluare
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
                Acest test te ajută să înțelegi mai bine experiențele tale și să identifici dacă ai nevoie de sprijin.
              </p>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft mb-8 text-left">
                <div className="flex items-start gap-3 mb-4">
                  <Info className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Înainte de a începe</h3>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>• Testul conține {questions.length} întrebări simple</li>
                      <li>• Durează aproximativ 3-5 minute</li>
                      <li>• Răspunsurile tale sunt confidențiale</li>
                      <li>• Nu există răspunsuri „greșite"</li>
                      <li>• Fii {isFemale ? 'sinceră' : 'sincer'} pentru rezultate relevante</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => setTestStarted(true)}
                size="lg"
                className="px-8"
              >
                Începe Testul
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          ) : showResult ? (

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 ${
                result.level === 'low' ? 'bg-green-500/10' :
                result.level === 'medium' ? 'bg-amber-500/10' : 'bg-red-500/10'
              }`}>
                {result.level === 'low' ? (
                  <CheckCircle className="w-10 h-10 text-green-500" />
                ) : (
                  <AlertCircle className={`w-10 h-10 ${
                    result.level === 'medium' ? 'text-amber-500' : 'text-red-500'
                  }`} />
                )}
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                {result.title}
              </h2>
              <p className="text-muted-foreground mb-6">
                Scor: {result.score} din {questions.length * 3}
              </p>

              <div className={`rounded-2xl p-6 mb-6 ${
                result.level === 'low' ? 'bg-green-500/10 border border-green-500/20' :
                result.level === 'medium' ? 'bg-amber-500/10 border border-amber-500/20' :
                'bg-red-500/10 border border-red-500/20'
              }`}>
                <p className="text-foreground text-left">{result.description}</p>
              </div>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft text-left mb-8">
                <h3 className="font-semibold text-foreground mb-4">Recomandări pentru tine:</h3>
                <ul className="space-y-3">
                  {result.recommendations.map((rec, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-primary">{index + 1}</span>
                      </div>
                      <span className="text-muted-foreground">{rec}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {result.level === 'high' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6"
                >
                  <p className="text-foreground font-medium mb-2">Ai nevoie de ajutor imediat?</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a href="tel:0800801200" className="text-primary hover:underline font-semibold">
                      0800 801 200
                    </a>
                    <span className="text-muted-foreground">•</span>
                    <a href="tel:116111" className="text-primary hover:underline font-semibold">
                      116 111
                    </a>
                  </div>
                </motion.div>
              )}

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

              <NextResource currentPath="/teste" />
            </motion.div>
          ) : (

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              
              <div className="mb-8">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Întrebarea {currentQuestion + 1} din {questions.length}</span>
                  <span>{Math.round(progress)}% completat</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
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
                    {getQuestionText(questions[currentQuestion])}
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
                            ? 'border-primary bg-primary/5 text-foreground'
                            : 'border-border bg-background hover:border-primary/50 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            answers[currentQuestion] === option.value
                              ? 'border-primary bg-primary'
                              : 'border-muted-foreground'
                          }`}>
                            {answers[currentQuestion] === option.value && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-2 h-2 rounded-full bg-primary-foreground"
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
                <Button
                  onClick={prevQuestion}
                  variant="outline"
                  disabled={currentQuestion === 0}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Înapoi
                </Button>
                <Button
                  onClick={nextQuestion}
                  disabled={answers[currentQuestion] === undefined}
                >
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

export default Teste;
