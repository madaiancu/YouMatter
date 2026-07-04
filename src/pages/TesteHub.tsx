import { motion } from 'framer-motion';
import { ClipboardList, Heart, Target, Shield, ArrowRight, Brain, Sparkles } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

const psychologicalTests = [
  {
    title: 'Test Auto-Evaluare',
    description: 'Verifică dacă experimentezi situații de bullying și primește recomandări personalizate',
    icon: ClipboardList,
    href: '/auto-evaluare',
    color: 'from-teal-500 to-cyan-500',
    duration: '5-7 min',
    questions: 10
  },
  {
    title: 'Test de Empatie',
    description: 'Descoperă nivelul tău de empatie prin scenarii realiste din viața de zi cu zi',
    icon: Heart,
    href: '/empathy-test',
    color: 'from-rose-500 to-pink-500',
    duration: '8-10 min',
    questions: 8
  },
  {
    title: 'Test de Personalitate',
    description: 'Descoperă cine ești cu adevărat - tu te cunoști cel mai bine!',
    icon: Target,
    href: '/personality-test',
    color: 'from-violet-500 to-purple-500',
    duration: '5-8 min',
    questions: 8
  },
  {
    title: 'Test de Reziliență',
    description: 'Evaluează-ți capacitatea de a face față provocărilor și stresului',
    icon: Shield,
    href: '/resilience-test',
    color: 'from-emerald-500 to-green-500',
    duration: '6-8 min',
    questions: 12
  }
];

function TesteHubPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-violet-500/20 to-pink-500/20 mb-6">
              <Brain className="w-8 h-8 text-violet-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Teste Psihologice
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Descoperă mai multe despre tine prin aceste evaluări interactive.
              Toate testele sunt anonime și te ajută să te înțelegi mai bine.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-amber-500/10 rounded-2xl p-6 mb-10 border border-violet-500/20"
          >
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-violet-500" />
              <span className="font-semibold text-foreground">Ține minte</span>
            </div>
            <p className="text-muted-foreground">
              Aceste teste sunt instrumente de auto-cunoaștere, nu diagnoze. Tu te cunoști cel mai bine pe tine -
              folosește rezultatele ca punct de plecare pentru reflecție, nu ca etichetă definitivă.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {psychologicalTests.map((test, index) => {
              const Icon = test.icon;
              return (
                <motion.div
                  key={test.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + index * 0.1 }}
                >
                  <Link to={test.href}>
                    <Card className="group h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                      <div className={`h-2 bg-gradient-to-r ${test.color}`} />
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-br ${test.color} bg-opacity-10`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                              {test.title}
                            </h3>
                            <p className="text-muted-foreground text-sm mb-4">
                              {test.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <span className="font-medium">{test.questions}</span> întrebări
                              </span>
                              <span>⬢</span>
                              <span>{test.duration}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-end mt-4 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          Începe testul
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 text-center text-sm text-muted-foreground"
          >
            <p>
              Testele sunt bazate pe cercetări în psihologia dezvoltării și sunt adaptate pentru adolescenți.
              Rezultatele sunt confidențiale și nu sunt partajate cu nimeni.
            </p>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}

export default function TesteHub() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <TesteHubPage />
    </ProtectedRoute>
  );
}
