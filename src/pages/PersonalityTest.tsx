import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ChevronRight, ChevronLeft, RotateCcw, Shield, Zap, Heart, Brain, Sparkles, Star, Crown } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Breadcrumbs, NextResource } from '@/components/navigation';
import { useBadges } from '@/components/wellbeing/BadgeSystem';
import { useAuth } from '@/contexts/AuthContext';
import { testsAPI } from '@/services/api';
import { toast } from 'sonner';

interface Question {
  id: number;
  scenarioMasculin: string;
  scenarioFeminin: string;
  options: { value: string; label: string; descriptionMasculin: string; descriptionFeminin: string }[];
}

interface PersonalityResult {
  type: 'assertive' | 'diplomatic' | 'empathetic' | 'analytical';
  titleMasculin: string;
  titleFeminin: string;
  descriptionMasculin: string;
  descriptionFeminin: string;
  icon: typeof Shield;
  color: string;
  strengthsMasculin: string[];
  strengthsFeminin: string[];
  tipsMasculin: string[];
  tipsFeminin: string[];
  empoweringMasculin: string;
  empoweringFeminin: string;
}

const questions: Question[] = [
  {
    id: 1,
    scenarioMasculin: 'Un coleg te acuză pe nedrept în fața clasei că ai copiat la test. Cum reacționezi?',
    scenarioFeminin: 'O colegă te acuză pe nedrept în fața clasei că ai copiat la test. Cum reacționezi?',
    options: [
      { value: 'assertive', label: 'Mă apăr direct', descriptionMasculin: 'Spun clar și ferm că nu e adevărat și cer dovezi', descriptionFeminin: 'Spun clar și ferm că nu e adevărat și cer dovezi' },
      { value: 'diplomatic', label: 'Încerc să rezolv calm', descriptionMasculin: 'Propun să discutăm cu profesorul pentru a clarifica', descriptionFeminin: 'Propun să discutăm cu profesorul pentru a clarifica' },
      { value: 'empathetic', label: 'Încerc să înțeleg', descriptionMasculin: 'Mă gândesc de ce ar crede asta și încerc să vorbesc cu el', descriptionFeminin: 'Mă gândesc de ce ar crede asta și încerc să vorbesc cu ea' },
      { value: 'analytical', label: 'Analizez situația', descriptionMasculin: 'Adun informații și dovezi înainte de a răspunde', descriptionFeminin: 'Adun informații și dovezi înainte de a răspunde' }
    ]
  },
  {
    id: 2,
    scenarioMasculin: 'Observi că un prieten bun este trist de câteva zile, dar nu vrea să vorbească. Ce faci?',
    scenarioFeminin: 'Observi că o prietenă bună este tristă de câteva zile, dar nu vrea să vorbească. Ce faci?',
    options: [
      { value: 'assertive', label: 'Insist să vorbească', descriptionMasculin: 'Îi spun direct că sunt îngrijorat și vreau să ajut', descriptionFeminin: 'Îi spun direct că sunt îngrijorată și vreau să ajut' },
      { value: 'diplomatic', label: 'Îi dau spațiu', descriptionMasculin: 'Îi spun că sunt aici când e gata, fără presiune', descriptionFeminin: 'Îi spun că sunt aici când e gata, fără presiune' },
      { value: 'empathetic', label: 'Stau aproape', descriptionMasculin: 'Petrec timp cu el fără să-l forțez să vorbească', descriptionFeminin: 'Petrec timp cu ea fără să o forțez să vorbească' },
      { value: 'analytical', label: 'Observ și aștept', descriptionMasculin: 'Încerc să înțeleg ce s-a schimbat în viața lui', descriptionFeminin: 'Încerc să înțeleg ce s-a schimbat în viața ei' }
    ]
  },
  {
    id: 3,
    scenarioMasculin: 'În timpul unui proiect de grup, un coleg nu își face partea. Cum gestionezi?',
    scenarioFeminin: 'În timpul unui proiect de grup, o colegă nu își face partea. Cum gestionezi?',
    options: [
      { value: 'assertive', label: 'Îi spun direct', descriptionMasculin: 'Îl confrunt și îi cer să-și facă treaba', descriptionFeminin: 'O confrunt și îi cer să-și facă treaba' },
      { value: 'diplomatic', label: 'Organizez o discuție', descriptionMasculin: 'Propun o întâlnire de grup pentru redistribuire', descriptionFeminin: 'Propun o întâlnire de grup pentru redistribuire' },
      { value: 'empathetic', label: 'Încerc să ajut', descriptionMasculin: 'Întreb dacă are probleme și cum pot ajuta', descriptionFeminin: 'Întreb dacă are probleme și cum pot ajuta' },
      { value: 'analytical', label: 'Documentez situația', descriptionMasculin: 'Notez ce face fiecare și vorbesc cu profesorul dacă e nevoie', descriptionFeminin: 'Notez ce face fiecare și vorbesc cu profesorul dacă e nevoie' }
    ]
  },
  {
    id: 4,
    scenarioMasculin: 'Cineva răspândește un zvon fals despre tine pe social media. Cum reacționezi?',
    scenarioFeminin: 'Cineva răspândește un zvon fals despre tine pe social media. Cum reacționezi?',
    options: [
      { value: 'assertive', label: 'Răspund public', descriptionMasculin: 'Postez clarificarea mea pentru toți să vadă', descriptionFeminin: 'Postez clarificarea mea pentru toți să vadă' },
      { value: 'diplomatic', label: 'Vorbesc cu persoana', descriptionMasculin: 'Încerc să rezolv privat, apoi public dacă e nevoie', descriptionFeminin: 'Încerc să rezolv privat, apoi public dacă e nevoie' },
      { value: 'empathetic', label: 'Încerc să înțeleg de ce', descriptionMasculin: 'Mă gândesc ce l-a determinat și dacă pot rezolva cauza', descriptionFeminin: 'Mă gândesc ce a determinat-o și dacă pot rezolva cauza' },
      { value: 'analytical', label: 'Strâng dovezi', descriptionMasculin: 'Fac screenshot-uri și vorbesc cu un adult', descriptionFeminin: 'Fac screenshot-uri și vorbesc cu un adult' }
    ]
  },
  {
    id: 5,
    scenarioMasculin: 'Vezi pe cineva hărțuit în curtea școlii. Ce faci?',
    scenarioFeminin: 'Vezi pe cineva hărțuită în curtea școlii. Ce faci?',
    options: [
      { value: 'assertive', label: 'Intervin direct', descriptionMasculin: 'Mă duc și le spun agresorilor să se oprească', descriptionFeminin: 'Mă duc și le spun agresorilor să se oprească' },
      { value: 'diplomatic', label: 'Chem ajutor', descriptionMasculin: 'Caut rapid un adult sau profesor', descriptionFeminin: 'Caut rapid un adult sau profesor' },
      { value: 'empathetic', label: 'Ajut victima', descriptionMasculin: 'Mă duc la victimă și o scot din situație', descriptionFeminin: 'Mă duc la victimă și o scot din situație' },
      { value: 'analytical', label: 'Evaluez și acționez', descriptionMasculin: 'Analizez rapid situația pentru cea mai sigură intervenție', descriptionFeminin: 'Analizez rapid situația pentru cea mai sigură intervenție' }
    ]
  },
  {
    id: 6,
    scenarioMasculin: 'Ai greșit și ai rănit fără intenție sentimentele unui prieten. Ce faci?',
    scenarioFeminin: 'Ai greșit și ai rănit fără intenție sentimentele unei prietene. Ce faci?',
    options: [
      { value: 'assertive', label: 'Îmi cer scuze direct', descriptionMasculin: 'Merg la el imediat și îmi asum greșeala', descriptionFeminin: 'Merg la ea imediat și îmi asum greșeala' },
      { value: 'diplomatic', label: 'Aleg momentul potrivit', descriptionMasculin: 'Aștept să se calmeze, apoi vorbim', descriptionFeminin: 'Aștept să se calmeze, apoi vorbim' },
      { value: 'empathetic', label: 'Mă pun în locul lui/ei', descriptionMasculin: 'Încerc să înțeleg cum s-a simțit și îmi cer scuze sincer', descriptionFeminin: 'Încerc să înțeleg cum s-a simțit și îmi cer scuze sincer' },
      { value: 'analytical', label: 'Reflectez la ce s-a întâmplat', descriptionMasculin: 'Analizez situația pentru a nu repeta greșeala', descriptionFeminin: 'Analizez situația pentru a nu repeta greșeala' }
    ]
  },
  {
    id: 7,
    scenarioMasculin: 'Un coleg nou pare izolat și nu cunoaște pe nimeni. Cum reacționezi?',
    scenarioFeminin: 'O colegă nouă pare izolată și nu cunoaște pe nimeni. Cum reacționezi?',
    options: [
      { value: 'assertive', label: 'Mă prezint direct', descriptionMasculin: 'Merg la el și îl invit să stea cu noi', descriptionFeminin: 'Merg la ea și o invit să stea cu noi' },
      { value: 'diplomatic', label: 'Creez oportunități', descriptionMasculin: 'Îl includ natural în conversații și activități', descriptionFeminin: 'O includ natural în conversații și activități' },
      { value: 'empathetic', label: 'Îi ofer prietenie', descriptionMasculin: 'Mă apropii treptat și îi arăt că poate conta pe mine', descriptionFeminin: 'Mă apropii treptat și îi arăt că poate conta pe mine' },
      { value: 'analytical', label: 'Observ ce-i place', descriptionMasculin: 'Aflu interesele lui pentru a găsi puncte comune', descriptionFeminin: 'Aflu interesele ei pentru a găsi puncte comune' }
    ]
  },
  {
    id: 8,
    scenarioMasculin: 'Ești într-o dispută între doi prieteni care te pun să alegi o parte. Ce faci?',
    scenarioFeminin: 'Ești într-o dispută între două prietene care te pun să alegi o parte. Ce faci?',
    options: [
      { value: 'assertive', label: 'Refuz să aleg', descriptionMasculin: 'Le spun clar că nu voi alege și vreau să rămân prieten cu ambii', descriptionFeminin: 'Le spun clar că nu voi alege și vreau să rămân prietenă cu amândouă' },
      { value: 'diplomatic', label: 'Încerc să mediez', descriptionMasculin: 'Propun să discutăm toți trei pentru a rezolva conflictul', descriptionFeminin: 'Propun să discutăm toate trei pentru a rezolva conflictul' },
      { value: 'empathetic', label: 'Ascult ambele părți', descriptionMasculin: 'Încerc să înțeleg perspectiva fiecăruia', descriptionFeminin: 'Încerc să înțeleg perspectiva fiecăreia' },
      { value: 'analytical', label: 'Stau neutru', descriptionMasculin: 'Analizez situația obiectiv fără să mă implic emoțional', descriptionFeminin: 'Analizez situația obiectiv fără să mă implic emoțional' }
    ]
  }
];

