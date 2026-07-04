import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Heart, Trophy, RefreshCw } from 'lucide-react';
import { useBadges } from '@/components/wellbeing/BadgeSystem';
import { testsAPI } from '@/services/api';
import { toast } from 'sonner';

const scenarios = [
  {
    situation: 'Un coleg nou vine în clasă și stă singur la masă la prânz. Nimeni nu vorbește cu el.',
    options: [
      { text: 'Merg la el și îl invit să stea cu mine și prietenii mei', points: 3, feedback: 'Excelent! Asta arată empatie și curaj. Un gest mic poate face o diferență mare pentru cineva nou.' },
      { text: 'Îi zâmbesc din depărtare dar nu fac nimic altceva', points: 1, feedback: 'E un început, dar un zâmbet nu înlocuiește o conversație. Data viitoare, încearcă să faci un pas în plus.' },
      { text: 'Nu e treaba mea, sigur își va face prieteni', points: 0, feedback: 'Primele zile într-un loc nou sunt grele. Toți avem nevoie de puțin ajutor uneori.' },
      { text: 'Îl ignor, probabil e ciudat dacă stă singur', points: 0, feedback: 'A judeca pe cineva fără să-l cunoști nu e corect. Poate e doar timid sau nervos.' }
    ]
  },
  {
    situation: 'O prietenă pare tristă în ultima vreme și nu mai vrea să iasă cu grupul.',
    options: [
      { text: 'O întreb în particular dacă e bine și îi spun că sunt aici pentru ea', points: 3, feedback: 'Perfect! A arăta că îți pasă și a oferi sprijin fără presiune este exact ce are nevoie.' },
      { text: 'O las în pace, probabil vrea să fie singură', points: 1, feedback: 'Uneori oamenii au nevoie de spațiu, dar e important să știe că ești acolo pentru ei.' },
      { text: 'Vorbesc cu alții despre ea și încerc să aflu ce s-a întâmplat', points: 0, feedback: 'Vorbitul la spate nu ajută. E mai bine să întrebi direct, cu respect.' },
      { text: 'Nu mă interesează, fiecare cu problemele lui', points: 0, feedback: 'Prietenia înseamnă să fii acolo în momentele grele, nu doar când e distractiv.' }
    ]
  },
  {
    situation: 'Vezi un coleg mai mic care e tachinat de niște elevi mai mari în curtea școlii.',
    options: [
      { text: 'Intervin calm și întreb dacă e totul ok, apoi rămân până situația se calmează', points: 3, feedback: 'Bravo! Intervenția calmă și prezența ta pot opri situația fără violență.' },
      { text: 'Caut imediat un profesor sau adult', points: 2, feedback: 'Bună alegere! Uneori e mai sigur să chemi ajutor profesionist.' },
      { text: 'Stau și mă uit, nu e problema mea', points: 0, feedback: 'Martorii care nu fac nimic contribuie indirect la bullying. Poți face diferența.' },
      { text: 'Filmez cu telefonul să am dovezi', points: 0, feedback: 'Filmarea fără a ajuta poate fi umilitoare pentru victimă. Mai bine acționezi.' }
    ]
  },
  {
    situation: 'Un coleg primește o notă proastă și alții râd de el.',
    options: [
      { text: 'Îi spun după oră că și eu am avut note proaste și că se poate remedia', points: 3, feedback: 'Excelent! Normalizarea eșecului și oferirea speranței ajută enorm.' },
      { text: 'Nu râd, dar nici nu zic nimic', points: 1, feedback: 'E bine că nu participi la râs, dar un cuvânt de încurajare ar fi și mai bun.' },
      { text: 'Râd și eu ca să nu fiu diferit de ceilalți', points: 0, feedback: 'A face pe cineva să se simtă rău ca să te integrezi nu e ok. Fii tu însuți.' },
      { text: 'Îi zic că trebuia să învețe mai mult', points: 0, feedback: 'Critica în momentele grele nu ajută. Toți greșim uneori.' }
    ]
  },
  {
    situation: 'Un prieten îți spune că e foarte stresat din cauza problemelor de acasă.',
    options: [
      { text: 'Ascult cu atenție și îl întreb cum pot să-l ajut', points: 3, feedback: 'Perfect! Ascultarea activă și oferirea de sprijin sunt cele mai importante.' },
      { text: 'Îi spun că și eu am probleme și schimb subiectul', points: 0, feedback: 'Minimalizarea problemelor altora nu ajută. Uneori trebuie doar să asculți.' },
      { text: 'Îi dau sfaturi imediat cum să-și rezolve problemele', points: 1, feedback: 'Sfaturile pot ajuta, dar uneori oamenii vor doar să fie ascultați.' },
      { text: 'Îi spun să nu mai fie stresat, nu e mare lucru', points: 0, feedback: 'A minimiza emoțiile cuiva nu ajută. Stresul lui este real pentru el.' }
    ]
  },
  {
    situation: 'Un coleg cu dizabilități are nevoie de ajutor să care cărțile la clasă.',
    options: [
      { text: 'Mă ofer imediat să-l ajut fără să fac mare caz', points: 3, feedback: 'Excelent! Ajutorul discret și natural este cel mai respectuos.' },
      { text: 'Îl ajut, dar îi spun că ar trebui să-și găsească o soluție', points: 0, feedback: 'Ajutorul cu reproș nu este ajutor adevărat. Fii generos fără condiții.' },
      { text: 'Las pe altcineva să-l ajute, nu e responsabilitatea mea', points: 0, feedback: 'Toți suntem responsabili să ne ajutăm unii pe alții în comunitate.' },
      { text: 'Îl ajut și îi spun că poate cere ajutor oricând', points: 3, feedback: 'Perfect! Îl faci să se simtă confortabil să ceară ajutor în viitor.' }
    ]
  },
  {
    situation: 'Un coleg din alt grup etnic e exclus de la un joc de echipă.',
    options: [
      { text: 'Spun că toți ar trebui să poată juca și îl invit în echipa mea', points: 3, feedback: 'Bravo! A lua atitudine împotriva discriminării e important și curajos.' },
      { text: 'Nu zic nimic, dar mă simt prost', points: 1, feedback: 'E bine că recunoști că nu e ok, dar tăcerea poate fi interpretată ca acceptare.' },
      { text: 'Sunt de acord cu ceilalți pentru că nu vreau să fiu diferit', points: 0, feedback: 'Discriminarea nu devine ok doar pentru că alții o fac. Fii lider, nu următor.' },
      { text: 'Mă retrag din joc în semn de protest', points: 2, feedback: 'Gestul arată că nu ești de acord, dar e mai eficient să încerci să schimbi situația.' }
    ]
  },
  {
    situation: 'Vezi un mesaj negativ despre un coleg într-un grup de chat.',
    options: [
      { text: 'Spun în grup că nu e ok și propun să vorbim despre altceva', points: 3, feedback: 'Excelent! A lua atitudine în public împotriva bullying-ului online e important.' },
      { text: 'Îi trimit mesaj privat colegului să-l avertizez', points: 2, feedback: 'Bine că îl informezi, dar e important și să iei atitudine în grup.' },
      { text: 'Ignor mesajul și continui să citesc', points: 0, feedback: 'Tăcerea în fața bullying-ului online îl încurajează să continue.' },
      { text: 'Pun și eu un emoji sau comentariu pentru că e amuzant', points: 0, feedback: 'Participarea la cyberbullying, chiar și cu un emoji, e dăunătoare.' }
    ]
  }
];

function EmpathyTestPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const { checkAndUnlockBadge } = useBadges();

  useEffect(() => {
    if (isComplete) {
      checkAndUnlockBadge('first_test');

      const saveResult = async () => {
        try {
          const maxScore = scenarios.length * 3;
          await testsAPI.save({
            testType: 'EMPATIE',
            score: score,
            result: {
              maxScore,
              percentage: Math.round((score / maxScore) * 100)
            },
            answers: answers
          });
          toast.success('Rezultatul testului a fost salvat!');
        } catch (error) {
          console.error('Failed to save test result:', error);
        }
      };
      saveResult();
    }
  }, [isComplete, checkAndUnlockBadge, score, answers]);

  const progress = ((currentQuestion + 1) / scenarios.length) * 100;

  const handleOptionSelect = (index: number) => {
    if (showFeedback) return;
    setSelectedOption(index);
    setShowFeedback(true);
    setScore(prev => prev + scenarios[currentQuestion].options[index].points);
    setAnswers(prev => [...prev, index]);
  };

  const nextQuestion = () => {
    if (currentQuestion < scenarios.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      setIsComplete(true);
    }
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
    setIsComplete(false);
    setAnswers([]);
  };

  const maxScore = scenarios.length * 3;
  const percentage = Math.round((score / maxScore) * 100);

  const getResultMessage = () => {
    if (percentage >= 80) {
      return {
        title: 'Nivel Foarte Înalt de Empatie! 🌟',
        message: 'Ești o persoană foarte empatică! Înțelegi sentimentele altora și acționezi pentru a-i ajuta. Continuă să fii un exemplu pozitiv!',
        color: 'text-green-500'
      };
    } else if (percentage >= 60) {
      return {
        title: 'Nivel Bun de Empatie! 👍',
        message: 'Ai o empatie bine dezvoltată. Uneori mai poți face un pas în plus pentru a ajuta pe cei din jur.',
        color: 'text-blue-500'
      };
    } else if (percentage >= 40) {
      return {
        title: 'Empatie în Dezvoltare 🌱',
        message: 'Ai potențial să fii mai empatic. Încearcă să te pui mai des în locul celorlalți și să acționezi când vezi pe cineva în dificultate.',
        color: 'text-yellow-500'
      };
    } else {
      return {
        title: 'Hai să Dezvoltăm Empatia 💪',
        message: 'Empatia se poate învăța! Începe prin a asculta mai mult și a încerca să înțelegi cum se simt cei din jurul tău.',
        color: 'text-orange-500'
      };
    }
  };

  if (isComplete) {
    const result = getResultMessage();

    return (
      <Layout>
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 py-8 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <Card className="p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="mb-6"
                >
                  <Trophy className={`h-20 w-20 mx-auto ${result.color}`} />
                </motion.div>

                <h1 className="text-2xl font-bold text-foreground mb-2">
                  {result.title}
                </h1>

                <div className="my-6">
                  <div className="text-5xl font-bold text-primary mb-2">
                    {score}/{maxScore}
                  </div>
                  <p className="text-muted-foreground">Scor de empatie: {percentage}%</p>
                </div>

                <Progress value={percentage} className="h-4 mb-6" />

                <p className="text-muted-foreground mb-8">
                  {result.message}
                </p>

                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">Cum să-ți dezvolți empatia:</h3>
                  <ul className="text-left text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <Heart className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      Ascultă activ când cineva îți vorbește
                    </li>
                    <li className="flex items-start gap-2">
                      <Heart className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      Întreabă-te "Cum m-aș simți eu în locul lui?"
                    </li>
                    <li className="flex items-start gap-2">
                      <Heart className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      Acționează când vezi pe cineva în dificultate
                    </li>
                    <li className="flex items-start gap-2">
                      <Heart className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      Fii deschis să înțelegi perspective diferite
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
                  <Button onClick={resetTest} variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refă testul
                  </Button>
                  <Link to="/teste">
                    <Button>
                      Alte teste <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </Layout>
    );
  }

  const currentScenario = scenarios[currentQuestion];

  if (!currentScenario) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p>Se încarcă...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">
              Test de Empatie
            </h1>
            <p className="text-muted-foreground text-center">
              Descoperă cât de empatic ești în diferite situații
            </p>
          </motion.div>

          
          <div className="mb-6">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Scenariul {currentQuestion + 1} din {scenarios.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">
                    <span className="text-primary">Scenariul {currentQuestion + 1}:</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground bg-primary/5 p-4 rounded-lg">
                    {currentScenario.situation}
                  </p>
                </CardContent>
              </Card>

              
              <div className="space-y-3">
                {currentScenario.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={!showFeedback ? { scale: 1.02 } : {}}
                    whileTap={!showFeedback ? { scale: 0.98 } : {}}
                    onClick={() => handleOptionSelect(index)}
                    disabled={showFeedback}
                    className={`w-full p-4 rounded-lg text-left transition-all border-2 ${
                      selectedOption === index
                        ? option.points === 3
                          ? 'bg-green-100 dark:bg-green-900/30 border-green-500'
                          : option.points === 2
                          ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-500'
                          : option.points === 1
                          ? 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-500'
                          : 'bg-red-100 dark:bg-red-900/30 border-red-500'
                        : 'bg-card border-border hover:border-primary/50'
                    } ${showFeedback && selectedOption !== index ? 'opacity-50' : ''}`}
                  >
                    <p className="text-foreground">{option.text}</p>
                    {showFeedback && selectedOption === index && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 pt-3 border-t border-current/20"
                      >
                        <p className={`text-sm ${
                          option.points === 3 ? 'text-green-600 dark:text-green-400' :
                          option.points === 2 ? 'text-blue-600 dark:text-blue-400' :
                          option.points === 1 ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-red-600 dark:text-red-400'
                        }`}>
                          <strong>+{option.points} puncte:</strong> {option.feedback}
                        </p>
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>

              
              {showFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6"
                >
                  <Button onClick={nextQuestion} className="w-full" size="lg">
                    {currentQuestion < scenarios.length - 1 ? (
                      <>
                        Următorul scenariu <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Vezi rezultatele <Trophy className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

export default function EmpathyTest() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <EmpathyTestPage />
    </ProtectedRoute>
  );
}
