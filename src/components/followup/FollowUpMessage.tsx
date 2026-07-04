import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Check, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { followUpsAPI } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import {
  isFollowUpDoneThisSession,
  markFollowUpDoneThisSession,
} from '@/utils/followUpSession';

interface FollowUpMessageProps {
  onResponse?: (response: 'talked' | 'not_yet' | 'dont_want') => void;
}

interface PendingFollowUp {
  id: string;
  message: string;
  scheduledFor: string;
}

type MoodCheck = 'bine' | 'asa_si_asa' | 'rau';

const DEFAULT_FOLLOW_UP_MESSAGE =
  'Cum te simți azi? Ai reușit să vorbești cu un adult de încredere despre ce te-a supărat?';

export function FollowUpMessage({ onResponse }: FollowUpMessageProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [pendingFollowUp, setPendingFollowUp] = useState<PendingFollowUp | null>(null);
  const [selectedMood, setSelectedMood] = useState<MoodCheck | null>(null);
  const [moodStepDone, setMoodStepDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadPendingFollowUp = async () => {
    if (!user?.id || isFollowUpDoneThisSession(user.id)) {
      setPendingFollowUp(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const pending = await followUpsAPI.getPending();
      const items = Array.isArray(pending) ? pending : [];
      setPendingFollowUp(items[0] ?? null);
    } catch (error) {
      console.error('Failed to load pending follow-up:', error);
      setPendingFollowUp(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPendingFollowUp();
  }, [user?.id]);

  if (isLoading || !pendingFollowUp) return null;

  const messageText = pendingFollowUp.message || DEFAULT_FOLLOW_UP_MESSAGE;

  const handleResponse = (response: 'talked' | 'not_yet' | 'dont_want') => {
    const moodText =
      selectedMood === 'bine'
        ? 'Mă simt bine.'
        : selectedMood === 'asa_si_asa'
          ? 'Mă simt așa și așa.'
          : selectedMood === 'rau'
            ? 'Mă simt rău.'
            : '';

    const responseText =
      response === 'talked'
        ? `${moodText} Am vorbit deja cu un adult de încredere.`.trim()
        : response === 'not_yet'
          ? `${moodText} Nu am vorbit încă, dar voi încerca.`.trim()
          : `${moodText} Nu vreau să vorbesc despre asta acum.`.trim();

    const payload = {
      response: responseText,
      talkedToAdult: response === 'talked',
      responseType: response,
    };

    setIsSubmitting(true);
    followUpsAPI
      .respond(pendingFollowUp.id, payload)
      .then(() => {
        if (user?.id) {
          markFollowUpDoneThisSession(user.id);
        }
        onResponse?.(response);
        setPendingFollowUp(null);
      })
      .catch((error: any) => {
        toast({
          title: 'Eroare',
          description: error?.message || 'Nu am putut salva răspunsul la follow-up.',
          variant: 'destructive',
        });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-start mb-4"
    >
      <div className="max-w-[85%] sm:max-w-[75%]">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
            <Heart className="h-3 w-3 text-primary-foreground" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">YouMatter</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
            Follow-up
          </span>
        </div>
        <div className="bg-gradient-to-r from-primary/5 to-violet-500/5 border border-primary/20 rounded-2xl rounded-bl-md p-4">
          {!moodStepDone ? (
            <>
              <p className="text-sm leading-relaxed mb-4">
                Înainte de toate, ce mai faci acum? Cum te mai simți?
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={selectedMood === 'bine' ? 'default' : 'outline'}
                  onClick={() => setSelectedMood('bine')}
                >
                  Bine
                </Button>
                <Button
                  size="sm"
                  variant={selectedMood === 'asa_si_asa' ? 'default' : 'outline'}
                  onClick={() => setSelectedMood('asa_si_asa')}
                >
                  Așa și așa
                </Button>
                <Button
                  size="sm"
                  variant={selectedMood === 'rau' ? 'default' : 'outline'}
                  onClick={() => setSelectedMood('rau')}
                >
                  Rău
                </Button>
                <Button
                  size="sm"
                  onClick={() => setMoodStepDone(true)}
                  disabled={!selectedMood}
                >
                  Continuă
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed mb-4">
                {messageText}
              </p>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => handleResponse('talked')}
                  className="bg-green-500 hover:bg-green-600 text-white"
                  disabled={isSubmitting}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Da, am vorbit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResponse('not_yet')}
                  className="border-amber-500/50 text-amber-600 hover:bg-amber-500/10"
                  disabled={isSubmitting}
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Nu încă
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleResponse('dont_want')}
                  className="text-muted-foreground hover:text-foreground"
                  disabled={isSubmitting}
                >
                  <X className="h-4 w-4 mr-1" />
                  Nu vreau
                </Button>
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground mt-3">
            Răspunsul tău rămâne confidențial.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
