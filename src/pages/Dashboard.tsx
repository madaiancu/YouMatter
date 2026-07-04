import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle, BookOpen, TrendingUp, Clock, Plus, ChevronRight, Heart, Loader2, BellRing, Wind, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { MoodChart, BreathingExercise, PositiveWordsPause } from '@/components/wellbeing';
import { conversationsAPI, followUpsAPI } from '@/services/api';

interface Conversation {
  id: string;
  title: string;
  lastMessageAt: string | null;
  updatedAt: string;
  isActive: boolean;
  _count?: { messages: number };
}

const resources = [
  {
    title: 'Ce este bullying-ul?',
    description: 'Învață să recunoști diferitele forme de bullying',
    icon: BookOpen,
    link: '/about-bullying',
  },
  {
    title: 'Cum să ceri ajutor',
    description: 'Pași pentru a vorbi cu un adult de încredere',
    icon: Heart,
    link: '/get-help',
  },
  {
    title: 'Monitorizare emoțională',
    description: 'Check-in zilnic și tehnici de relaxare',
    icon: TrendingUp,
    link: '/mood-tracker',
  },
];

function DashboardPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [pendingFollowUpCount, setPendingFollowUpCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const [data, dueFollowUps] = await Promise.all([
          conversationsAPI.getAll(),
          followUpsAPI.getPending(),
        ]);
        setConversations(data || []);
        setPendingFollowUpCount(dueFollowUps?.length || 0);
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Recent';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Astăzi';
    if (days === 1) return 'Ieri';
    if (days < 7) return `Acum ${days} zile`;
    return date.toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">
            Bună, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-muted-foreground">
            Cum te simți astăzi? Suntem aici pentru tine.
          </p>
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 space-y-4"
        >
          <Link to="/chat">
            <Button size="lg" className="gradient-bg shadow-soft h-14 text-lg">
              <Plus className="mr-2 h-5 w-5" />
              Conversație nouă
            </Button>
          </Link>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="lg"
              className="h-12 border-primary/20 bg-primary/5 hover:bg-primary/10"
              onClick={() => setBreathingOpen(true)}
            >
              <Wind className="mr-2 h-5 w-5 text-primary" />
              Respiră
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10"
              onClick={() => setPauseOpen(true)}
            >
              <Leaf className="mr-2 h-5 w-5 text-emerald-600" />
              Pauză de 1 minut
            </Button>
          </div>
        </motion.div>

        <BreathingExercise isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
        <PositiveWordsPause isOpen={pauseOpen} onClose={() => setPauseOpen(false)} />

        {pendingFollowUpCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-8"
          >
            <Card className="border-amber-500/40 bg-amber-500/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <BellRing className="h-5 w-5 text-amber-600" />
                    <div>
                      <p className="font-medium">Ai follow-up-uri de răspuns</p>
                      <p className="text-sm text-muted-foreground">
                        Deschide chat-ul pentru a răspunde.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Total: {pendingFollowUpCount}</Badge>
                    <Link to="/chat">
                      <Button size="sm">Deschide chat</Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            
            <MoodChart />

            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  Conversațiile tale
                </CardTitle>
                <span className="text-sm text-muted-foreground">
                  {conversations.length} total
                </span>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-8 w-8 mx-auto text-primary animate-spin mb-4" />
                    <p className="text-muted-foreground">Se încarcă conversațiile...</p>
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">Nu ai nicio conversație încă</p>
                    <Link to="/chat">
                      <Button variant="link" className="mt-2">
                        Începe prima conversație
                      </Button>
                    </Link>
                  </div>
                ) : (
                  conversations.map((conversation, index) => (
                    <motion.div
                      key={conversation.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                    >
                      <Link to={`/chat?id=${conversation.id}`}>
                        <div className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors group">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium truncate">
                                  {conversation.title || 'Conversație'}
                                </h3>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                    conversation.isActive
                                      ? 'bg-success/10 text-success'
                                      : 'bg-muted-foreground/10 text-muted-foreground'
                                  }`}
                                >
                                  {conversation.isActive ? 'Activ' : 'Închis'}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground truncate">
                                {conversation._count?.messages || 0} mesaje
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              {formatDate(conversation.lastMessageAt || conversation.updatedAt)}
                              <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>

          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Progresul tău
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-3xl font-bold gradient-text">
                      {conversations.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Conversații</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-3xl font-bold gradient-text">
                      {conversations.filter((c) => c.isActive).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Resurse recomandate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {resources.map((resource, index) => (
                  <motion.div
                    key={resource.title}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                  >
                    <Link to={resource.link}>
                      <div className="p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors group flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <resource.icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium truncate">
                            {resource.title}
                          </h4>
                          <p className="text-xs text-muted-foreground truncate">
                            {resource.description}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <DashboardPage />
    </ProtectedRoute>
  );
}
