import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, X, Trophy, Star, RefreshCw, Award } from 'lucide-react';
import { testsAPI } from '@/services/api';
import { toast } from 'sonner';

interface Question {
  question: string;
  type: 'true-false' | 'multiple';
  options?: string[];
  correctAnswer: number;
  explanation: string;
}

const questions: Question[] = [
  {
    question: 'Bullying-ul este doar atunci când cineva te lovește fizic.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Bullying-ul poate fi și verbal (insulte, porecle), social (excludere, zvonuri) sau online (cyberbullying).'
  },
  {
    question: 'Care dintre următoarele NU este o formă de bullying?',
    type: 'multiple',
    options: [
      'Răspândirea de zvonuri false',
      'O ceartă între prieteni care se rezolvă',
      'Excluderea sistematică dintr-un grup',
      'Mesaje agresive repetate online'
    ],
    correctAnswer: 1,
    explanation: 'O ceartă între prieteni care se rezolvă nu este bullying. Bullying-ul implică un comportament repetat și un dezechilibru de putere.'
  },
  {
    question: 'Victimele bullying-ului sunt de obicei responsabile pentru ce li se întâmplă.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Nicio victimă nu este responsabilă pentru bullying. Responsabilitatea aparține întotdeauna agresorului.'
  },
  {
    question: 'Cyberbullying-ul poate fi la fel de dăunător ca bullying-ul fizic.',
    type: 'true-false',
    correctAnswer: 0,
    explanation: 'Adevărat! Cyberbullying-ul poate cauza traume emoționale severe și nu are limite de timp sau spațiu.'
  },
  {
    question: 'Care este primul pas când ești victima bullying-ului?',
    type: 'multiple',
    options: [
      'Să te răzbuni pe agresor',
      'Să spui unui adult de încredere',
      'Să ignori complet situația',
      'Să te muți la altă școală'
    ],
    correctAnswer: 1,
    explanation: 'Să spui unui adult de încredere este primul și cel mai important pas. Adulții pot interveni și te pot proteja.'
  },
  {
    question: 'Martorii bullying-ului nu au nicio responsabilitate în situație.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Martorii au un rol important. Pot interveni, pot cere ajutor de la adulți sau pot susține victima.'
  },
  {
    question: 'Ce ar trebui să faci dacă primești mesaje agresive online?',
    type: 'multiple',
    options: [
      'Să răspunzi cu mesaje și mai agresive',
      'Să faci screenshot, să blochezi și să raportezi',
      'Să ștergi mesajele și să pretinzi că nu s-a întâmplat',
      'Să postezi public despre agresor'
    ],
    correctAnswer: 1,
    explanation: 'Documentează (screenshot), blochează agresorul și raportează platformei și unui adult. Nu răspunde agresiv!'
  },
  {
    question: 'Bullying-ul afectează doar victimele, nu și martorii.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Și martorii pot fi afectați emoțional. Pot dezvolta anxietate, vinovăție sau frică.'
  },
  {
    question: 'Care este diferența principală dintre bullying și un conflict normal?',
    type: 'multiple',
    options: [
      'Bullying-ul se întâmplă doar la școală',
      'Bullying-ul implică un dezechilibru de putere și comportament repetat',
      'Conflictele normale sunt mai grave',
      'Nu există nicio diferență'
    ],
    correctAnswer: 1,
    explanation: 'Bullying-ul implică un dezechilibru de putere (agresor mai puternic) și un comportament intenționat și repetat.'
  },
  {
    question: 'Dacă cineva face o glumă răutăcioasă o singură dată, este bullying.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Nu neapărat. Bullying-ul implică un comportament repetat. O singură glumă poate fi nepotrivită, dar nu e neapărat bullying.'
  },
  {
    question: 'Ce număr de telefon poți apela gratuit pentru ajutor în România?',
    type: 'multiple',
    options: [
      '112 - doar pentru urgențe',
      '116 111 - Telefonul Copilului',
      'Nu există astfel de servicii',
      'Doar poliția poate ajuta'
    ],
    correctAnswer: 1,
    explanation: '116 111 este Telefonul Copilului - gratuit, confidențial și disponibil 24/7 pentru orice problemă.'
  },
  {
    question: 'Băieții nu pot fi victime ale bullying-ului.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Oricine poate fi victimă a bullying-ului, indiferent de gen. Este important să recunoaștem și să ajutăm toți.'
  },
  {
    question: 'Ce este "bullying-ul social"?',
    type: 'multiple',
    options: [
      'Bullying pe rețelele sociale',
      'Excluderea, ignorarea și răspândirea de zvonuri',
      'Agresiunea fizică în grup',
      'Criticarea aspectului fizic'
    ],
    correctAnswer: 1,
    explanation: 'Bullying-ul social include excluderea din grup, ignorarea intenționată, răspândirea zvonurilor și manipularea prieteniilor.'
  },
  {
    question: 'Este ok să te aperi fizic dacă ești victima bullying-ului.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Nu este recomandat. Violența escaladează situația. Mai bine te îndepărtezi și ceri ajutor unui adult.'
  },
  {
    question: 'Care dintre următoarele NU este un semn că cineva e victimă de bullying?',
    type: 'multiple',
    options: [
      'Evită școala sau anumite locuri',
      'Are note mai bune ca înainte',
      'Pare trist sau retras',
      'Are bunuri deteriorate sau lipsă'
    ],
    correctAnswer: 1,
    explanation: 'Victimele bullying-ului adesea au note mai slabe, nu mai bune. Ceilalți sunt semne comune de bullying.'
  },
  {
    question: 'Agresorii sunt de obicei foarte încrezători în ei.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Mulți agresori au probleme de stimă de sine și agresează pentru a se simți puternici sau pentru a ascunde propriile insecurități.'
  },
  {
    question: 'Cum poți ajuta un prieten care e victima bullying-ului?',
    type: 'multiple',
    options: [
      'Îl sfătuiești să se răzbune',
      'Îl asculți, îl susții și îl încurajezi să vorbească cu un adult',
      'Îl ignori ca să nu devii și tu țintă',
      'Postezi despre situație pe social media'
    ],
    correctAnswer: 1,
    explanation: 'Cel mai bun lucru e să asculți, să arăți că îți pasă și să încurajezi prietenul să ceară ajutor de la un adult.'
  },
  {
    question: 'Bullying-ul poate avea efecte pe termen lung asupra sănătății mentale.',
    type: 'true-false',
    correctAnswer: 0,
    explanation: 'Adevărat! Bullying-ul poate cauza anxietate, depresie, scăderea stimei de sine și alte probleme care persistă ani de zile.'
  },
  {
    question: 'Ce înseamnă "dezechilibru de putere" în contextul bullying-ului?',
    type: 'multiple',
    options: [
      'Agresorul e mai mare fizic',
      'Agresorul are un avantaj (fizic, social, numeric) asupra victimei',
      'Victima nu știe să se bată',
      'Profesorii sunt de partea agresorului'
    ],
    correctAnswer: 1,
    explanation: 'Dezechilibrul de putere poate fi fizic, social (mai popular), numeric (grup vs individ) sau informațional (cunoaște secrete).'
  },
  {
    question: 'Dacă ignori bullying-ul, va dispărea de la sine.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Fals! Ignorarea rar funcționează. Agresorii pot escalada comportamentul. E important să ceri ajutor.'
  },
  {
    question: 'Care platformă de social media NU are opțiune de raportare a hărțuirii?',
    type: 'multiple',
    options: [
      'Instagram',
      'TikTok',
      'Toate platformele majore au opțiuni de raportare',
      'WhatsApp'
    ],
    correctAnswer: 2,
    explanation: 'Toate platformele majore (Instagram, TikTok, Facebook, WhatsApp, YouTube) au opțiuni de raportare. Folosește-le!'
  },
  {
    question: 'Bullying-ul este ilegal în România.',
    type: 'true-false',
    correctAnswer: 0,
    explanation: 'Adevărat! Legea anti-bullying din România (Legea 221/2019) definește și sancționează violența psihologică în școli.'
  },
  {
    question: 'Ce ar trebui să faci dacă vezi pe cineva agresat online?',
    type: 'multiple',
    options: [
      'Distribui postarea pentru a arăta tuturor ce se întâmplă',
      'Raportezi conținutul și contactezi victima privat să o susții',
      'Comentezi în apărarea victimei public',
      'Nu faci nimic, nu e problema ta'
    ],
    correctAnswer: 1,
    explanation: 'Raportează conținutul platformei și contactează victima privat. Comentariile publice pot escalada situația.'
  },
  {
    question: 'Copiii care sunt agresați la școală devin adesea agresori mai târziu.',
    type: 'true-false',
    correctAnswer: 1,
    explanation: 'Nu neapărat. Cu sprijin adecvat, victimele pot depăși experiența. Există și "bully-victims" care sunt și agresori și victime.'
  },
  {
    question: 'Care dintre următoarele este un comportament de "bystander" pozitiv?',
    type: 'multiple',
    options: [
      'Să filmezi incidentul',
      'Să râzi împreună cu agresorul',
      'Să intervii sau să chemi un adult',
      'Să pleci din zonă fără să faci nimic'
    ],
    correctAnswer: 2,
    explanation: 'A interveni în siguranță sau a chema un adult sunt comportamente pozitive. Martorii activi pot opri bullying-ul.'
  }
];

