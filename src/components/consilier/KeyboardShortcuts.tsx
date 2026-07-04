import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Keyboard } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (tab: string) => void;
  onExport: () => void;
  onPrint: () => void;
}

export function KeyboardShortcuts({ open, onOpenChange, onNavigate, onExport, onPrint }: Props) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.altKey) {
        switch (e.key) {
          case '1':
            e.preventDefault();
            onNavigate('overview');
            break;
          case '2':
            e.preventDefault();
            onNavigate('cases');
            break;
          case '3':
            e.preventDefault();
            onNavigate('calendar');
            break;
          case '4':
            e.preventDefault();
            onNavigate('students');
            break;
          case '5':
            e.preventDefault();
            onNavigate('stats');
            break;
          case '6':
            e.preventDefault();
            onNavigate('tools');
            break;
        }
      }

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'e':
            e.preventDefault();
            onExport();
            break;
          case 'p':
            e.preventDefault();
            onPrint();
            break;
        }
      }

      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        onOpenChange(true);
      }

      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNavigate, onExport, onPrint, onOpenChange]);

  const shortcuts = [
    { keys: ['Alt', '1'], description: 'Prezentare generală' },
    { keys: ['Alt', '2'], description: 'Cazuri' },
    { keys: ['Alt', '3'], description: 'Calendar' },
    { keys: ['Alt', '4'], description: 'Clase' },
    { keys: ['Alt', '5'], description: 'Statistici' },
    { keys: ['Alt', '6'], description: 'Instrumente' },
    { keys: ['Ctrl', 'E'], description: 'Export PDF' },
    { keys: ['Ctrl', 'P'], description: 'Printează' },
    { keys: ['?'], description: 'Afișează shortcuts' },
    { keys: ['Esc'], description: 'Închide dialog' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Scurtături Tastatură
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {shortcuts.map((shortcut, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{shortcut.description}</span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, j) => (
                  <span key={j}>
                    <kbd className="px-2 py-1 text-xs font-semibold bg-muted rounded border">
                      {key}
                    </kbd>
                    {j < shortcut.keys.length - 1 && <span className="mx-1 text-muted-foreground">+</span>}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-4">
          Apasă <kbd className="px-1.5 py-0.5 text-xs bg-muted rounded border">?</kbd> oricând pentru a vedea aceste scurtături
        </p>
      </DialogContent>
    </Dialog>
  );
}
