import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import {
  Phone, MessageSquare, Users, Heart, Copy, Check,
  ArrowRight, AlertTriangle, Shield, Sparkles
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const trustedAdults = [
  {
    title: 'Părinți / Tutori',
    icon: Heart,
    color: 'text-red-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    tips: [
      'Alege un moment când sunt relaxați',
      'Fii direct și spune că ai nevoie să vorbești',
      'Explică ce simți, nu doar faptele'
    ]
  },
  {
    title: 'Profesori',
    icon: Users,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    tips: [
      'Alege un profesor în care ai încredere',
      'Cere să vorbești în particular',
      'Poți scrie o notă dacă e mai ușor'
    ]
  },
  {
    title: 'Consilier Școlar',
    icon: Shield,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    tips: [
      'Sunt pregătiți special pentru a ajuta',
      'Tot ce spui rămâne confidențial',
      'Pot interveni direct în situație'
    ]
  }
];

const emergencyResources = [
  {
    name: 'Telefonul Copilului',
    number: '116 111',
    description: 'Gratuit, 24/7, confidențial',
    color: 'bg-green-500 hover:bg-green-600',
    pulse: true
  },
  {
    name: 'Telefonul Sufletului',
    number: '0800 801 200',
    description: 'Gratuit, non-stop',
    color: 'bg-blue-500 hover:bg-blue-600',
    pulse: true
  },
  {
    name: 'Urgențe',
    number: '112',
    description: 'Pentru situații de pericol imediat',
    color: 'bg-red-500 hover:bg-red-600',
    pulse: true
  }
];

const conversationTemplates = [
  {
    title: 'Pentru părinți',
    template: 'Mamă/Tată, trebuie să vorbim despre ceva important. La școală se întâmplă ceva care mă face să mă simt rău și am nevoie de ajutorul tău.'
  },
  {
    title: 'Pentru profesori',
    template: 'Domnule/Doamnă profesor/profesoară, aș vrea să vorbim în particular. Am o problemă cu niște colegi și nu știu ce să fac.'
  },
  {
    title: 'Pentru consilier',
    template: 'Bună ziua, aș vrea să programez o întâlnire. Trec printr-o situație dificilă la școală și am nevoie de ajutor.'
  }
];

const whatIfSteps = [
  { step: 1, text: 'Spune-i exact ce s-a întâmplat și cum te-a afectat' },
  { step: 2, text: 'Dacă nu te ajută, încearcă alt adult (alt părinte, alt profesor)' },
  { step: 3, text: 'Cere ajutor de la consilierul școlar' },
  { step: 4, text: 'Sună la Telefonul Copilului (116 111) - sunt profesioniști care te pot ghida' },
  { step: 5, text: 'Nu renunța - merită să cauți pe cineva care te ascultă' }
];

export default function GetHelp() {
  const [copiedTemplate, setCopiedTemplate] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTemplate(index);
    toast.success('Text copiat!');
    setTimeout(() => setCopiedTemplate(null), 2000);
  };

  const callNumber = (number: string) => {
    window.location.href = `tel:${number.replace(/\s/g, '')}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Breadcrumbs items={[
            { label: 'Resurse', href: '/resurse' },
            { label: 'Cum să Ceri Ajutor' }
          ]} />

          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Cum să Ceri Ajutor
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              A cere ajutor este un semn de curaj, nu de slăbiciune. Iată cum poți face primul pas.
            </p>
          </motion.div>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <Card className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
              <div className="flex items-center gap-2 mb-6">
                <Phone className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Resurse de Urgență România</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {emergencyResources.map((resource, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={() => callNumber(resource.number)}
                      className={`w-full h-auto flex flex-col items-center p-6 ${resource.color} text-white ${resource.pulse ? 'animate-pulse' : ''}`}
                      style={{ animationDuration: '3s' }}
                    >
                      <Phone className="h-8 w-8 mb-2" />
                      <span className="text-2xl font-bold">{resource.number}</span>
                      <span className="text-lg">{resource.name}</span>
                      <span className="text-sm opacity-90">{resource.description}</span>
                    </Button>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Cui să îi Spui?
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {trustedAdults.map((adult, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className={`h-full ${adult.bgColor} hover:shadow-lg transition-shadow`}>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-3">
                        <adult.icon className={`h-6 w-6 ${adult.color}`} />
                        <span className="text-foreground">{adult.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {adult.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <Sparkles className={`h-4 w-4 ${adult.color} flex-shrink-0 mt-0.5`} />
                            {tip}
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
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-blue-500" />
              Cum să Începi Conversația
            </h2>
            <div className="space-y-4">
              {conversationTemplates.map((template, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground mb-2">{template.title}</h4>
                        <p className="text-muted-foreground text-sm bg-muted/50 p-3 rounded-lg italic">
                          "{template.template}"
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(template.template, index)}
                        className="flex-shrink-0"
                      >
                        {copiedTemplate === index ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-amber-500" />
              Ce Faci Dacă Primul Adult Nu Te Ajută?
            </h2>
            <Card className="p-6">
              <p className="text-muted-foreground mb-6">
                Uneori, primul adult cu care vorbești nu te înțelege sau nu știe cum să te ajute.
                <strong> Nu renunța!</strong> Iată ce poți face:
              </p>
              <div className="space-y-4">
                {whatIfSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-primary">{step.step}</span>
                    </div>
                    <p className="text-muted-foreground pt-1">{step.text}</p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6">
              Template pentru Scris
            </h2>
            <Card className="p-6">
              <p className="text-muted-foreground mb-4">
                Dacă îți e greu să vorbești direct, poți scrie. Copiază și completează:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg mb-4 font-mono text-sm text-muted-foreground">
                <p className="mb-2">Dragă [Mamă/Tată/Domnule profesor],</p>
                <p className="mb-2">
                  Scriu pentru că mi-e greu să vorbesc despre asta direct.
                  La școală, [descrie pe scurt situația].
                </p>
                <p className="mb-2">
                  Mă simt [descrie cum te simți] și am nevoie de ajutor.
                </p>
                <p className="mb-2">
                  Te rog să mă ajuți să găsim o soluție.
                </p>
                <p>[Numele tău]</p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  const template = `Dragă [Mamă/Tată/Domnule profesor],

Scriu pentru că mi-e greu să vorbesc despre asta direct. La școală, [descrie pe scurt situația].

Mă simt [descrie cum te simți] și am nevoie de ajutor.

Te rog să mă ajuți să găsim o soluție.

[Numele tău]`;
                  navigator.clipboard.writeText(template);
                  toast.success('Template copiat!');
                }}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiază template-ul
              </Button>
            </Card>
          </motion.section>

          
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <Card className="p-8 bg-primary/5 border-primary/20">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Ai nevoie să vorbești acum?
              </h2>
              <p className="text-muted-foreground mb-6">
                YouMatter este aici pentru tine, oricând ai nevoie.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/chat">
                  <Button size="lg">
                    Vorbește cu YouMatter <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={() => callNumber('116111')}
                >
                  <Phone className="mr-2 h-4 w-4" />
                  Sună la 116 111
                </Button>
              </div>
            </Card>
          </motion.section>

          <NextResource currentPath="/get-help" />
        </div>
      </div>
    </Layout>
  );
}
