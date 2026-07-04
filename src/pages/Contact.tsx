import { motion } from 'framer-motion';
import { Phone, MessageCircle, Mail, MapPin, Clock, Heart, AlertTriangle, ExternalLink } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const emergencyContacts = [
  {
    name: 'Telefonul Copilului',
    number: '116 111',
    description: 'Linie gratuită pentru copii și adolescenți - non-stop, 24/7',
    icon: Phone,
    gradient: 'from-red-500 to-rose-500',
    bgGradient: 'from-red-500/10 to-rose-500/10',
    urgent: true
  },
  {
    name: 'Telefonul Sufletului',
    number: '0800 801 200',
    description: 'Suport emoțional gratuit - disponibil non-stop',
    icon: Heart,
    gradient: 'from-pink-500 to-purple-500',
    bgGradient: 'from-pink-500/10 to-purple-500/10',
    urgent: true
  },
  {
    name: 'Urgențe (Poliție, Ambulanță)',
    number: '112',
    description: 'Pentru situații de urgență imediată',
    icon: AlertTriangle,
    gradient: 'from-orange-500 to-red-500',
    bgGradient: 'from-orange-500/10 to-red-500/10',
    urgent: true
  }
];

const supportResources = [
  {
    name: 'Asociația Telefonul Sufletului',
    description: 'Oferă consiliere telefonică gratuită și suport emoțional',
    website: 'https://www.telefonulsufletului.ro',
    icon: MessageCircle
  },
  {
    name: 'Salvați Copiii România',
    description: 'Protecția drepturilor copiilor și programe anti-bullying',
    website: 'https://www.salvaticopiii.ro',
    icon: Heart
  },
  {
    name: 'ANITP - Anti-trafic',
    description: 'Linie gratuită: 0800 800 678',
    website: 'https://anitp.mai.gov.ro',
    icon: Phone
  }
];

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

export default function Contact() {
  const callNumber = (number: string) => {
    window.location.href = `tel:${number.replace(/\s/g, '')}`;
  };

  return (
    <Layout>
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Phone className="h-4 w-4" />
              <span className="text-sm font-medium">Suntem aici pentru tine</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Contact</span> & Ajutor
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Nu ești singur. Dacă ai nevoie de ajutor, folosește resursele de mai jos.
              Toate liniile de urgență sunt gratuite și confidențiale.
            </p>
          </motion.div>

          
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-destructive" />
              Numere de Urgență
            </h2>
            <div className="grid gap-4">
              {emergencyContacts.map((contact, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <Card className={`overflow-hidden border-2 hover:border-primary/50 transition-all duration-300`}>
                    <CardContent className="p-0">
                      <div className={`bg-gradient-to-r ${contact.bgGradient} p-6`}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${contact.gradient} shadow-lg`}>
                              <contact.icon className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold">{contact.name}</h3>
                              <p className="text-muted-foreground">{contact.description}</p>
                            </div>
                          </div>
                          <Button
                            size="lg"
                            onClick={() => callNumber(contact.number)}
                            className={`bg-gradient-to-r ${contact.gradient} text-white hover:opacity-90 shadow-lg min-w-[180px]`}
                          >
                            <Phone className="h-5 w-5 mr-2" />
                            {contact.number}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-2xl p-6 mb-12 border border-primary/20"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-full bg-primary/20">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">Disponibilitate 24/7</h3>
                <p className="text-muted-foreground">
                  Liniile de urgență sunt disponibile non-stop, 24 de ore pe zi, 7 zile pe săptămână.
                  Apelurile sunt gratuite și confidențiale. Nu ezita să suni oricând ai nevoie.
                </p>
              </div>
            </div>
          </motion.div>

          
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              Organizații de Suport
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {supportResources.map((resource, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <resource.icon className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="font-bold">{resource.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                      <a
                        href={resource.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        Vizitează site-ul
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-8 border border-border"
          >
            <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-2">Preferi să scrii?</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Poți să vorbești cu YouMatter, asistentul nostru virtual care te poate ajuta
              să înțelegi ce simți și să găsești soluții.
            </p>
            <Button size="lg" className="gradient-bg shadow-soft" asChild>
              <a href="/chat">
                <MessageCircle className="h-5 w-5 mr-2" />
                Vorbește cu YouMatter
              </a>
            </Button>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
