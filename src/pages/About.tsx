import { motion } from 'framer-motion';
import { Heart, Shield, Users, MessageCircle, Phone, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from '@/components/layout/Layout';
import { ScrollButtons } from '@/components/ui/scroll-buttons';
import { Link } from 'react-router-dom';
import { AnalysisChat } from '@/components/analysis/AnalysisChat';

const features = [
  {
    icon: MessageCircle,
    title: 'Chat AI Empatic',
    description: 'Vorbește oricând cu YouMatter, un prieten virtual antrenat să te asculte și să te înțeleagă fără judecăți.',
  },
  {
    icon: Shield,
    title: 'Confidențialitate Totală',
    description: 'Conversațiile tale sunt private. Nu împărtășim informațiile cu nimeni fără acordul tău.',
  },
  {
    icon: Users,
    title: 'Conexiune cu Adulți de Încredere',
    description: 'Te ghidăm să vorbești cu un părinte, profesor sau consilier când ai nevoie de ajutor suplimentar.',
  },
];

const emergencyResources = [
  {
    name: 'Telefonul Sufletului',
    number: '0800 801 200',
    description: 'Linie gratuită, disponibilă 24/7 pentru suport emoțional',
    color: 'bg-primary/10 border-primary/20',
  },
  {
    name: 'Telefonul Copilului',
    number: '116 111',
    description: 'Linie gratuită pentru copii și adolescenți',
    color: 'bg-secondary/10 border-secondary/20',
  },
  {
    name: 'Urgențe',
    number: '112',
    description: 'Pentru situații de urgență imediată',
    color: 'bg-destructive/10 border-destructive/20',
  },
];

const bullyingTypes = [
  { type: 'Bullying Verbal', examples: 'Insulte, poreclire, comentarii negative' },
  { type: 'Bullying Fizic', examples: 'Loviri, împingeri, distrugerea bunurilor' },
  { type: 'Bullying Social', examples: 'Excludere din grup, răspândirea de zvonuri' },
  { type: 'Cyberbullying', examples: 'Hărțuire online, mesaje negative, postări jignitoare' },
];

export default function About() {
  return (
    <Layout>
      <section className="py-16 md:py-24" style={{ background: 'var(--gradient-hero)' }}>
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-bg shadow-soft mb-6">
              <Heart className="h-10 w-10 text-primary-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Despre <span className="gradient-text">YouMatter</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              YouMatter este o platformă de suport pentru adolescenții care trec prin
              experiențe de bullying. Suntem aici să te ascultăm, să te înțelegem și
              să te ajutăm să găsești soluții.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8"
            >
              <AnalysisChat />
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="grid md:grid-cols-2 gap-8 items-center"
            >
              <div>
                <h2 className="text-3xl font-bold mb-4">Despre proiect</h2>
                <p className="text-muted-foreground mb-4">
                  YouMatter este o platformă educațională dezvoltată ca proiect de licență,
                  pentru elevii care trec prin bullying sau se simt singuri la școală.
                </p>
                <p className="text-muted-foreground">
                  Aplicația nu înlocuiește un psiholog sau un adult de încredere, dar poate fi
                  un prim pas: să vorbești, să înțelegi situația și să găsești resurse utile.
                </p>
              </div>
              <div className="space-y-4">
                {['Te ascultăm fără să judecăm', 'Te ajutăm să înțelegi ce treci', 'Te ghidăm către ajutor profesional'].map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50"
                  >
                    <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />
                    <span className="font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">Cum funcționează</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              YouMatter este simplu de folosit și disponibil oricând ai nevoie.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mb-4 shadow-soft">
                      <feature.icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-3xl font-bold mb-4 text-center">Ce este bullying-ul?</h2>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              Bullying-ul este un comportament agresiv și repetat care poate lua mai multe forme.
              Este important să știi că nu e vina ta și că poți cere ajutor.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              {bullyingTypes.map((item, index) => (
                <motion.div
                  key={item.type}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-5 rounded-xl bg-card border border-border/50"
                >
                  <h3 className="font-semibold mb-1">{item.type}</h3>
                  <p className="text-sm text-muted-foreground">{item.examples}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-destructive/10 mb-4">
                <Phone className="h-7 w-7 text-destructive" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Resurse de urgență</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Dacă te afli într-o situație de urgență sau ai nevoie de ajutor imediat,
                contactează una din aceste linii de suport.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {emergencyResources.map((resource, index) => (
                <motion.a
                  key={resource.number}
                  href={`tel:${resource.number.replace(/\s/g, '')}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`block p-6 rounded-2xl border ${resource.color} text-center transition-shadow hover:shadow-lg`}
                >
                  <Phone className="h-8 w-8 mx-auto mb-3 text-current opacity-80" />
                  <h3 className="font-semibold mb-1">{resource.name}</h3>
                  <p className="text-2xl font-bold mb-2 gradient-text">{resource.number}</p>
                  <p className="text-sm text-muted-foreground">{resource.description}</p>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <Shield className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h2 className="text-3xl font-bold mb-4">Confidențialitate și Securitate</h2>
            <p className="text-muted-foreground mb-6">
              Respectăm confidențialitatea ta. Toate conversațiile sunt private și nu
              împărtășim informațiile cu nimeni fără acordul tău explicit, cu excepția
              cazurilor în care există un pericol iminent pentru tine sau altcineva.
            </p>
            <p className="text-sm text-muted-foreground">
              YouMatter respectă GDPR și legislația privind protecția datelor din România.
            </p>
          </motion.div>
        </div>
      </section>

      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="text-3xl font-bold mb-4">Gata să vorbești?</h2>
            <p className="text-muted-foreground mb-8">
              Suntem aici pentru tine. Creează un cont și începe să vorbești cu YouMatter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="gradient-bg shadow-soft">
                  Creează cont gratuit
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">
                  Am deja cont
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <ScrollButtons />
    </Layout>
  );
}
