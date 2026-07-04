import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HelpCircle, MessageCircle, Shield, Lock, Heart,
  Smartphone, Bell, Users, BookOpen, Phone, Search,
  ChevronDown
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Breadcrumbs } from '@/components/navigation';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  questions: FAQItem[];
}

const faqCategories: FAQCategory[] = [
  {
    id: 'app',
    title: 'Despre Aplicație',
    icon: <Smartphone className="h-5 w-5" />,
    color: 'from-blue-500/20 to-cyan-500/20',
    questions: [
      {
        question: 'Ce este YouMatter?',
        answer: 'YouMatter este o platformă de suport pentru adolescenți care se confruntă cu bullying-ul. Oferim un spațiu sigur unde poți vorbi cu un asistent virtual empatic, să înveți despre bullying și să găsești resurse de ajutor. Aplicația este gratuită și confidențială.'
      },
      {
        question: 'Cum funcționează chat-ul cu YouMatter?',
        answer: 'Chat-ul este un spațiu sigur unde poți povesti ce te supără. Asistentul nostru virtual te ascultă, îți oferă suport emoțional și te ghidează spre resurse utile. Nu judecăm și nu împărtășim conversațiile tale cu nimeni. Te încurajăm să vorbești și cu un adult de încredere.'
      },
      {
        question: 'Pot instala YouMatter pe telefon?',
        answer: 'Da! YouMatter poate fi instalată ca aplicație pe telefon. Pe Android, vei vedea un prompt de instalare automat. Pe iPhone, apasă Share în Safari, apoi «Adaugă pe ecranul principal». Aplicația va funcționa ca orice altă aplicație de pe telefon.'
      },
      {
        question: 'Ce sunt notificările de follow-up?',
        answer: 'După ce vorbești cu noi despre o situație de bullying, îți vom trimite mesaje blânde de follow-up pentru a vedea cum te simți și dacă ai reușit să vorbești cu un adult de încredere. Poți dezactiva aceste notificări oricând. Scopul lor este să nu te simți singur/singură.'
      },
      {
        question: 'Funcționează aplicația offline?',
        answer: 'Parțial. Paginile educaționale pe care le-ai vizitat deja pot fi accesate offline. Totuși, pentru chat și funcțiile interactive ai nevoie de conexiune la internet.'
      }
    ]
  },
  {
    id: 'privacy',
    title: 'Confidențialitate și Siguranță',
    icon: <Lock className="h-5 w-5" />,
    color: 'from-green-500/20 to-emerald-500/20',
    questions: [
      {
        question: 'Sunt conversațiile mele private?',
        answer: 'Da, absolut. Conversațiile tale sunt confidențiale. Nu le împărtășim cu părinții, profesorii sau colegii tăi. Singura excepție este dacă detectăm că ești în pericol imediat - în acest caz, te vom încuraja să contactezi serviciile de urgență.'
      },
      {
        question: 'Cine poate vedea ce scriu în aplicație?',
        answer: 'Nimeni din școala ta nu poate vedea conversațiile tale individuale. Consilierii școlari văd doar statistici anonime despre tipurile de probleme raportate, fără a ști cine le-a raportat. Identitatea ta este protejată.'
      },
      {
        question: 'De ce îmi cereți vârsta și școala la înregistrare?',
        answer: 'Cerem informații pentru cont: email, nume (poate fi pseudonim), vârsta, clasa și școala. Acestea ne ajută să adaptăm conținutul și să conectăm statisticile anonime la consilierul școlar. Nu cerem CNP sau alte date sensibile.'
      },
      {
        question: 'Pot folosi aplicația fără să mă înregistrez?',
        answer: 'Paginile educaționale și resursele sunt accesibile fără cont. Pentru chat și funcțiile personalizate (teste, mood tracker) ai nevoie de un cont. Poți folosi un pseudonim la înregistrare.'
      },
      {
        question: 'Ce date colectați despre mine?',
        answer: 'Colectăm: email, nume (poate pseudonim), vârstă, clasă și școală, plus conversațiile și înregistrările de mood din aplicație. NU colectăm: CNP, adresă sau număr de telefon. Poți cere ștergerea datelor tale oricând.'
      }
    ]
  },
  {
    id: 'bullying',
    title: 'Despre Bullying',
    icon: <Shield className="h-5 w-5" />,
    color: 'from-purple-500/20 to-violet-500/20',
    questions: [
      {
        question: 'Ce este bullying-ul?',
        answer: 'Bullying-ul este un comportament agresiv repetat, cu intenția de a răni pe cineva care are mai puțină putere. Poate fi fizic (lovire, împingere), verbal (insulte, poreclre), social (excludere, răspândire de zvonuri) sau online (cyberbullying).'
      },
      {
        question: 'Cum știu dacă sunt victimă a bullying-ului?',
        answer: 'Dacă cineva te rănește în mod repetat (fizic sau emoțional), te face să te simți prost în legătură cu tine, te exclude sau te umilește în fața altora - acestea sunt semne de bullying. Testul nostru de auto-evaluare te poate ajuta să înțelegi situația ta.'
      },
      {
        question: 'E vina mea că sunt victimă?',
        answer: 'NU, niciodată nu e vina ta. Bullying-ul spune ceva despre persoana care îl face, nu despre tine. Meriti să fii tratat/tratată cu respect, indiferent de cum arăți, ce note ai sau cum te îmbraci. Nu ești singur/singură în asta.'
      },
      {
        question: 'Ce fac dacă sunt martor la bullying?',
        answer: 'Ca martor, ai putere să schimbi situația. Poți: să nu râzi sau să nu încurajezi agresorul, să stai lângă victimă după incident, să raportezi unui adult. Nu trebuie să intervii direct dacă nu e sigur - dar poți face diferența în alte moduri.'
      },
      {
        question: 'Cyberbullying-ul e la fel de grav?',
        answer: 'Da, cyberbullying-ul poate fi chiar mai dureros pentru că urmărește victima și acasă, se poate răspândi rapid și rămâne permanent online. Dacă primești mesaje de hărțuire, salvează dovezile și raportează pe platformă. Nu răspunde agresorului.'
      }
    ]
  },
  {
    id: 'help',
    title: 'Cum să Ceri Ajutor',
    icon: <Heart className="h-5 w-5" />,
    color: 'from-pink-500/20 to-rose-500/20',
    questions: [
      {
        question: 'Cui pot să spun ce mi se întâmplă?',
        answer: 'Poți vorbi cu: un părinte sau alt membru al familiei, un profesor de încredere, consilierul școlar, un prieten mai mare, sau orice adult în care ai încredere. Dacă nu știi cum să începi, noi te putem ajuta să-ți pregătești conversația.'
      },
      {
        question: 'Mi-e frică să spun cuiva. Ce fac?',
        answer: 'E normal să ți fie frică. Mulți adolescenți simt la fel. Dar a vorbi cu un adult de încredere e cel mai important pas pentru a opri bullying-ul. Poți începe cu "Am nevoie să-ți spun ceva important" sau poți scrie o scrisoare dacă e mai ușor.'
      },
      {
        question: 'Ce numere pot suna în caz de urgență?',
        answer: 'Telefonul Copilului: 116 111 (gratuit, 24/7) - pentru orice problemă. Telefonul Sufletului: 0800 801 200 (gratuit, 24/7) - suport emoțional. Urgențe (poliție, ambulanță): 112. Aceste linii sunt confidențiale și gratuite.'
      },
      {
        question: 'Am vorbit cu un adult dar nu s-a schimbat nimic. Ce fac?',
        answer: 'Dacă prima persoană nu te-a ajutat, nu renunța. Vorbește cu altcineva - un alt profesor, părintele celuilalt părinte, directorul. Persistența e importantă. Documentează incidentele (data, ora, ce s-a întâmplat, martori) pentru a avea dovezi concrete.'
      },
      {
        question: 'Pot vorbi anonim cu cineva?',
        answer: 'Da! Telefonul Copilului (116 111) și Telefonul Sufletului (0800 801 200) sunt anonime - nu trebuie să-ți spui numele. Și chat-ul nostru YouMatter este confidențial. Poți povesti fără să te identifici.'
      }
    ]
  },
  {
    id: 'counselor',
    title: 'Pentru Consilieri/Profesori',
    icon: <Users className="h-5 w-5" />,
    color: 'from-amber-500/20 to-orange-500/20',
    questions: [
      {
        question: 'Ce informații văd în dashboard?',
        answer: 'Vedeți TOATE cazurile de follow-up, dar strict anonimizate - doar nivelul de învățământ (Gimnaziu/Liceu) și tipul de bullying. NU vedeți NICIODATĂ identitatea elevilor, indiferent de severitatea cazului. Scopul este să știți că există probleme în școală și să puteți interveni preventiv.'
      },
      {
        question: 'Ce sunt alertele pentru cazuri grave?',
        answer: 'Când un elev raportează o situație cu severitate RIDICATĂ (violență fizică, amenințări grave), veți primi o ALERTĂ pe dispozitivul vostru (notificare pe telefon/laptop). Totuși, chiar și pentru aceste cazuri grave, identitatea elevului rămâne complet ascunsă - vedeți doar Gimnaziu/Liceu și tipul problemei.'
      },
      {
        question: 'Cum pot interveni fără a expune elevii?',
        answer: 'Recomandăm intervenții generale: discuții la clasă despre respect, activități de grup, prezentări despre bullying. NU forțați elevii să recunoască sau să vorbească public. Creați un mediu în care ei vin la voi voluntar.'
      },
      {
        question: 'Ce este sistemul de follow-up?',
        answer: 'După ce un elev raportează o situație de bullying, sistemul îi trimite zilnic mesaje de follow-up întrebându-l cum se simte și dacă a reușit să vorbească cu un adult de încredere. Acest lucru se întâmplă pentru TOATE cazurile, indiferent de severitate. Când elevul confirmă că a vorbit cu un adult sau se simte mai bine, follow-up-urile zilnice se opresc și trec la verificări săptămânale.'
      },
      {
        question: 'Cum export rapoarte?',
        answer: 'Din panoul consilierului (/consilier) poți descărca un raport PDF cu statistici anonimizate. Acestea pot fi folosite în ședințe cu părinții sau conducerea școlii, fără a compromite confidențialitatea elevilor.'
      }
    ]
  }
];