const badges = [
  { name: 'Începător', minScore: 0, icon: Star, color: 'text-gray-400' },
  { name: 'Cunoscător', minScore: 13, icon: Award, color: 'text-blue-500' },
  { name: 'Expert', minScore: 19, icon: Trophy, color: 'text-yellow-500' },
  { name: 'Campion Anti-Bullying', minScore: 23, icon: Trophy, color: 'text-purple-500' }
];

function KnowledgeQuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const question = questions[currentQuestion];

  const handleAnswer = (answerIndex: number) => {
    if (showFeedback) return;

    setSelectedAnswer(answerIndex);
    setShowFeedback(true);

    const isCorrect = answerIndex === question.correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setAnswers(prev => [...prev, isCorrect]);
  };

  const nextQuestion = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setIsComplete(true);

      try {
        await testsAPI.save({
          testType: 'QUIZ_EDUCATIONAL',
          score: score,
          result: {
            totalQuestions: questions.length,
            correctAnswers: score,
            percentage: Math.round((score / questions.length) * 100)
          },
          answers: answers
        });
        toast.success('Rezultatul quiz-ului a fost salvat!');
      } catch (error) {
        console.error('Failed to save quiz result:', error);
      }
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setScore(0);
    setIsComplete(false);
    setAnswers([]);
  };

  const getBadge = () => {
    return [...badges].reverse().find(b => score >= b.minScore) || badges[0];
  };

  if (isComplete) {
    const badge = getBadge();
    const percentage = Math.round((score / questions.length) * 100);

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
                {percentage >= 75 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{
                          y: -20,
                          x: Math.random() * 100 - 50,
                          opacity: 1
                        }}
                        animate={{
                          y: 400,
                          opacity: 0,
                          rotate: Math.random() * 360
                        }}
                        transition={{
                          duration: 2 + Math.random(),
                          delay: Math.random() * 0.5
                        }}
                        className="absolute text-2xl"
                        style={{ left: `${Math.random() * 100}%` }}
                      >
                        {['ðŸŽ‰', 'â­', 'ðŸ†', 'âœ¨'][Math.floor(Math.random() * 4)]}
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="mb-6"
                >
                  <badge.icon className={`h-20 w-20 mx-auto ${badge.color}`} />
                </motion.div>

                <h1 className="text-2xl font-bold text-foreground mb-2">
                  Quiz Completat!
                </h1>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="inline-block px-4 py-2 rounded-full bg-primary/10 mb-4"
                >
                  <span className={`font-bold ${badge.color}`}>
                    ðŸ… {badge.name}
                  </span>
                </motion.div>

                <div className="my-6">
                  <div className="text-5xl font-bold text-primary mb-2">
                    {score}/{questions.length}
                  </div>
                  <p className="text-muted-foreground">răspunsuri corecte ({percentage}%)</p>
                </div>

                <Progress value={percentage} className="h-4 mb-6" />

                
                <div className="flex justify-center gap-1 mb-6 flex-wrap">
                  {answers.map((correct, index) => (
                    <div
                      key={index}
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        correct ? 'bg-green-500' : 'bg-red-500'
                      } text-white text-sm font-bold`}
                    >
                      {correct ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                    </div>
                  ))}
                </div>

                <p className="text-muted-foreground mb-6">
                  {percentage >= 90
                    ? 'Excelent! Ești un adevărat expert în prevenirea bullying-ului!'
                    : percentage >= 75
                    ? 'Foarte bine! Ai cunoștințe solide despre bullying.'
                    : percentage >= 50
                    ? 'Bine! Mai citește despre bullying pentru a învăța mai mult.'
                    : 'Continuă să înveți! Citește resursele noastre despre bullying.'}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={resetQuiz} variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Încearcă din nou
                  </Button>
                  <Link to="/about-bullying">
                    <Button>
                      Citește mai mult <ArrowRight className="h-4 w-4 ml-2" />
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
              Quiz: Cât de Mult Știi despre Bullying?
            </h1>
            <p className="text-muted-foreground text-center">
              Testează-ți cunoștințele și câștigă badge-uri!
            </p>
          </motion.div>

          
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">
                Întrebarea {currentQuestion + 1} din {questions.length}
              </span>
              <span className="text-primary font-bold">
                Scor: {score} puncte
              </span>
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
                <CardContent className="p-6">
                  <p className="text-lg font-medium text-foreground">
                    {question.question}
                  </p>
                </CardContent>
              </Card>

              
              <div className="space-y-3">
                {question.type === 'true-false' ? (
                  <>
                    {['Adevărat', 'Fals'].map((option, index) => (
                      <motion.button
                        key={index}
                        whileHover={!showFeedback ? { scale: 1.02 } : {}}
                        whileTap={!showFeedback ? { scale: 0.98 } : {}}
                        onClick={() => handleAnswer(index)}
                        disabled={showFeedback}
                        className={`w-full p-4 rounded-lg text-left transition-all border-2 flex items-center gap-3 ${
                          showFeedback
                            ? index === question.correctAnswer
                              ? 'bg-green-100 dark:bg-green-900/30 border-green-500'
                              : selectedAnswer === index
                              ? 'bg-red-100 dark:bg-red-900/30 border-red-500'
                              : 'bg-card border-border opacity-50'
                            : 'bg-card border-border hover:border-primary/50'
                        }`}
                      >
                        <span className={`text-2xl ${index === 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {index === 0 ? <Check className="h-6 w-6" /> : <X className="h-6 w-6" />}
                        </span>
                        <span className="text-foreground font-medium">{option}</span>
                      </motion.button>
                    ))}
                  </>
                ) : (
                  question.options?.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={!showFeedback ? { scale: 1.02 } : {}}
                      whileTap={!showFeedback ? { scale: 0.98 } : {}}
                      onClick={() => handleAnswer(index)}
                      disabled={showFeedback}
                      className={`w-full p-4 rounded-lg text-left transition-all border-2 ${
                        showFeedback
                          ? index === question.correctAnswer
                            ? 'bg-green-100 dark:bg-green-900/30 border-green-500'
                            : selectedAnswer === index
                            ? 'bg-red-100 dark:bg-red-900/30 border-red-500'
                            : 'bg-card border-border opacity-50'
                          : 'bg-card border-border hover:border-primary/50'
                      }`}
                    >
                      <span className="text-foreground">{option}</span>
                    </motion.button>
                  ))
                )}
              </div>

              
              {showFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4"
                >
                  <Card className={`p-4 ${
                    selectedAnswer === question.correctAnswer
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                      : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  }`}>
                    <div className="flex items-start gap-3">
                      {selectedAnswer === question.correctAnswer ? (
                        <Check className="h-6 w-6 text-green-500 flex-shrink-0" />
                      ) : (
                        <X className="h-6 w-6 text-red-500 flex-shrink-0" />
                      )}
                      <div>
                        <p className={`font-semibold ${
                          selectedAnswer === question.correctAnswer
                            ? 'text-green-700 dark:text-green-300'
                            : 'text-red-700 dark:text-red-300'
                        }`}>
                          {selectedAnswer === question.correctAnswer ? 'Corect!' : 'Greșit!'}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Button onClick={nextQuestion} className="w-full mt-4" size="lg">
                    {currentQuestion < questions.length - 1 ? (
                      <>
                        Următoarea întrebare <ArrowRight className="h-4 w-4 ml-2" />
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

export default function KnowledgeQuiz() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <KnowledgeQuizPage />
    </ProtectedRoute>
  );
}
