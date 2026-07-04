import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { interventionsAPI } from '@/services/api';

interface Intervention {
  id: string;
  title: string;
  clasa: string;
  date: Date;
  time: string;
  type: 'discutie' | 'preventie' | 'monitorizare' | 'parinti';
  description?: string;
}

const typeColors: Record<string, string> = {
  discutie: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  preventie: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
  monitorizare: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  parinti: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
};

const typeLabels: Record<string, string> = {
  discutie: 'Discuție',
  preventie: 'Prevenție',
  monitorizare: 'Monitorizare',
  parinti: 'Părinți',
};

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedScheduleDate, setSelectedScheduleDate] = useState(new Date());
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [newIntervention, setNewIntervention] = useState({
    title: '',
    clasa: '',
    time: '10:00',
    type: 'discutie' as const,
    description: '',
  });

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthNames = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];
  const dayNames = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const buildScheduledDate = () => {
    const [h, m] = newIntervention.time.split(':').map((n) => parseInt(n, 10));
    return new Date(
      selectedScheduleDate.getFullYear(),
      selectedScheduleDate.getMonth(),
      selectedScheduleDate.getDate(),
      Number.isNaN(h) ? 0 : h,
      Number.isNaN(m) ? 0 : m,
      0
    );
  };

  const selectScheduleDay = (day: number) => {
    setSelectedScheduleDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    );
  };

  const isSelectedDay = (day: number) => {
    return (
      selectedScheduleDate.getDate() === day &&
      selectedScheduleDate.getMonth() === currentDate.getMonth() &&
      selectedScheduleDate.getFullYear() === currentDate.getFullYear()
    );
  };

  const formatDateInputValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const loadInterventions = async () => {
      setIsLoading(true);
      try {
        const result = await interventionsAPI.getAll();
        const mapped = result.map((item: any) => {
          const scheduledDate = new Date(item.scheduledFor);
          return {
            id: item.id,
            title: item.title,
            clasa: item.className || '-',
            date: scheduledDate,
            time: scheduledDate.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }),
            type: (item.interventionType || 'discutie') as Intervention['type'],
            description: item.description || undefined,
          };
        });
        setInterventions(mapped);
      } catch (error: any) {
        toast.error(error?.message || 'Nu am putut încărca calendarul.');
      } finally {
        setIsLoading(false);
      }
    };

    loadInterventions();
  }, []);

  const getInterventionsForDay = (day: number) => {
    return interventions.filter(i => {
      const iDate = new Date(i.date);
      return iDate.getDate() === day &&
             iDate.getMonth() === currentDate.getMonth() &&
             iDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const addIntervention = async () => {
    if (!newIntervention.title || !newIntervention.clasa) {
      toast.error('Completează toate câmpurile obligatorii');
      return;
    }
    try {
      const scheduledFor = buildScheduledDate();
      if (scheduledFor.getTime() < Date.now()) {
        toast.error('Nu poți programa intervenții în trecut. Alege o zi/oră viitoare.');
        return;
      }

      const created = await interventionsAPI.create({
        title: newIntervention.title,
        className: newIntervention.clasa,
        interventionType: newIntervention.type,
        scheduledFor: scheduledFor.toISOString(),
        description: newIntervention.description || undefined,
      });

      const createdDate = new Date(created.scheduledFor);
      const intervention: Intervention = {
        id: created.id,
        title: created.title,
        clasa: created.className || '-',
        date: createdDate,
        time: createdDate.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }),
        type: (created.interventionType || 'discutie') as Intervention['type'],
        description: created.description || undefined,
      };

      setInterventions((prev) => [...prev, intervention].sort((a, b) => a.date.getTime() - b.date.getTime()));
      setShowAddDialog(false);
      setNewIntervention({ title: '', clasa: '', time: '10:00', type: 'discutie', description: '' });
      toast.success('Intervenție programată cu succes!');
    } catch (error: any) {
      toast.error(error?.message || 'Nu am putut programa intervenția.');
    }
  };

  const today = new Date();
  const isToday = (day: number) =>
    day === today.getDate() &&
    currentDate.getMonth() === today.getMonth() &&
    currentDate.getFullYear() === today.getFullYear();

  const upcomingInterventions = interventions
    .filter(i => {
      const diff = i.date.getTime() - today.getTime();
      return diff >= 0 && diff <= 7 * 86400000;
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Calendar Intervenții
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium min-w-[150px] text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="text-sm text-muted-foreground mb-4">Se încarcă intervențiile...</div>
          )}
          
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          
          <div className="grid grid-cols-7 gap-1">
            
            {Array.from({ length: firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1 }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square p-1" />
            ))}

            
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayInterventions = getInterventionsForDay(day);
              const selected = isSelectedDay(day);
              return (
                <motion.div
                  key={day}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => selectScheduleDay(day)}
                  className={`aspect-square p-1 rounded-lg border cursor-pointer transition-colors ${
                    isToday(day)
                      ? 'bg-primary/10 border-primary'
                      : selected
                        ? 'bg-primary/20 border-primary ring-1 ring-primary'
                        : 'border-border/50 hover:bg-muted/50'
                  }`}
                >
                  <div className="h-full flex flex-col">
                    <span className={`text-sm font-medium ${isToday(day) ? 'text-primary' : ''}`}>
                      {day}
                    </span>
                    <div className="flex-1 overflow-hidden">
                      {dayInterventions.slice(0, 2).map(intervention => (
                        <div
                          key={intervention.id}
                          className={`text-[10px] px-1 rounded truncate mb-0.5 ${typeColors[intervention.type]}`}
                        >
                          {intervention.clasa}
                        </div>
                      ))}
                      {dayInterventions.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">+{dayInterventions.length - 2}</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
            {Object.entries(typeLabels).map(([key, label]) => (
              <div key={key} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded ${typeColors[key]}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      
      <div className="space-y-6">
        
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Programează Intervenție
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Programează Intervenție Nouă</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Data: {selectedScheduleDate.toLocaleDateString('ro-RO', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Data</label>
                <Input
                  type="date"
                  value={formatDateInputValue(selectedScheduleDate)}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const [year, month, day] = e.target.value.split('-').map(Number);
                    setSelectedScheduleDate(new Date(year, month - 1, day));
                    setCurrentDate(new Date(year, month - 1, 1));
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Titlu *</label>
                <Input
                  value={newIntervention.title}
                  onChange={(e) => setNewIntervention({ ...newIntervention, title: e.target.value })}
                  placeholder="ex: Discuție preventivă"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Clasa *</label>
                  <Input
                    value={newIntervention.clasa}
                    onChange={(e) => setNewIntervention({ ...newIntervention, clasa: e.target.value })}
                    placeholder="ex: 7B"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Ora</label>
                  <Input
                    type="time"
                    value={newIntervention.time}
                    onChange={(e) => setNewIntervention({ ...newIntervention, time: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Tip</label>
                <Select
                  value={newIntervention.type}
                  onValueChange={(v) => setNewIntervention({ ...newIntervention, type: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discutie">Discuție la clasă</SelectItem>
                    <SelectItem value="preventie">Activitate de prevenție</SelectItem>
                    <SelectItem value="monitorizare">Monitorizare caz</SelectItem>
                    <SelectItem value="parinti">Întâlnire părinți</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Descriere</label>
                <Textarea
                  value={newIntervention.description}
                  onChange={(e) => setNewIntervention({ ...newIntervention, description: e.target.value })}
                  placeholder="Detalii suplimentare..."
                />
              </div>
              <Button onClick={addIntervention} className="w-full">
                Programează
              </Button>
              {buildScheduledDate().getTime() < Date.now() && (
                <p className="text-xs text-destructive">
                  Ziua/ora selectată este în trecut. Programează o intervenție viitoare.
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Următoarele 7 zile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingInterventions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nu ai intervenții programate
              </p>
            ) : (
              upcomingInterventions.map(intervention => (
                <div key={intervention.id} className="p-3 rounded-lg bg-muted/50">
                  <div className="flex items-start justify-between mb-1">
                    <span className="font-medium text-sm">{intervention.title}</span>
                    <Badge className={typeColors[intervention.type]} variant="outline">
                      {typeLabels[intervention.type]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>Clasa {intervention.clasa}</span>
                    <span>•</span>
                    <span>{intervention.date.toLocaleDateString('ro-RO')}</span>
                    <span>•</span>
                    <span>{intervention.time}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
