import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Clock, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { followUpsAPI } from '@/services/api';

interface CounselorFollowUpCase {
  id: string;
  status: 'PENDING' | 'RESPONDED' | 'COMPLETED' | 'DECLINED';
  response: string | null;
  talkedToAdult: boolean | null;
  scheduledFor: string;
  createdAt: string;
  urgency: 'OVERDUE' | 'DUE_TODAY' | 'NORMAL';
  educationLevel: string;
  bullyingType: string | null;
  severity: string | null;
}

const severityLabel: Record<string, string> = {
  LOW: 'Scăzută',
  MEDIUM: 'Medie',
  HIGH: 'Ridicată',
  CRITICAL: 'Critică',
};

const bullyingTypeLabel: Record<string, string> = {
  VERBAL: 'Verbal',
  AMENINTARE: 'Amenințare',
  DISCRIMINARE: 'Discriminare',
  SEXUAL: 'Sexual',
  CYBER: 'Cyberbullying',
  DOXXING: 'Doxxing',
  SANTAJ: 'Șantaj',
  EXCLUDERE: 'Excludere',
  MIXT: 'Mixt',
  NONE: 'Nedetectat',
};

export function FollowUpSection() {
  const [cases, setCases] = useState<CounselorFollowUpCase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [urgentOnly, setUrgentOnly] = useState(false);

  useEffect(() => {
    const loadCases = async () => {
      setIsLoading(true);
      try {
        const data = await followUpsAPI.getCounselorCases();
        setCases(data);
      } catch (error) {
        console.error('Failed to load counselor follow-up cases:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCases();
  }, []);

  const urgentCount = useMemo(
    () => cases.filter((item) => item.urgency === 'OVERDUE' || item.urgency === 'DUE_TODAY').length,
    [cases]
  );
  const overdueCount = useMemo(
    () => cases.filter((item) => item.urgency === 'OVERDUE').length,
    [cases]
  );
  const dueTodayCount = useMemo(
    () => cases.filter((item) => item.urgency === 'DUE_TODAY').length,
    [cases]
  );
  const filteredCases = useMemo(
    () => (urgentOnly ? cases.filter((item) => item.urgency === 'OVERDUE' || item.urgency === 'DUE_TODAY') : cases),
    [cases, urgentOnly]
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Cazuri Follow-up (reale)
            {urgentCount > 0 && (
              <Badge variant="destructive">{urgentCount} urgente</Badge>
            )}
          </CardTitle>
          <Button
            size="sm"
            variant={urgentOnly ? 'default' : 'outline'}
            onClick={() => setUrgentOnly((prev) => !prev)}
          >
            {urgentOnly ? 'Arată toate' : 'Doar urgente'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Overdue: {overdueCount}
          </Badge>
          <Badge className="gap-1 bg-amber-500/20 text-amber-700 hover:bg-amber-500/20">
            <Clock className="h-3 w-3" />
            Due today: {dueTodayCount}
          </Badge>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Se încarcă follow-up-urile...</p>}

        {!isLoading && filteredCases.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {urgentOnly
              ? 'Nu există follow-up-uri urgente (overdue sau due today).'
              : 'Nu există follow-up-uri pentru școala ta.'}
          </p>
        )}

        {!isLoading &&
          filteredCases.map((item) => (
            <div key={item.id} className="rounded-lg border p-3 bg-muted/30">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs">{item.id}</span>
                  <Badge variant="outline">{item.educationLevel}</Badge>
                  <Badge>
                    {severityLabel[item.severity || ''] || item.severity || 'Necunoscut'}
                  </Badge>
                  <Badge variant="secondary">
                    {bullyingTypeLabel[item.bullyingType || ''] || item.bullyingType || 'Nedetectat'}
                  </Badge>
                  {item.urgency === 'OVERDUE' && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Overdue
                    </Badge>
                  )}
                  {item.urgency === 'DUE_TODAY' && (
                    <Badge className="gap-1 bg-amber-500/20 text-amber-700 hover:bg-amber-500/20">
                      <Clock className="h-3 w-3" />
                      Due today
                    </Badge>
                  )}
                </div>
                <Badge variant="outline">{item.status}</Badge>
              </div>

              <div className="mt-2 text-sm text-muted-foreground">
                <p>Programat: {new Date(item.scheduledFor).toLocaleString('ro-RO')}</p>
                <p>Răspuns elev: {item.response || 'Fără răspuns încă'}</p>
                <p>A vorbit cu adult: {item.talkedToAdult ? 'Da' : 'Nu / necunoscut'}</p>
              </div>
            </div>
          ))}
      </CardContent>
    </Card>
  );
}
