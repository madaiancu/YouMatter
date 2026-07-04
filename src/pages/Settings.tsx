import { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Trash2, Lock, Bell, AlertTriangle, User, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/hooks/use-toast';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { useNavigate } from 'react-router-dom';
import { PersonalizationCard } from '@/components/wellbeing/Personalization';
import { BadgeDisplay } from '@/components/wellbeing/BadgeSystem';
import { authAPI } from '@/services/api';

function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    reminders: true,
  });

  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const handleClearHistory = () => {
    toast({
      title: 'Istoricul a fost șters',
      description: 'Toate conversațiile au fost șterse.',
    });
    setShowClearDialog(false);
  };

  const handleDeleteAccount = () => {
    logout();
    toast({
      title: 'Contul a fost șters',
      description: 'Ne pare rău să te vedem plecând. Ai grijă de tine!',
    });
    navigate('/');
  };

  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordForm.new !== passwordForm.confirm) {
      toast({
        title: 'Eroare',
        description: 'Parolele noi nu se potrivesc.',
        variant: 'destructive',
      });
      return;
    }

    if (passwordForm.new.length < 6) {
      toast({
        title: 'Eroare',
        description: 'Parola trebuie să aibă minim 6 caractere.',
        variant: 'destructive',
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      await authAPI.changePassword(passwordForm.current, passwordForm.new);
      toast({
        title: 'Parolă schimbată',
        description: 'Parola ta a fost actualizată cu succes.',
      });
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (error: any) {
      toast({
        title: 'Eroare',
        description: error.message || 'Nu am putut schimba parola. Verifică parola actuală.',
        variant: 'destructive',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">Setări</h1>
          <p className="text-muted-foreground mb-8">
            Personalizează experiența ta în YouMatter
          </p>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personalizare
                </CardTitle>
                <CardDescription>Alege avatarul și culorile preferate</CardDescription>
              </CardHeader>
              <CardContent>
                <PersonalizationCard />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Realizările tale
                </CardTitle>
                <CardDescription>Badge-urile pe care le-ai câștigat</CardDescription>
              </CardHeader>
              <CardContent>
                <BadgeDisplay />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                  Aspect
                </CardTitle>
                <CardDescription>Alege modul de afișare preferat</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Mod întunecat</p>
                    <p className="text-sm text-muted-foreground">
                      {theme === 'dark' ? 'Activat' : 'Dezactivat'}
                    </p>
                  </div>
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={toggleTheme}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notificări
                </CardTitle>
                <CardDescription>Configurează notificările</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">Primește notificări pe email</p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, email: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Push</p>
                    <p className="text-sm text-muted-foreground">Notificări push în browser</p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, push: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Remindere blânde</p>
                    <p className="text-sm text-muted-foreground">"Îți pasă de tine azi?" remindere</p>
                  </div>
                  <Switch
                    checked={notifications.reminders}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, reminders: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Schimbă parola
                </CardTitle>
                <CardDescription>Actualizează parola contului</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current">Parola actuală</Label>
                    <Input
                      id="current"
                      type="password"
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new">Parola nouă</Label>
                    <Input
                      id="new"
                      type="password"
                      value={passwordForm.new}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm">Confirmă parola nouă</Label>
                    <Input
                      id="confirm"
                      type="password"
                      value={passwordForm.confirm}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                    />
                  </div>
                  <Button type="submit" disabled={isChangingPassword}>
                    {isChangingPassword ? 'Se schimbă...' : 'Schimbă parola'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  Zona periculoasă
                </CardTitle>
                <CardDescription>Acțiuni ireversibile</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Șterge istoricul</p>
                    <p className="text-sm text-muted-foreground">Șterge toate conversațiile tale</p>
                  </div>
                  <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Șterge
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Ești sigur?</DialogTitle>
                        <DialogDescription>
                          Această acțiune va șterge toate conversațiile tale.
                          Nu vei putea recupera aceste date.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowClearDialog(false)}>
                          Anulează
                        </Button>
                        <Button variant="destructive" onClick={handleClearHistory}>
                          Da, șterge totul
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Șterge contul</p>
                    <p className="text-sm text-muted-foreground">Șterge permanent contul și toate datele</p>
                  </div>
                  <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Șterge cont
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Șterge contul permanent?</DialogTitle>
                        <DialogDescription>
                          Această acțiune este ireversibilă. Toate datele tale, inclusiv
                          conversațiile și progresul, vor fi șterse permanent.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                          Anulează
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteAccount}>
                          Da, șterge contul
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}

export default function Settings() {
  return (
    <ProtectedRoute>
      <SettingsPage />
    </ProtectedRoute>
  );
}
