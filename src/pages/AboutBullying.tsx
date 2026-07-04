import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import { Hand, MessageSquare, Users, Smartphone, TrendingUp, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const bullyingTypes = [
  {
    title: 'Bullying Fizic',
    icon: Hand,
    color: 'text-red-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    borderColor: 'border-red-200 dark:border-red-800',
    description: 'Loviri, împingeri, distrugerea bunurilor personale',
    examples: [
      'Loviri, pălmuiri, împingeri',
      'Tras de păr sau de haine',
      'Blocarea căii sau închiderea într-un spațiu',
      'Distrugerea sau furtul bunurilor personale',
      'Forțarea să faci ceva împotriva voinței tale'
    ]
  },
  {
    title: 'Bullying Verbal',
    icon: MessageSquare,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
    borderColor: 'border-orange-200 dark:border-orange-800',
    description: 'Insulte, porecle, amenințări verbale',
    examples: [
      'Insulte și porecle jignitoare',
      'Comentarii negative despre aspect sau familie',
      'Amenințări verbale',
      'Ridiculizare în fața celorlalți',
      'Răspândirea de zvonuri false'
    ]
  },
  {
    title: 'Bullying Social',
    icon: Users,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    description: 'Excludere, izolare, manipulare socială',
    examples: [
      'Excludere deliberată din grup',
      'Răspândirea de zvonuri pentru a strica relații',
      'Ignorare sistematică',
      'Manipularea altora să nu vorbească cu tine',
      'Umilire publică'
    ]
  },
  {
    title: 'Cyberbullying',
    icon: Smartphone,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    description: 'Hărțuire online, mesaje negative, postări umilitoare',
    examples: [
      'Mesaje agresive sau amenințătoare online',
      'Postarea de imagini/video umilitoare',
      'Crearea de conturi false pentru a hărțui',
      'Excludere din grupuri online',
      'Răspândirea de informații private'
    ]
  }
];

const myths = [
  {
    myth: 'Bullying-ul e doar o glumă',
    reality: 'Bullying-ul cauzează traume reale și durere emoțională profundă'
  },
  {
    myth: 'Victimele trebuie să "se întărească"',
    reality: 'Nimeni nu merită să fie hărțuit - problema e a agresorului, nu a victimei'
  },
  {
    myth: 'Bullying-ul te face mai puternic',
    reality: 'Bullying-ul poate cauza probleme de sănătate mintală pe termen lung'
  },
  {
    myth: 'Doar copiii "slabi" sunt victime',
    reality: 'Oricine poate fi ținta bullying-ului, indiferent de personalitate'
  },
  {
    myth: 'Cyberbullying-ul nu e la fel de grav',
    reality: 'Cyberbullying-ul poate fi chiar mai dăunător - e 24/7 și public'
  }
];

const statistics = [
  { value: 'Frecvent', label: 'bullying-ul afectează mulți elevi din România și UE' },
  { value: 'Subraportat', label: 'din cazuri nu ajung la un adult de încredere' },
  { value: 'Online', label: 'cyberbullying-ul devine tot mai des întâlnit' },
  { value: 'Impact', label: 'victimele pot dezvolta anxietate sau depresie dacă nu primesc ajutor' }
];

export default function AboutBullying() {
  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Breadcrumbs items={[
            { label: 'Resurse', href: '/resurse' },
            { label: 'Ce este Bullying-ul?' }
          ]} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ce este Bullying-ul?
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Bullying-ul este un comportament agresiv și repetat, care implică un dezechilibru de putere,
              prin care o persoană sau un grup încearcă să rănească, să intimideze sau să umilească pe altcineva.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Important de știut</h3>
                    <p className="text-muted-foreground">
                      Bullying-ul NU este o glumă, o ceartă între prieteni sau un conflict normal.
                      Este un comportament <strong>intenționat</strong>, <strong>repetat</strong> și implică
                      un <strong>dezechilibru de putere</strong>. Dacă te simți rănit, intimidat sau speriat
                      în mod repetat - aceasta ar putea fi bullying.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Tipuri de Bullying
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {bullyingTypes.map((type, index) => (
                <motion.div
                  key={type.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className={`h-full ${type.bgColor} ${type.borderColor} border-2 hover:shadow-lg transition-shadow`}>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-3">
                        <type.icon className={`h-6 w-6 ${type.color}`} />
                        <span className="text-foreground">{type.title}</span>
                      </CardTitle>
                      <p className="text-muted-foreground text-sm">{type.description}</p>
                    </CardHeader>
                    <CardContent>
                      <h4 className="font-medium text-foreground mb-2">Exemple:</h4>
                      <ul className="space-y-1">
                        {type.examples.map((example, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className={`${type.color} mt-1.5`}>⬢</span>
                            {example}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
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
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Statistici România
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {statistics.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="text-center p-4 bg-card hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-center mb-2">
                      <TrendingUp className="h-5 w-5 text-primary mr-2" />
                      <span className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</span>
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Mitul vs Realitatea
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-tl-lg font-semibold">
                      âŒ MIT
                    </th>
                    <th className="text-left p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-tr-lg font-semibold">
                      âœ“ REALITATE
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {myths.map((item, index) => (
                    <tr key={index} className="border-b border-border">
                      <td className="p-4 text-muted-foreground bg-red-50/50 dark:bg-red-900/10">
                        {item.myth}
                      </td>
                      <td className="p-4 text-muted-foreground bg-green-50/50 dark:bg-green-900/10">
                        {item.reality}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>

          <NextResource currentPath="/about-bullying" />
        </div>
      </div>
    </Layout>
  );
}
