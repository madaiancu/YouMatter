import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { moodAPI } from '@/services/api';
import {
  ArrowRight, Calendar, TrendingUp, AlertTriangle, MessageCircle, Check,
  Download, Target, Plus, Trash2, ChevronDown, ChevronUp, Sparkles,
  Award, Flame, CalendarDays
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const emojis = [
  { emoji: 'ðŸ˜¢', label: 'Foarte rău', value: 1, color: 'from-red-400 to-red-500' },
  { emoji: 'ðŸ˜”', label: 'Nu prea bine', value: 2, color: 'from-orange-400 to-orange-500' },
  { emoji: 'ðŸ˜', label: 'Ok', value: 3, color: 'from-yellow-400 to-yellow-500' },
  { emoji: 'ðŸ™‚', label: 'Bine', value: 4, color: 'from-green-400 to-green-500' },
  { emoji: 'ðŸ˜„', label: 'Foarte bine', value: 5, color: 'from-emerald-400 to-teal-500' }
];

const feelings = [
  'Fericit/ă', 'Calm/ă', 'Energic/ă', 'Motivat/ă', 'Recunoscător/oare',
  'Stresat/ă', 'Anxios/oasă', 'Trist/ă', 'Furios/oasă',
  'Singur/ă', 'Speriat/ă', 'Confuz/ă', 'Obosit/ă', 'Copleșit/ă'
];

interface MoodEntry {
  date: string;
  emoji: number;
  score: number;
  feelings: string[];
  notes: string;
}

interface Goal {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

function MoodTrackerPage() {
  const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
  const [moodScore, setMoodScore] = useState([5]);
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<'checkin' | 'history' | 'goals'>('checkin');

  useEffect(() => {

    const loadMoodHistory = async () => {
      try {
        const data = await moodAPI.getHistory(30);
        if (data && Array.isArray(data)) {

          const transformedHistory = data.map((entry: any) => ({
            date: entry.createdAt,
            emoji: moodToEmoji(entry.mood),
            score: entry.score,
            feelings: entry.emotions || [],
            notes: entry.notes || ''
          }));
          setMoodHistory(transformedHistory);

          localStorage.setItem('youmatter_mood_history', JSON.stringify(transformedHistory));
        }
      } catch (error) {
        console.error('Failed to load mood history from backend:', error);

        const savedMood = localStorage.getItem('youmatter_mood_history');
        if (savedMood) {
          setMoodHistory(JSON.parse(savedMood));
        }
      }
    };

    loadMoodHistory();

    const savedGoals = localStorage.getItem('youmatter_wellness_goals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    }
  }, []);

  const moodToEmoji = (mood: string): number => {
    const moodMap: Record<string, number> = {
      'FOARTE_RAU': 1,
      'RAU': 2,
      'NEUTRU': 3,
      'BINE': 4,
      'FOARTE_BINE': 5
    };
    return moodMap[mood] || 3;
  };

  const emojiToMood = (emoji: number): string => {
    const emojiMap: Record<number, string> = {
      1: 'FOARTE_RAU',
      2: 'RAU',
      3: 'NEUTRU',
      4: 'BINE',
      5: 'FOARTE_BINE'
    };
    return emojiMap[emoji] || 'NEUTRU';
  };

  const todayEntry = moodHistory.find(entry =>
    new Date(entry.date).toDateString() === new Date().toDateString()
  );

  useEffect(() => {
    if (todayEntry) {
      setSubmitted(true);
    }
  }, [todayEntry]);

  const toggleFeeling = (feeling: string) => {
    setSelectedFeelings(prev =>
      prev.includes(feeling) ? prev.filter(f => f !== feeling) : [...prev, feeling]
    );
  };

  const handleSubmit = async () => {
    if (selectedEmoji === null) {
      toast.error('Te rugăm să selectezi cum te simți');
      return;
    }

    const entry: MoodEntry = {
      date: new Date().toISOString(),
      emoji: selectedEmoji,
      score: moodScore[0],
      feelings: selectedFeelings,
      notes
    };

    try {

      await moodAPI.save({
        mood: emojiToMood(selectedEmoji) as any,
        score: moodScore[0],
        notes: notes || undefined,
        emotions: selectedFeelings.length > 0 ? selectedFeelings : undefined
      });

      const newHistory = [entry, ...moodHistory.filter(e =>
        new Date(e.date).toDateString() !== new Date().toDateString()
      )];
      setMoodHistory(newHistory);
      localStorage.setItem('youmatter_mood_history', JSON.stringify(newHistory));

      const chartHistory = JSON.parse(localStorage.getItem('moodHistory') || '[]');
      chartHistory.push({ date: new Date().toISOString(), mood: selectedEmoji });
      localStorage.setItem('moodHistory', JSON.stringify(chartHistory.slice(-30)));

      setSubmitted(true);
      toast.success('Starea ta a fost salvată! ðŸŽ‰');
    } catch (error) {
      console.error('Failed to save mood:', error);
      toast.error('Nu am putut salva. Încearcă din nou.');
    }
  };

  const addGoal = () => {
    if (!newGoal.trim()) return;

    const goal: Goal = {
      id: Date.now().toString(),
      text: newGoal,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const updatedGoals = [goal, ...goals];
    setGoals(updatedGoals);
    localStorage.setItem('youmatter_wellness_goals', JSON.stringify(updatedGoals));
    setNewGoal('');
    toast.success('Goal adăugat!');
  };

  const toggleGoal = (id: string) => {
    const updatedGoals = goals.map(g =>
      g.id === id ? { ...g, completed: !g.completed } : g
    );
    setGoals(updatedGoals);
    localStorage.setItem('youmatter_wellness_goals', JSON.stringify(updatedGoals));
  };

  const deleteGoal = (id: string) => {
    const updatedGoals = goals.filter(g => g.id !== id);
    setGoals(updatedGoals);
    localStorage.setItem('youmatter_wellness_goals', JSON.stringify(updatedGoals));
  };

  const exportData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      moodHistory,
      goals,
      stats: calculateStats()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youmatter-mood-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Datele au fost exportate!');
  };

  const calculateStats = () => {
    if (moodHistory.length === 0) return null;

    const last7Days = moodHistory.filter(e => {
      const date = new Date(e.date);
      const now = new Date();
      const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    });

    const last30Days = moodHistory.filter(e => {
      const date = new Date(e.date);
      const now = new Date();
      const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 30;
    });

    const avg7 = last7Days.length > 0
      ? last7Days.reduce((sum, e) => sum + e.emoji, 0) / last7Days.length
      : 0;
    const avg30 = last30Days.length > 0
      ? last30Days.reduce((sum, e) => sum + e.emoji, 0) / last30Days.length
      : 0;

    let streak = 0;
    const sortedHistory = [...moodHistory].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    for (let i = 0; i < sortedHistory.length; i++) {
      const entryDate = new Date(sortedHistory[i].date).toDateString();
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);

      if (entryDate === expectedDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }

    const goodDays = last30Days.filter(e => e.emoji >= 4).length;
    const difficultDays = last30Days.filter(e => e.emoji <= 2).length;

    return { avg7, avg30, streak, goodDays, difficultDays, total: moodHistory.length };
  };

  const stats = calculateStats();

  const chartData = moodHistory
    .slice(0, 30)
    .reverse()
    .map(entry => ({
      date: new Date(entry.date).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' }),
      mood: entry.emoji,
      score: entry.score
    }));

  const resetForm = () => {
    setSelectedEmoji(null);
    setMoodScore([5]);
    setSelectedFeelings([]);
    setNotes('');
    setSubmitted(false);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="text-sm font-medium">{payload[0].payload.date}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl">{emojis[payload[0].value - 1]?.emoji}</span>
            <span className="text-sm text-muted-foreground">{emojis[payload[0].value - 1]?.label}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Mood Tracker ðŸŒˆ
            </h1>
            <p className="text-muted-foreground">
              Urmărește-ți starea emoțională și setează goal-uri pentru bunăstare
            </p>
          </motion.div>

          
          {stats && stats.total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
              <Card className="p-4 text-center bg-gradient-to-br from-orange-500/10 to-amber-500/10 border-orange-500/20">
                <Flame className="h-6 w-6 mx-auto text-orange-500 mb-2" />
                <p className="text-2xl font-bold text-foreground">{stats.streak}</p>
                <p className="text-xs text-muted-foreground">Zile consecutive</p>
              </Card>
              <Card className="p-4 text-center bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
                <TrendingUp className="h-6 w-6 mx-auto text-green-500 mb-2" />
                <p className="text-2xl font-bold text-foreground">{stats.avg7.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Media 7 zile</p>
              </Card>
              <Card className="p-4 text-center bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20">
                <Award className="h-6 w-6 mx-auto text-blue-500 mb-2" />
                <p className="text-2xl font-bold text-foreground">{stats.goodDays}</p>
                <p className="text-xs text-muted-foreground">Zile bune (30z)</p>
              </Card>
              <Card className="p-4 text-center bg-gradient-to-br from-purple-500/10 to-violet-500/10 border-purple-500/20">
                <CalendarDays className="h-6 w-6 mx-auto text-purple-500 mb-2" />
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total înregistrări</p>
              </Card>
            </motion.div>
          )}

          
          <div className="flex gap-2 mb-6 bg-muted p-1 rounded-lg">
            {[
              { id: 'checkin', label: 'Check-in', icon: Sparkles },
              { id: 'history', label: 'Istoric', icon: Calendar },
              { id: 'goals', label: 'Goal-uri', icon: Target }
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'ghost'}
                onClick={() => setActiveTab(tab.id as any)}
                className="flex-1"
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </Button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            
            {activeTab === 'checkin' && (
              <motion.div
                key="checkin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {submitted || todayEntry ? (
                  <Card className="p-8 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' }}
                    >
                      <span className="text-6xl mb-4 block">
                        {emojis[(todayEntry?.emoji || selectedEmoji || 3) - 1]?.emoji}
                      </span>
                      <h2 className="text-2xl font-bold text-foreground mb-2">
                        Check-in de astăzi completat! âœ¨
                      </h2>
                      <p className="text-muted-foreground mb-6">
                        Mulțumim că ai avut grijă de tine. Revino mâine!
                      </p>
                      <div className="flex gap-3 justify-center">
                        <Link to="/chat">
                          <Button variant="outline">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat cu YouMatter
                          </Button>
                        </Link>
                        <Button onClick={() => setActiveTab('history')}>
                          Vezi Istoricul
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </motion.div>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    
                    <Card className="p-6">
                      <h2 className="text-lg font-semibold text-foreground mb-4 text-center">
                        Cum te simți astăzi?
                      </h2>
                      <div className="flex justify-center gap-3">
                        {emojis.map((item) => (
                          <motion.button
                            key={item.value}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedEmoji(item.value)}
                            className={`p-3 rounded-xl transition-all ${
                              selectedEmoji === item.value
                                ? `bg-gradient-to-br ${item.color} shadow-lg`
                                : 'hover:bg-muted'
                            }`}
                          >
                            <span className="text-4xl block">{item.emoji}</span>
                            <span className="text-xs text-muted-foreground mt-1 block">
                              {item.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </Card>

                    <Card className="p-6">
                      <h2 className="text-lg font-semibold text-foreground mb-4">
                        Pe o scară de la 1 la 10
                      </h2>
                      <div className="px-4">
                        <Slider
                          value={moodScore}
                          onValueChange={setMoodScore}
                          max={10}
                          min={1}
                          step={1}
                          className="mb-4"
                        />
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Foarte rău</span>
                          <span className="text-2xl font-bold text-primary">{moodScore[0]}</span>
                          <span className="text-muted-foreground">Foarte bine</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-6">
                      <h2 className="text-lg font-semibold text-foreground mb-4">
                        Ce simți? (opțional)
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {feelings.map((feeling) => (
                          <motion.button
                            key={feeling}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => toggleFeeling(feeling)}
                            className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                              selectedFeelings.includes(feeling)
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}
                          >
                            {feeling}
                          </motion.button>
                        ))}
                      </div>
                    </Card>

                    
                    <Card className="p-6">
                      <h2 className="text-lg font-semibold text-foreground mb-4">
                        Note (opțional)
                      </h2>
                      <Textarea
                        placeholder="Ce s-a întâmplat azi? Ce ai pe suflet?..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="min-h-[100px]"
                      />
                    </Card>

                    {selectedEmoji === null && (
                      <p className="text-sm text-muted-foreground text-center">
                        Selectează întâi emoji-ul de sus, apoi salvează check-in-ul.
                      </p>
                    )}
                    <Button
                      onClick={handleSubmit}
                      size="lg"
                      className="w-full"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Salvează Check-in
                    </Button>
                  </div>
                )}
              </motion.div>
            )}

            
            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                
                {chartData.length > 0 && (
                  <Card className="p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        Evoluția stării tale
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-0 pb-0">
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData}>
                            <defs>
                              <linearGradient id="moodGradientFull" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis
                              dataKey="date"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                              interval={Math.floor(chartData.length / 7)}
                            />
                            <YAxis
                              domain={[1, 5]}
                              ticks={[1, 2, 3, 4, 5]}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                              tickFormatter={(value) => emojis[value - 1]?.emoji || ''}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                              type="monotone"
                              dataKey="mood"
                              stroke="hsl(var(--primary))"
                              strokeWidth={2}
                              fill="url(#moodGradientFull)"
                              dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                
                <div className="flex justify-end">
                  <Button variant="outline" onClick={exportData}>
                    <Download className="h-4 w-4 mr-2" />
                    Exportă Date
                  </Button>
                </div>

                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      Istoric Complet
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {moodHistory.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Nu ai înregistrări încă. Fă primul check-in!
                      </p>
                    ) : (
                      <>
                        {(showAllHistory ? moodHistory : moodHistory.slice(0, 7)).map((entry, index) => (
                          <motion.div
                            key={entry.date}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <span className="text-3xl">{emojis[entry.emoji - 1]?.emoji}</span>
                                <div>
                                  <p className="font-medium text-foreground">
                                    {new Date(entry.date).toLocaleDateString('ro-RO', {
                                      weekday: 'long',
                                      day: 'numeric',
                                      month: 'long',
                                      year: new Date(entry.date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                                    })}
                                  </p>
                                  {entry.feelings.length > 0 && (
                                    <p className="text-sm text-muted-foreground">
                                      {entry.feelings.join(', ')}
                                    </p>
                                  )}
                                  {entry.notes && (
                                    <p className="text-sm text-muted-foreground mt-1 italic">
                                      "{entry.notes.slice(0, 50)}{entry.notes.length > 50 ? '...' : ''}"
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className={`text-lg font-bold ${
                                  entry.emoji >= 4 ? 'text-green-500' :
                                  entry.emoji === 3 ? 'text-yellow-500' : 'text-red-500'
                                }`}>
                                  {entry.score}/10
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}

                        {moodHistory.length > 7 && (
                          <Button
                            variant="ghost"
                            onClick={() => setShowAllHistory(!showAllHistory)}
                            className="w-full"
                          >
                            {showAllHistory ? (
                              <>
                                <ChevronUp className="h-4 w-4 mr-2" />
                                Arată mai puțin
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-4 w-4 mr-2" />
                                Arată toate ({moodHistory.length} înregistrări)
                              </>
                            )}
                          </Button>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            
            {activeTab === 'goals' && (
              <motion.div
                key="goals"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <Card className="p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Setează un Goal de Bunăstare
                  </h2>
                  <div className="flex gap-2">
                    <Input
                      placeholder="ex: Vreau să vorbesc cu un adult de încredere..."
                      value={newGoal}
                      onChange={(e) => setNewGoal(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                    />
                    <Button onClick={addGoal}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mt-4 text-sm text-muted-foreground">
                    <p className="font-medium mb-2">Idei de goal-uri:</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        'Să fac 3 check-in-uri pe săptămână',
                        'Să vorbesc cu un prieten când mă simt rău',
                        'Să practic respirația când sunt stresat',
                        'Să cer ajutor când am nevoie'
                      ].map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant="outline"
                          size="sm"
                          onClick={() => setNewGoal(suggestion)}
                          className="text-xs"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Award className="h-5 w-5 text-primary" />
                        Goal-urile Tale
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {goals.filter(g => g.completed).length}/{goals.length} completate
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {goals.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Nu ai goal-uri încă. Adaugă primul!
                      </p>
                    ) : (
                      goals.map((goal, index) => (
                        <motion.div
                          key={goal.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`p-4 rounded-xl border transition-all ${
                            goal.completed
                              ? 'bg-green-500/10 border-green-500/20'
                              : 'bg-muted/50 border-border hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => toggleGoal(goal.id)}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                goal.completed
                                  ? 'bg-green-500 border-green-500'
                                  : 'border-muted-foreground hover:border-primary'
                              }`}
                            >
                              {goal.completed && <Check className="h-4 w-4 text-white" />}
                            </button>
                            <span className={`flex-1 ${goal.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                              {goal.text}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteGoal(goal.id)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </CardContent>
                </Card>

                
                {goals.filter(g => g.completed).length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-violet-500/10 border border-primary/20 text-center"
                  >
                    <Sparkles className="h-8 w-8 mx-auto text-primary mb-3" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Ești pe drumul cel bun! ðŸŒŸ
                    </h3>
                    <p className="text-muted-foreground">
                      Ai completat {goals.filter(g => g.completed).length} goal-uri.
                      Fiecare pas mic contează pentru bunăstarea ta!
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

export default function MoodTracker() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <MoodTrackerPage />
    </ProtectedRoute>
  );
}
