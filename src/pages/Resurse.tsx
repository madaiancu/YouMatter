import { motion } from 'framer-motion';
import { BookOpen, Users, MessageCircle, Shield, AlertTriangle, Heart, Eye, HandHeart, Smartphone, HelpCircle, UserCheck, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';

const educationalPages = [
  {
    title: 'Ce este bullying-ul?',
    description: 'Definiție, tipuri și exemple concrete',
    icon: AlertTriangle,
    href: '/about-bullying',
    color: 'from-amber-500 to-orange-500'
  },
  {
    title: 'Semne și Efecte',
    description: 'Cum să recunoști bullying-ul și efectele sale',
    icon: Eye,
    href: '/signs-effects',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    title: 'Cum să Reacționezi',
    description: 'Strategii și tehnici de răspuns',
    icon: Shield,
    href: '/how-to-react',
    color: 'from-green-500 to-emerald-500'
  },
  {
    title: 'Cum să Ceri Ajutor',
    description: 'Resurse și ghiduri pentru a vorbi cu adulții',
    icon: HelpCircle,
    href: '/get-help',
    color: 'from-purple-500 to-violet-500'
  },
  {
    title: 'Pentru Martori',
    description: 'Cum poți ajuta când vezi bullying',
    icon: UserCheck,
    href: '/bystanders',
    color: 'from-pink-500 to-rose-500'
  },
  {
    title: 'Cyberbullying',
    description: 'Protejează-te în mediul online',
    icon: Smartphone,
    href: '/cyberbullying',
    color: 'from-indigo-500 to-blue-500'
  }
];

const allEducationalPages = [
  ...educationalPages,
  {
    title: 'Povești de Succes',
    description: 'Vedete care au trecut prin bullying și au învins',
    icon: Heart,
    href: '/povesti-vedete',
    color: 'from-rose-500 to-pink-500'
  }
];

const bullyingTypes = [
  {
    icon: MessageCircle,
    title: 'Bullying Verbal',
    description: 'Include insulte, porecle jignitoare, amenințări, comentarii răutăcioase despre aspect, origine sau familie.',
    examples: ['Porecle jignitoare', 'Insulte repetate', 'Amenințări verbale', 'Comentarii despre aspect'],
    color: 'text-amber-500'
  },
  {
    icon: Users,
    title: 'Bullying Social',
    description: 'Excluderea intenționată din grup, răspândirea zvonurilor, manipularea prieteniilor.',
    examples: ['Excludere din grup', 'Răspândirea zvonurilor', 'Izolare socială', 'Manipularea relațiilor'],
    color: 'text-blue-500'
  },
  {
    icon: Shield,
    title: 'Bullying Fizic',
    description: 'Lovire, împingere, distrugerea bunurilor personale sau orice formă de agresiune fizică.',
    examples: ['Lovire sau împingere', 'Distrugerea bunurilor', 'Gesturi amenințătoare', 'Blocarea căii'],
    color: 'text-red-500'
  },
  {
    icon: Eye,
    title: 'Cyberbullying',
    description: 'Hărțuire online prin mesaje, comentarii negative, răspândirea de imagini sau informații false pe internet.',
    examples: ['Mesaje de hărțuire', 'Comentarii negative online', 'Răspândirea de imagini', 'Conturi false'],
    color: 'text-purple-500'
  }
];

const warningSigns = [
  'Schimbări bruște de comportament sau dispoziție',
  'Evitarea școlii sau a anumitor locuri',
  'Scăderea performanței școlare',
  'Pierderea prietenilor sau evitarea situațiilor sociale',
  'Probleme cu somnul sau coșmaruri',
  'Pierderea poftei de mâncare',
  'Obiecte personale lipsă sau deteriorate',
  'Răni inexplicabile sau haine deteriorate'
];

const helpTips = [
  {
    title: 'Vorbește cu cineva de încredere',
    description: 'Un părinte, profesor, consilier sau alt adult de încredere poate ajuta.'
  },
  {
    title: 'Nu răspunde agresiunii cu agresiune',
    description: 'Încearcă să rămâi calm și să te îndepărtezi de situație.'
  },
  {
    title: 'Documentează incidentele',
    description: 'Păstrează dovezi (screenshot-uri, mesaje) pentru a putea raporta.'
  },
  {
    title: 'Nu te izola',
    description: 'Stai aproape de prieteni și evită să fii singur în locuri unde te simți nesigur.'
  },
  {
    title: 'Raportează bullying-ul',
    description: 'Informează un adult responsabil la școală sau acasă.'
  },
  {
    title: 'Cere ajutor profesionist',
    description: 'Un consilier sau psiholog poate oferi suport specializat.'
  }
];

const Resurse = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Resurse Educaționale
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Informații importante despre bullying, cum să-l recunoști și ce poți face pentru a te proteja sau a ajuta pe alții.
            </p>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6">Ghiduri Educaționale</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allEducationalPages.map((page, index) => (
                <motion.div
                  key={page.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Link to={page.href}>
                    <Card className="h-full hover:shadow-lg transition-all border-border hover:border-primary/50 cursor-pointer group">
                      <CardContent className="pt-6">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${page.color} flex items-center justify-center mb-4`}>
                          <page.icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors flex items-center gap-2">
                          {page.title}
                          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </h3>
                        <p className="text-sm text-muted-foreground">{page.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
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
            <div className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-soft">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
                Ce este bullying-ul?
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Bullying-ul este un comportament agresiv, intenționat și repetat, care implică un dezechilibru de putere între agresor și victimă. Nu este o simplă ceartă sau conflict - este o formă de abuz care poate avea efecte grave asupra sănătății mentale și fizice.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Important:</strong> Bullying-ul nu este vina ta. Nimeni nu merită să fie tratat așa, indiferent de motiv. Dacă treci prin această experiență, știi că nu ești singur/ă și există ajutor.
              </p>
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6">Tipuri de Bullying</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {bullyingTypes.map((type, index) => (
                <motion.div
                  key={type.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="bg-card rounded-xl p-6 border border-border shadow-soft hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg bg-muted ${type.color}`}>
                      <type.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-2">{type.title}</h3>
                      <p className="text-muted-foreground text-sm mb-3">{type.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {type.examples.map((example) => (
                          <span
                            key={example}
                            className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground"
                          >
                            {example}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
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
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl p-6 md:p-8 border border-amber-500/20">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Eye className="w-6 h-6 text-amber-500" />
                Semne de Avertizare
              </h2>
              <p className="text-muted-foreground mb-6">
                Acestea sunt semne care pot indica faptul că cineva trece prin bullying:
              </p>
              <div className="grid md:grid-cols-2 gap-3">
                {warningSigns.map((sign, index) => (
                  <motion.div
                    key={sign}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                    <span className="text-foreground">{sign}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <HandHeart className="w-6 h-6 text-primary" />
              Ce Poți Face
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {helpTips.map((tip, index) => (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="bg-card rounded-xl p-5 border border-border shadow-soft"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                    <span className="text-primary font-bold">{index + 1}</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{tip.title}</h3>
                  <p className="text-sm text-muted-foreground">{tip.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-gradient-to-br from-red-500/10 to-pink-500/10 rounded-2xl p-6 md:p-8 border border-red-500/20">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Heart className="w-6 h-6 text-red-500" />
                Ai Nevoie de Ajutor Imediat?
              </h2>
              <p className="text-muted-foreground mb-6">
                Dacă te afli într-o situație de urgență sau ai nevoie de cineva cu care să vorbești, contactează:
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                <a
                  href="tel:0800801200"
                  className="bg-card rounded-xl p-4 border border-border hover:border-primary transition-colors text-center"
                >
                  <div className="text-2xl font-bold text-primary mb-1">0800 801 200</div>
                  <div className="text-sm text-muted-foreground">Telefonul Sufletului</div>
                  <div className="text-xs text-muted-foreground mt-1">Gratuit, non-stop</div>
                </a>
                <a
                  href="tel:116111"
                  className="bg-card rounded-xl p-4 border border-border hover:border-primary transition-colors text-center"
                >
                  <div className="text-2xl font-bold text-primary mb-1">116 111</div>
                  <div className="text-sm text-muted-foreground">Telefonul Copilului</div>
                  <div className="text-xs text-muted-foreground mt-1">Gratuit, non-stop</div>
                </a>
                <a
                  href="tel:112"
                  className="bg-card rounded-xl p-4 border border-border hover:border-red-500 transition-colors text-center"
                >
                  <div className="text-2xl font-bold text-red-500 mb-1">112</div>
                  <div className="text-sm text-muted-foreground">Urgențe</div>
                  <div className="text-xs text-muted-foreground mt-1">Pentru situații grave</div>
                </a>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </Layout>
  );
};

export default Resurse;