const personalityResults: Record<string, PersonalityResult> = {
  assertive: {
    type: 'assertive',
    titleMasculin: 'Leul Curajos',
    titleFeminin: 'Leoaica Curajoasă',
    descriptionMasculin: 'Ești un băiat direct și curajos, care nu se teme să-și exprime opiniile și să acționeze. Ai puterea de a te apăra pe tine și pe alții în situații dificile. Aceasta nu e slăbiciune - e forță!',
    descriptionFeminin: 'Ești o fată directă și curajoasă, care nu se teme să-și exprime opiniile și să acționeze. Ai puterea de a te apăra pe tine și pe alții în situații dificile. Aceasta nu e agresivitate - e încredere!',
    icon: Zap,
    color: 'amber',
    strengthsMasculin: [
      'Curaj în situații dificile',
      'Comunicare directă și clară',
      'Capacitate de a lua decizii rapide',
      'Leadership natural'
    ],
    strengthsFeminin: [
      'Curaj în situații dificile',
      'Comunicare directă și clară',
      'Capacitate de a lua decizii rapide',
      'Leadership natural'
    ],
    tipsMasculin: [
      'Curajul tău e superputerea ta - folosește-l înțelept',
      'Ceilalți pot învăța de la determinarea ta',
      'Nu lăsa pe nimeni să-ți spună că ești "prea direct"',
      'Echilibrează fermitatea cu empatia când simți'
    ],
    tipsFeminin: [
      'Curajul tău e superputerea ta - folosește-l înțelept',
      'Ceilalți pot învăța de la determinarea ta',
      'Nu lăsa pe nimeni să-ți spună că ești "prea directă"',
      'Echilibrează fermitatea cu empatia când simți'
    ],
    empoweringMasculin: 'Tu știi cel mai bine cine ești. Nu lăsa pe nimeni să-ți spună că curajul tău e un defect - e cea mai mare calitate a ta!',
    empoweringFeminin: 'Tu știi cel mai bine cine ești. Nu lăsa pe nimeni să-ți spună că curajul tău e "prea mult" - e cea mai mare calitate a ta!'
  },
  diplomatic: {
    type: 'diplomatic',
    titleMasculin: 'Vulturul Înțelept',
    titleFeminin: 'Vulturul Înțelept',
    descriptionMasculin: 'Ești un mediator natural care caută armonie și soluții pașnice. Ai capacitatea de a vedea multiple perspective și de a găsi compromisuri. Asta nu te face slab - te face puternic și matur!',
    descriptionFeminin: 'Ești o mediatoare naturală care caută armonie și soluții pașnice. Ai capacitatea de a vedea multiple perspective și de a găsi compromisuri. Asta nu te face slabă - te face puternică și matură!',
    icon: Shield,
    color: 'blue',
    strengthsMasculin: [
      'Excelent la rezolvarea conflictelor',
      'Comunicare echilibrată',
      'Răbdare și tact',
      'Capacitate de a uni oamenii'
    ],
    strengthsFeminin: [
      'Excelentă la rezolvarea conflictelor',
      'Comunicare echilibrată',
      'Răbdare și tact',
      'Capacitate de a uni oamenii'
    ],
    tipsMasculin: [
      'Diplomația ta e un dar rar - prețuiește-l',
      'Nu uita că și nevoile tale contează',
      'Oamenii te admiră pentru echilibrul tău',
      'Ai voie să iei poziții ferme când simți'
    ],
    tipsFeminin: [
      'Diplomația ta e un dar rar - prețuiește-l',
      'Nu uita că și nevoile tale contează',
      'Oamenii te admiră pentru echilibrul tău',
      'Ai voie să iei poziții ferme când simți'
    ],
    empoweringMasculin: 'Tu ești cel care aduce pacea în grupuri. Nu lăsa pe nimeni să confunde diplomația ta cu slăbiciunea - e inteligență emoțională!',
    empoweringFeminin: 'Tu ești cea care aduce pacea în grupuri. Nu lăsa pe nimeni să confunde diplomația ta cu slăbiciunea - e inteligență emoțională!'
  },
  empathetic: {
    type: 'empathetic',
    titleMasculin: 'Delfinul Empatic',
    titleFeminin: 'Delfinul Empatic',
    descriptionMasculin: 'Ai o sensibilitate remarcabilă față de emoțiile celorlalți. Ești un prieten loial care oferă sprijin emoțional și înțelegere. Sensibilitatea ta nu e slăbiciune - e superputerea ta!',
    descriptionFeminin: 'Ai o sensibilitate remarcabilă față de emoțiile celorlalți. Ești o prietenă loială care oferă sprijin emoțional și înțelegere. Sensibilitatea ta nu e slăbiciune - e superputerea ta!',
    icon: Heart,
    color: 'rose',
    strengthsMasculin: [
      'Înțelegere profundă a emoțiilor',
      'Capacitate de a consola și sprijini',
      'Creezi conexiuni autentice',
      'Intuiție socială dezvoltată'
    ],
    strengthsFeminin: [
      'Înțelegere profundă a emoțiilor',
      'Capacitate de a consola și sprijini',
      'Creezi conexiuni autentice',
      'Intuiție socială dezvoltată'
    ],
    tipsMasculin: [
      'Empatia ta te face special - nu o ascunde niciodată',
      'Nu lăsa pe nimeni să-ți spună că "băieții nu simt"',
      'Lumea are nevoie de mai mulți oameni ca tine',
      'Ai grijă să-ți protejezi și energia ta'
    ],
    tipsFeminin: [
      'Empatia ta te face specială - nu o ascunde niciodată',
      'Inima ta mare e cea mai frumoasă calitate',
      'Lumea are nevoie de mai multe fete ca tine',
      'Ai grijă să-ți protejezi și energia ta'
    ],
    empoweringMasculin: 'Tu simți adânc și asta e o forță. Nu lăsa pe nimeni să-ți spună că ești "prea sensibil" - ești exact cum trebuie să fii!',
    empoweringFeminin: 'Tu simți adânc și asta e o forță. Nu lăsa pe nimeni să-ți spună că ești "prea sensibilă" - ești exact cum trebuie să fii!'
  },
  analytical: {
    type: 'analytical',
    titleMasculin: 'Vulpea Strategică',
    titleFeminin: 'Vulpea Strategică',
    descriptionMasculin: 'Ești un gânditor strategic care analizează situațiile cu atenție. Ai capacitatea de a vedea imaginea de ansamblu și de a planifica soluții eficiente. Gândirea ta profundă e o calitate rară!',
    descriptionFeminin: 'Ești o gânditoare strategică care analizează situațiile cu atenție. Ai capacitatea de a vedea imaginea de ansamblu și de a planifica soluții eficiente. Gândirea ta profundă e o calitate rară!',
    icon: Brain,
    color: 'violet',
    strengthsMasculin: [
      'Gândire logică și obiectivă',
      'Capacitate de a evalua riscuri',
      'Planificare strategică',
      'Rezolvare metodică a problemelor'
    ],
    strengthsFeminin: [
      'Gândire logică și obiectivă',
      'Capacitate de a evalua riscuri',
      'Planificare strategică',
      'Rezolvare metodică a problemelor'
    ],
    tipsMasculin: [
      'Mintea ta analitică e un dar - folosește-l',
      'Nu lăsa pe nimeni să-ți spună că gândești "prea mult"',
      'Oamenii au nevoie de perspectiva ta obiectivă',
      'Combină logica cu intuiția pentru rezultate magice'
    ],
    tipsFeminin: [
      'Mintea ta analitică e un dar - folosește-l',
      'Nu lăsa pe nimeni să-ți spună că gândești "prea mult"',
      'Oamenii au nevoie de perspectiva ta obiectivă',
      'Combină logica cu intuiția pentru rezultate magice'
    ],
    empoweringMasculin: 'Tu vezi lucruri pe care alții le ratează. Nu lăsa pe nimeni să-ți spună că ești "prea calculat" - ești un geniu strategic!',
    empoweringFeminin: 'Tu vezi lucruri pe care alții le ratează. Nu lăsa pe nimeni să-ți spună că ești "prea calculată" - ești un geniu strategic!'
  }
};

