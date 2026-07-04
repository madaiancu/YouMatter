import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Minus, Calendar, Smile, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { moodAPI } from '@/services/api';

interface MoodEntry {
  id: string;
  mood: string;
  score: number;
  createdAt: string;
}

interface ChartData {
  date: string;
  dateLabel: string;
  mood: number;
  emoji: string;
}

const moodToNumber: Record<string, number> = {
  'FOARTE_RAU': 1,
  'RAU': 2,
  'NEUTRU': 3,
  'BINE': 4,
  'FOARTE_BINE': 5,
};

const moodEmojis: Record<number, string> = {
  1: 'ðŸ˜¢',
  2: 'ðŸ˜Ÿ',
  3: 'ðŸ˜',
  4: 'ðŸ˜Š',
  5: 'ðŸ˜„',
};

const moodLabels: Record<number, string> = {
  1: 'Foarte rău',
  2: 'Nu prea bine',
  3: 'Ok',
  4: 'Bine',
  5: 'Excelent',
};

const moodColors: Record<number, string> = {
  1: '#ef4444',
  2: '#f97316',
  3: '#eab308',
  4: '#22c55e',
  5: '#14b8a6',
};

export function MoodChart() {
  const [period, setPeriod] = useState<7 | 30>(7);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [stats, setStats] = useState({ avg: 0, trend: 0, best: 0, worst: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMoodHistory = async () => {
      setLoading(true);
      try {
        const moodHistory: MoodEntry[] = await moodAPI.getHistory(period);

        const now = new Date();
        const data: ChartData[] = [];

        for (let i = period - 1; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];

          const entry = moodHistory.find(e => e.createdAt.split('T')[0] === dateStr);
          const moodValue = entry ? moodToNumber[entry.mood] || 0 : 0;

          data.push({
            date: dateStr,
            dateLabel: date.toLocaleDateString('ro-RO', {
              day: 'numeric',
              month: period === 30 ? 'short' : 'short',
              weekday: period === 7 ? 'short' : undefined
            }),
            mood: moodValue,
            emoji: moodValue ? moodEmojis[moodValue] : '',
          });
        }

        setChartData(data);

        const validEntries = data.filter(d => d.mood > 0);
        if (validEntries.length > 0) {
          const avg = validEntries.reduce((sum, d) => sum + d.mood, 0) / validEntries.length;
          const best = Math.max(...validEntries.map(d => d.mood));
          const worst = Math.min(...validEntries.map(d => d.mood));

          const recentEntries = validEntries.slice(-3);
          const olderEntries = validEntries.slice(0, 3);
          const recentAvg = recentEntries.length > 0
            ? recentEntries.reduce((sum, d) => sum + d.mood, 0) / recentEntries.length
            : 0;
          const olderAvg = olderEntries.length > 0
            ? olderEntries.reduce((sum, d) => sum + d.mood, 0) / olderEntries.length
            : 0;
          const trend = recentAvg - olderAvg;

          setStats({ avg, trend, best, worst });
        } else {
          setStats({ avg: 0, trend: 0, best: 0, worst: 0 });
        }
      } catch (error) {
        console.error('Error fetching mood history:', error);
        setChartData([]);
        setStats({ avg: 0, trend: 0, best: 0, worst: 0 });
      } finally {
        setLoading(false);
      }
    };

    fetchMoodHistory();
  }, [period]);

  const hasData = chartData.some(d => d.mood > 0);
  const TrendIcon = stats.trend > 0.2 ? TrendingUp : stats.trend < -0.2 ? TrendingDown : Minus;
  const trendColor = stats.trend > 0.2 ? 'text-green-500' : stats.trend < -0.2 ? 'text-red-500' : 'text-muted-foreground';

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length && payload[0].value > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="text-sm font-medium">{data.dateLabel}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl">{data.emoji}</span>
            <span className="text-sm text-muted-foreground">{moodLabels[data.mood]}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Smile className="h-5 w-5 text-primary" />
            Evoluția stării de spirit
          </CardTitle>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={period === 7 ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPeriod(7)}
              className="h-7 px-3 text-xs"
            >
              7 zile
            </Button>
            <Button
              variant={period === 30 ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPeriod(30)}
              className="h-7 px-3 text-xs"
            >
              30 zile
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 mx-auto text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Se încarcă datele...</p>
          </div>
        ) : !hasData ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-2">Nu ai înregistrări încă</p>
            <p className="text-sm text-muted-foreground">
              Completează check-in-ul zilnic pentru a vedea evoluția
            </p>
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-muted/50 text-center"
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  <span className="text-xl">{moodEmojis[Math.round(stats.avg)] || 'ðŸ˜'}</span>
                </div>
                <p className="text-xs text-muted-foreground">Media</p>
                <p className="text-sm font-semibold">{stats.avg.toFixed(1)}/5</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-3 rounded-xl bg-muted/50 text-center"
              >
                <div className="flex items-center justify-center mb-1">
                  <TrendIcon className={`h-5 w-5 ${trendColor}`} />
                </div>
                <p className="text-xs text-muted-foreground">Tendință</p>
                <p className={`text-sm font-semibold ${trendColor}`}>
                  {stats.trend > 0.2 ? 'În creștere' : stats.trend < -0.2 ? 'În scădere' : 'Stabilă'}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-3 rounded-xl bg-muted/50 text-center"
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  <span className="text-sm">{moodEmojis[stats.worst]}</span>
                  <span className="text-muted-foreground">â†’</span>
                  <span className="text-sm">{moodEmojis[stats.best]}</span>
                </div>
                <p className="text-xs text-muted-foreground">Interval</p>
                <p className="text-sm font-semibold">{stats.worst} - {stats.best}</p>
              </motion.div>
            </div>

            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="h-48"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.filter(d => d.mood > 0)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="dateLabel"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    interval={period === 30 ? 4 : 0}
                  />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => moodEmojis[value] || ''}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="mood"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#moodGradient)"
                    dot={(props: any) => {
                      const { cx, cy, payload } = props;
                      if (!payload.mood) return null;
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={4}
                          fill={moodColors[payload.mood]}
                          stroke="hsl(var(--background))"
                          strokeWidth={2}
                        />
                      );
                    }}
                    activeDot={{ r: 6, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            
            <div className="flex justify-center gap-2 mt-4 flex-wrap">
              {Object.entries(moodEmojis).map(([value, emoji]) => (
                <div key={value} className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span>{emoji}</span>
                  <span className="hidden sm:inline">{moodLabels[Number(value)]}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