export default function FAQ() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(
      q =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  const totalQuestions = faqCategories.reduce((acc, cat) => acc + cat.questions.length, 0);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Breadcrumbs
          items={[
            { label: 'Acasă', href: '/' },
            { label: 'FAQ', href: '/faq' }
          ]}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <HelpCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Întrebări Frecvente
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Găsește răspunsuri la cele mai comune întrebări despre YouMatter,
            bullying și cum să ceri ajutor. Nu ai găsit ce căutai?
            <Link to="/contact" className="text-primary hover:underline ml-1">
              Contactează-ne
            </Link>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Caută întrebări..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
          {searchQuery && (
            <p className="text-sm text-muted-foreground mt-2">
              {filteredCategories.reduce((acc, cat) => acc + cat.questions.length, 0)} rezultate găsite
            </p>
          )}
        </motion.div>

        {!searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-8"
          >
            {faqCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
                className={`p-4 rounded-xl border transition-all text-left ${
                  activeCategory === category.id
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center mb-2`}>
                  {category.icon}
                </div>
                <p className="font-medium text-sm">{category.title}</p>
                <p className="text-xs text-muted-foreground">{category.questions.length} întrebări</p>
              </button>
            ))}
          </motion.div>
        )}

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {filteredCategories
            .filter(category => !activeCategory || category.id === activeCategory)
            .map((category, categoryIndex) => (
              <Card key={category.id} className="overflow-hidden">
                <div className={`bg-gradient-to-r ${category.color} p-4 border-b`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-background/80 flex items-center justify-center">
                      {category.icon}
                    </div>
                    <div>
                      <h2 className="font-semibold">{category.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        {category.questions.length} întrebări
                      </p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-0">
                  <Accordion type="single" collapsible className="w-full">
                    {category.questions.map((item, index) => (
                      <AccordionItem
                        key={index}
                        value={`${category.id}-${index}`}
                        className="border-b last:border-b-0"
                      >
                        <AccordionTrigger className="px-4 py-4 hover:bg-muted/50 text-left">
                          <span className="font-medium">{item.question}</span>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4">
                          <p className="text-muted-foreground leading-relaxed">
                            {item.answer}
                          </p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ))}
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <Card className="bg-gradient-to-r from-primary/5 to-violet-500/5 border-primary/20">
            <CardContent className="p-6 text-center">
              <MessageCircle className="h-10 w-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold mb-2">
                Nu ai găsit răspunsul?
              </h3>
              <p className="text-muted-foreground mb-4">
                Suntem aici să te ajutăm. Poți să ne scrii sau să vorbești cu YouMatter în chat.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild>
                  <Link to="/chat">
                    <Heart className="h-4 w-4 mr-2" />
                    Vorbește cu YouMatter
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/contact">
                    <Phone className="h-4 w-4 mr-2" />
                    Contactează-ne
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <Card className="bg-red-500/5 border-red-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-red-500" />
                <div>
                  <p className="font-medium text-red-600 dark:text-red-400">
                    Ai nevoie de ajutor urgent?
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Telefonul Copilului: <strong>116 111</strong> (gratuit, 24/7) ⬢
                    Telefonul Sufletului: <strong>0800 801 200</strong>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
