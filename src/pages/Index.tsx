import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Shield, Users, ArrowRight, Phone, BookOpen, Brain, Smile, HelpCircle, Eye, Wifi, BarChart3, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { InspirationalQuote } from '@/components/wellbeing/InspirationalQuote';
const educationalCards = [
  { icon: BookOpen, title: 'Ce este bullying-ul?', description: 'Înțelege tipurile și formele de bullying.', link: '/about-bullying', color: 'from-blue-500 to-cyan-500' },
  { icon: Eye, title: 'Semne și Efecte', description: 'Recunoaște semnele și efectele bullying-ului.', link: '/signs-effects', color: 'from-purple-500 to-pink-500' },
  { icon: Lightbulb, title: 'Cum să Reacționezi', description: 'Strategii practice de răspuns.', link: '/how-to-react', color: 'from-amber-500 to-orange-500' },
  { icon: HelpCircle, title: 'Cere Ajutor', description: 'Cum să comunici cu adulții de încredere.', link: '/get-help', color: 'from-green-500 to-emerald-500' },
];

const testCards = [
  { icon: Brain, title: 'Test Empatie', description: 'Descoperă nivelul tău de empatie.', link: '/empathy-test', color: 'from-indigo-500 to-violet-500' },
  { icon: Smile, title: 'Monitor emoții', description: 'Urmărește-ți starea emoțională zilnic.', link: '/mood-tracker', color: 'from-pink-500 to-rose-500' },
  { icon: BarChart3, title: 'Quiz Cunoștințe', description: 'Testează ce știi despre bullying.', link: '/knowledge-quiz', color: 'from-teal-500 to-cyan-500' },
  { icon: Wifi, title: 'Cyberbullying', description: 'Ghid complet pentru siguranța online.', link: '/cyberbullying', color: 'from-red-500 to-orange-500' },
];
const features = [
  {
    icon: MessageCircle,
    title: 'Chat Confidențial',
    description: 'Vorbește cu un asistent AI empatic, oricând ai nevoie de suport.'
  },
  {
    icon: Shield,
    title: 'Siguranță Totală',
    description: 'Conversațiile tale sunt private și protejate. Nu judecăm, doar ajutăm.'
  },
  {
    icon: Users,
    title: 'Ghidare Profesionistă',
    description: 'Te ajutăm să comunici cu adulții de încredere când ai nevoie.'
  }
];

const emergencyResources = [
  { name: 'Telefonul Sufletului', number: '0800 801 200', note: 'Gratuit, non-stop' },
  { name: 'Telefonul Copilului', number: '116 111', note: 'Gratuit' },
  { name: 'Urgențe', number: '112', note: 'Non-stop' },
];

export default function Index() {
  const { isAuthenticated, user } = useAuth();

  const getStartedLink = () => {
    if (!isAuthenticated) return '/register';
    return user?.role === 'CONSILIER' ? '/consilier' : '/chat';
  };

  return (
    <Layout>
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: 'var(--gradient-hero)' }}
        />
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent mb-6"
            >
              <Heart className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-accent-foreground">Ești în siguranță aici</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Nu ești{' '}
              <span className="gradient-text">singur</span>
              <br />în această situație
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              YouMatter te ajută să vorbești despre bullying, să înțelegi ce se întâmplă
              și să găsești pe cineva de încredere. Conversațiile sunt private.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to={getStartedLink()}>
                <Button size="lg" className="gradient-bg shadow-soft text-lg px-8 h-14">
                  Începe conversația
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/despre">
                <Button size="lg" variant="outline" className="text-lg px-8 h-14">
                  Află mai multe
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-12 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <InspirationalQuote />
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Cum te putem ajuta?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Am creat acest spațiu pentru tine - un loc sigur unde poți vorbi liber.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="p-8 rounded-2xl bg-card shadow-card border border-border/50"
              >
                <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center mb-6 shadow-soft">
                  <feature.icon className="h-7 w-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Resurse Educaționale
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Informează-te despre bullying și învață cum să te protejezi.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {educationalCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={card.link}>
                  <div className="group p-6 rounded-2xl bg-card shadow-card border border-border/50 hover:border-primary/50 transition-all hover:-translate-y-1">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-soft group-hover:scale-110 transition-transform`}>
                      <card.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">{card.title}</h3>
                    <p className="text-sm text-muted-foreground">{card.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/resurse">
              <Button variant="outline" size="lg">
                Vezi toate resursele
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Teste și Evaluări
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Descoperă mai multe despre tine prin testele noastre interactive.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {testCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={card.link}>
                  <div className="group p-6 rounded-2xl bg-card shadow-card border border-border/50 hover:border-primary/50 transition-all hover:-translate-y-1">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-soft group-hover:scale-110 transition-transform`}>
                      <card.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">{card.title}</h3>
                    <p className="text-sm text-muted-foreground">{card.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/teste">
              <Button variant="outline" size="lg">
                Vezi toate testele
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-destructive/10 to-warning/10 border border-destructive/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-destructive/20">
                  <Phone className="h-6 w-6 text-destructive" />
                </div>
                <h2 className="text-2xl font-bold">Ai nevoie de ajutor urgent?</h2>
              </div>

              <p className="text-muted-foreground mb-8">
                Dacă te afli într-o situație de urgență sau ai nevoie de ajutor imediat,
                contactează una din aceste linii de suport:
              </p>

              <div className="grid sm:grid-cols-3 gap-4">
                {emergencyResources.map((resource) => (
                  <a
                    key={resource.number}
                    href={`tel:${resource.number.replace(/\s/g, '')}`}
                    className="p-4 rounded-xl bg-card border border-border/50 hover:border-primary/50 transition-colors group"
                  >
                    <p className="font-semibold group-hover:text-primary transition-colors">
                      {resource.name}
                    </p>
                    <p className="text-2xl font-bold gradient-text">{resource.number}</p>
                    <p className="text-sm text-muted-foreground">{resource.note}</p>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Gata să vorbești?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Primul pas este cel mai greu, dar suntem aici pentru tine.
              Creează un cont și începe să vorbești cu YouMatter.
            </p>
            <Link to={getStartedLink()}>
              <Button size="lg" className="gradient-bg shadow-soft text-lg px-8 h-14">
                {isAuthenticated ? 'Continuă conversația' : 'Creează cont gratuit'}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