const PersonalityTest = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const { checkAndUnlockBadge } = useBadges();
  const { user } = useAuth();

  const isFemale = user?.gen === 'Fată';

  const handleAnswer = (value: string) => {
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

      const counts: Record<string, number> = { assertive: 0, diplomatic: 0, empathetic: 0, analytical: 0 };
      answers.forEach(answer => {
        if (answer && counts[answer] !== undefined) {
          counts[answer]++;
        }
      });
      const dominantType = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

      try {
        await testsAPI.save({
          testType: 'PERSONALITATE',
          score: counts[dominantType],
          result: {
            personalityType: dominantType,
            typeCounts: counts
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

  const getPersonalityType = (): PersonalityResult => {
    const counts: Record<string, number> = { assertive: 0, diplomatic: 0, empathetic: 0, analytical: 0 };
    answers.forEach(answer => {
      if (answer) counts[answer]++;
    });
    const dominantType = Object.entries(counts).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    return personalityResults[dominantType];
  };

  const getScenario = (question: Question) => isFemale ? question.scenarioFeminin : question.scenarioMasculin;
  const getDescription = (option: { descriptionMasculin: string; descriptionFeminin: string }) =>
    isFemale ? option.descriptionFeminin : option.descriptionMasculin;

  const result = showResult ? getPersonalityType() : null;
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const ResultIcon = result?.icon || Shield;

  const colorClasses: Record<string, { bg: string; border: string; text: string }> = {
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-500' },
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-500' },
    rose: { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-500' },
    violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-500' }
  };

  const currentColors = result ? colorClasses[result.color] : colorClasses.blue;

  const getTitle = (r: PersonalityResult) => isFemale ? r.titleFeminin : r.titleMasculin;
  const getDescriptionResult = (r: PersonalityResult) => isFemale ? r.descriptionFeminin : r.descriptionMasculin;
  const getStrengths = (r: PersonalityResult) => isFemale ? r.strengthsFeminin : r.strengthsMasculin;
  const getTips = (r: PersonalityResult) => isFemale ? r.tipsFeminin : r.tipsMasculin;
  const getEmpowering = (r: PersonalityResult) => isFemale ? r.empoweringFeminin : r.empoweringMasculin;

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Breadcrumbs
            items={[
              { label: 'Resurse', href: '/resurse' },
              { label: 'Teste', href: '/resurse' },
              { label: 'Test Personalitate' }
            ]}
          />

          {!testStarted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mt-8"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/20 to-pink-500/20 mb-6">
                <Crown className="w-10 h-10 text-violet-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Descoperă-te pe Tine
              </h1>

              <div className="bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-amber-500/10 rounded-2xl p-6 mb-6 border border-violet-500/20">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-violet-500" />
                  <span className="text-sm font-medium text-violet-600 dark:text-violet-400">Mesaj important pentru tine</span>
                  <Sparkles className="w-5 h-5 text-violet-500" />
                </div>
                <p className="text-lg text-foreground font-medium mb-2">
                  {isFemale
                    ? "Tu te cunoști cel mai bine pe tine."
                    : "Tu te cunoști cel mai bine pe tine."
                  }
                </p>
                <p className="text-muted-foreground">
                  {isFemale
                    ? "Nu contează ce spun alții despre tine. Nu contează etichetele pe care ți le pun colegii. Tu știi cine ești cu adevărat, iar acest test e doar o modalitate de a celebra calitățile tale unice."
                    : "Nu contează ce spun alții despre tine. Nu contează etichetele pe care ți le pun colegii. Tu știi cine ești cu adevărat, iar acest test e doar o modalitate de a celebra calitățile tale unice."
                  }
                </p>
              </div>

              <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
                Descoperă stilul tău de reacție în situații de conflict și cum poți folosi punctele forte pentru a gestiona bullying-ul.
              </p>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-soft mb-8 text-left">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500" />
                  Tipuri de personalitate:
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.values(personalityResults).map((type) => {
                    const Icon = type.icon;
                    return (
                      <div key={type.type} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Icon className={`w-5 h-5 ${colorClasses[type.color].text}`} />
                        <span className="text-sm text-foreground">{getTitle(type)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button onClick={() => setTestStarted(true)} size="lg" className="px-8 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700">
                <Sparkles className="w-5 h-5 mr-2" />
                Descoperă cine ești
              </Button>
            </motion.div>
          ) : showResult && result ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center mt-8"
            >
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${currentColors.bg} mb-6`}>
                <ResultIcon className={`w-12 h-12 ${currentColors.text}`} />
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                {getTitle(result)}
              </h2>
              <p className="text-primary font-medium mb-4">{result.type === 'assertive' ? 'Stil Asertiv' : result.type === 'diplomatic' ? 'Stil Diplomatic' : result.type === 'empathetic' ? 'Stil Empatic' : 'Stil Analitic'}</p>

              <div className={`rounded-2xl p-6 mb-6 ${currentColors.bg} border ${currentColors.border}`}>
                <p className="text-foreground">{getDescriptionResult(result)}</p>
              </div>

              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-amber-500/10 rounded-2xl p-6 mb-6 border border-violet-500/20"
              >
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Crown className="w-6 h-6 text-amber-500" />
                </div>
                <p className="text-lg font-semibold text-foreground mb-2">
                  {isFemale ? "Ține minte, ești specială!" : "Ține minte, ești special!"}
                </p>
                <p className="text-muted-foreground italic">
                  "{getEmpowering(result)}"
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-4 mb-8">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-soft text-left">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-green-500" />
                    Punctele tale forte
                  </h3>
                  <ul className="space-y-2">
                    {getStrengths(result).map((strength, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-2 text-muted-foreground"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        {strength}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="bg-card rounded-2xl p-6 border border-border shadow-soft text-left">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-primary" />
                    {isFemale ? "Sfaturi pentru tine, draga mea" : "Sfaturi pentru tine"}
                  </h3>
                  <ul className="space-y-2">
                    {getTips(result).map((tip, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + 0.4 }}
                        className="flex items-center gap-2 text-muted-foreground"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {tip}
                      </motion.li>
                    ))}
                  </ul>
                </div>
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

              <NextResource currentPath="/personality-test" />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
              <div className="mb-8">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Scenariul {currentQuestion + 1} din {questions.length}</span>
                  <span>{Math.round(progress)}% completat</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full"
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
                  <div className="bg-violet-500/10 text-violet-600 dark:text-violet-400 px-3 py-1 rounded-full text-sm font-medium inline-block mb-4">
                    Scenariul #{currentQuestion + 1}
                  </div>
                  <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-6">
                    {getScenario(questions[currentQuestion])}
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
                            ? 'border-violet-500 bg-violet-500/5'
                            : 'border-border bg-background hover:border-violet-500/50'
                        }`}
                      >
                        <div className="font-medium text-foreground mb-1">{option.label}</div>
                        <div className="text-sm text-muted-foreground">{getDescription(option)}</div>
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
                <Button onClick={nextQuestion} disabled={!answers[currentQuestion]}>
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

export default PersonalityTest;
