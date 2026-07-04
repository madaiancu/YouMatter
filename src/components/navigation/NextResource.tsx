import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

export interface ResourceNavItem {
  path: string;
  title: string;
  description: string;
  icon: LucideIcon;
  category: string;
  color: string;
}

export const educationalResources: ResourceNavItem[] = [

  { path: '/about-bullying', title: 'Ce este bullying-ul?', description: 'Definiție și tipuri de bullying', icon: BookOpen, category: 'Învață despre Bullying', color: 'from-blue-500 to-cyan-500' },
  { path: '/signs-effects', title: 'Semne și Efecte', description: 'Cum recunoști bullying-ul', icon: BookOpen, category: 'Învață despre Bullying', color: 'from-purple-500 to-pink-500' },
  { path: '/povesti-vedete', title: 'Povești Inspiraționale', description: 'Vedete care au depășit bullying-ul', icon: BookOpen, category: 'Învață despre Bullying', color: 'from-amber-500 to-yellow-500' },

  { path: '/how-to-react', title: 'Cum să Reacționezi', description: 'Strategii practice de răspuns', icon: BookOpen, category: 'Cum să te Protejezi', color: 'from-amber-500 to-orange-500' },
  { path: '/get-help', title: 'Cum să Ceri Ajutor', description: 'Ghid pentru a vorbi cu adulții', icon: BookOpen, category: 'Cum să te Protejezi', color: 'from-green-500 to-emerald-500' },
  { path: '/bystanders', title: 'Pentru Martori', description: 'Cum să ajuți ca martor', icon: BookOpen, category: 'Cum să te Protejezi', color: 'from-teal-500 to-cyan-500' },

  { path: '/cyberbullying', title: 'Cyberbullying', description: 'Ghid complet pentru siguranța online', icon: BookOpen, category: 'Cyberbullying', color: 'from-red-500 to-orange-500' },

  { path: '/teste', title: 'Test Auto-Evaluare', description: 'Evaluează experiențele tale', icon: BookOpen, category: 'Teste', color: 'from-indigo-500 to-purple-500' },
  { path: '/empathy-test', title: 'Test Empatie', description: 'Descoperă nivelul tău de empatie', icon: BookOpen, category: 'Teste', color: 'from-pink-500 to-rose-500' },
  { path: '/personality-test', title: 'Test Personalitate', description: 'Stilul tău de reacție la conflicte', icon: BookOpen, category: 'Teste', color: 'from-violet-500 to-purple-500' },
  { path: '/resilience-test', title: 'Test Reziliență', description: 'Cât de bine faci față provocărilor', icon: BookOpen, category: 'Teste', color: 'from-emerald-500 to-green-500' },
  { path: '/knowledge-quiz', title: 'Quiz Cunoștințe', description: 'Testează-ți cunoștințele', icon: BookOpen, category: 'Teste', color: 'from-amber-500 to-yellow-500' },

  { path: '/contact', title: 'Contact și Urgențe', description: 'Numere utile și resurse', icon: BookOpen, category: 'Ajutor', color: 'from-rose-500 to-pink-500' },
];

function getNextResource(currentPath: string): ResourceNavItem | null {
  const currentIndex = educationalResources.findIndex(r => r.path === currentPath);
  if (currentIndex === -1 || currentIndex === educationalResources.length - 1) {
    return null;
  }
  return educationalResources[currentIndex + 1];
}

function getPreviousResource(currentPath: string): ResourceNavItem | null {
  const currentIndex = educationalResources.findIndex(r => r.path === currentPath);
  if (currentIndex <= 0) {
    return null;
  }
  return educationalResources[currentIndex - 1];
}

interface NextResourceProps {
  currentPath: string;
}

export function NextResource({ currentPath }: NextResourceProps) {
  const nextResource = getNextResource(currentPath);
  const prevResource = getPreviousResource(currentPath);

  if (!nextResource && !prevResource) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mt-12 pt-8 border-t"
    >
      <div className="flex flex-col sm:flex-row gap-4">
        {prevResource && (
          <Link to={prevResource.path} className="flex-1">
            <div className="group p-4 rounded-xl border bg-card hover:bg-muted/50 transition-all hover:border-primary/50">
              <div className="flex items-center gap-3">
                <ArrowLeft className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Resursa anterioară</p>
                  <p className="font-medium truncate group-hover:text-primary transition-colors">
                    {prevResource.title}
                  </p>
                </div>
              </div>
            </div>
          </Link>
        )}

        {nextResource && (
          <Link to={nextResource.path} className="flex-1">
            <div className={`group p-4 rounded-xl border bg-gradient-to-br ${nextResource.color} text-white transition-all hover:shadow-lg`}>
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/80 mb-1">Continuă cu</p>
                  <p className="font-semibold truncate">
                    {nextResource.title}
                  </p>
                  <p className="text-sm text-white/80 mt-1 truncate">
                    {nextResource.description}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 flex-shrink-0" />
              </div>
            </div>
          </Link>
        )}
      </div>

      
      <div className="mt-6 text-center">
        <Link to="/resurse">
          <Button variant="outline" size="lg">
            <BookOpen className="h-4 w-4 mr-2" />
            Înapoi la toate resursele
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
