import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Users,
  Shield,
  Heart,
  MessageCircle,
  HandHeart,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Eye,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const interventionSteps = [
  {
    step: 1,
    title: "Evaluează situația",
    description: "Observă ce se întâmplă și evaluează dacă poți interveni în siguranță.",
    icon: Eye
  },
  {
    step: 2,
    title: "Fii prezent",
    description: "Apropierea ta poate descuraja agresorul. Stai lângă victimă.",
    icon: Users
  },
  {
    step: 3,
    title: "Distrage atenția",
    description: "Schimbă subiectul sau creează o diversiune pentru a opri situația.",
    icon: Volume2
  },
  {
    step: 4,
    title: "Cere ajutor",
    description: "Anunță un adult de încredere - profesor, părinte sau consilier.",
    icon: Shield
  }
];

const supportActions = [
  {
    title: "Ascultă-l",
    description: "Oferă-i spațiu să vorbească și ascultă fără să judeci.",
    icon: MessageCircle
  },
  {
    title: "Validează-i sentimentele",
    description: "Spune-i că ceea ce simte este normal și că nu e vina lui/ei.",
    icon: Heart
  },
  {
    title: "Stai alături de el/ea",
    description: "Nu-l lăsa singur, mai ales în momentele dificile.",
    icon: HandHeart
  },
  {
    title: "Încurajează-l să ceară ajutor",
    description: "Ajută-l să vorbească cu un adult de încredere.",
    icon: Shield
  }
];

const whyItMatters = [
  { stat: "57%", description: "din cazurile de bullying se opresc când cineva intervine" },
  { stat: "80%", description: "dintre martori se simt vinovați că nu au făcut nimic" },
  { stat: "1 din 4", description: "victime spun că prezența unui prieten a făcut diferența" }
];

const positiveExamples = [
  {
    scenario: "În clasă",
    action: "Am văzut că îl tachinează pe Andrei. Am mers la el în pauză și i-am propus să stăm împreună la cantină.",
    result: "Andrei s-a simțit mai puțin singur și agresorii au încetat."
  },
  {
    scenario: "Online",
    action: "Am văzut comentarii răutăcioase la poza Mariei. Am scris un comentariu pozitiv și i-am trimis un mesaj privat să o susțin.",
    result: "Maria a apreciat gestul și am raportat comentariile împreună."
  },
  {
    scenario: "În curtea școlii",
    action: "Un coleg era împins de alții. Am strigat - Hei, profesorul vine! - și am mers să vorbesc cu diriginta.",
    result: "Situația s-a oprit și colegul a primit ajutor."
  }
];

export default function Bystanders() {
  return (
    <Layout>
      <div className="min-h-screen py-12 px-4">
        <motion.div
          className="container mx-auto max-w-6xl"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Breadcrumbs items={[
            { label: 'Resurse', href: '/resurse' },
            { label: 'Pentru Martori' }
          ]} />

          <motion.div variants={itemVariants} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 mb-6">
              <Users className="h-4 w-4" />
              <span className="text-sm font-medium">Pentru Martori</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Poți face <span className="gradient-text">diferența</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Când vezi bullying și nu faci nimic, transmiți mesajul că este ok.
              Dar când intervii, poți schimba totul. Află cum poți ajuta în siguranță.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6 mb-16">
            {whyItMatters.map((item, index) => (
              <Card key={index} className="text-center bg-gradient-to-br from-primary/5 to-violet-500/5 border-primary/20">
                <CardContent className="pt-6">
                  <div className="text-4xl font-bold gradient-text mb-2">{item.stat}</div>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>

          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Cum să intervii în siguranță</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {interventionSteps.map((step, index) => (
                <motion.div
                  key={step.step}
                  whileHover={{ y: -5 }}
                  className="relative"
                >
                  <Card className="h-full hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-primary-foreground font-bold">
                          {step.step}
                        </div>
                        <step.icon className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{step.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm">{step.description}</p>
                    </CardContent>
                  </Card>
                  {index < interventionSteps.length - 1 && (
                    <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground/50" />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-16">
            <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-amber-800 dark:text-amber-300 mb-2">Siguranța ta contează!</h3>
                    <p className="text-amber-700 dark:text-amber-400">
                      Nu te pune niciodată în pericol pentru a interveni. Dacă situația este violentă
                      sau periculoasă, cel mai bun lucru pe care îl poți face este să chemi imediat un adult.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Cum să sprijini victima</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {supportActions.map((action, index) => (
                <motion.div key={index} whileHover={{ scale: 1.02 }}>
                  <Card className="h-full hover:shadow-lg transition-all">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-primary/10">
                          <action.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-2">{action.title}</h3>
                          <p className="text-muted-foreground">{action.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Exemple de intervenții pozitive</h2>
            <div className="space-y-6">
              {positiveExamples.map((example, index) => (
                <Card key={index} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="bg-primary/10 p-6 flex items-center justify-center md:w-48">
                      <span className="text-lg font-semibold text-primary">{example.scenario}</span>
                    </div>
                    <CardContent className="flex-1 pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <MessageCircle className="h-5 w-5 text-muted-foreground mt-1" />
                          <p className="italic text-muted-foreground">{example.action}</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                          <p className="text-green-700 dark:text-green-400">{example.result}</p>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-16">
            <Card className="bg-gradient-to-br from-primary/5 to-violet-500/5">
              <CardContent className="pt-8 pb-8">
                <h2 className="text-2xl font-bold text-center mb-6">De ce e important să nu rămâi tăcut</h2>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      Când vorbești
                    </h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">âœ“</span>
                        <span className="text-muted-foreground">Arăți că bullying-ul nu e acceptabil</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">âœ“</span>
                        <span className="text-muted-foreground">Dai curaj și altora să intervină</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">âœ“</span>
                        <span className="text-muted-foreground">Victima se simte sprijinită</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">âœ“</span>
                        <span className="text-muted-foreground">Ajuți la oprirea comportamentului</span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      Când taci
                    </h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500">!</span>
                        <span className="text-muted-foreground">Agresorii cred că ce fac e ok</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500">!</span>
                        <span className="text-muted-foreground">Victima se simte singură și neajutorată</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500">!</span>
                        <span className="text-muted-foreground">Bullying-ul continuă și se agravează</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500">!</span>
                        <span className="text-muted-foreground">Te poți simți vinovat mai târziu</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="text-center">
            <h2 className="text-2xl font-bold mb-4">Ai nevoie de ajutor pentru a interveni?</h2>
            <p className="text-muted-foreground mb-6">
              Dacă nu știi cum să acționezi sau vrei sfaturi personalizate, vorbește cu YouMatter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/chat">
                <Button size="lg" className="gradient-bg shadow-soft">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Vorbește cu YouMatter
                </Button>
              </Link>
              <Link to="/get-help">
                <Button size="lg" variant="outline">
                  <Shield className="h-5 w-5 mr-2" />
                  Resurse de ajutor
                </Button>
              </Link>
            </div>
          </motion.div>

          <NextResource currentPath="/bystanders" />
        </motion.div>
      </div>
    </Layout>
  );
}
