import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Mail, Lock, Eye, EyeOff, Loader2, User, School, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Layout } from '@/components/layout/Layout';

export default function Register() {
  const [userType, setUserType] = useState<'elev' | 'consilier'>('elev');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    gen: '',
    varsta: '',
    clasa: '',
    scoala: '',
    oras: '',
    functie: '',
    codAcces: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const passwordStrength = () => {
    const { password } = formData;
    if (password.length === 0) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    return strength;
  };

  const getStrengthLabel = (strength: number) => {
    if (strength <= 25) return { text: 'Slabă', color: 'bg-destructive' };
    if (strength <= 50) return { text: 'Moderată', color: 'bg-warning' };
    if (strength <= 75) return { text: 'Bună', color: 'bg-info' };
    return { text: 'Puternică', color: 'bg-success' };
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email-ul este obligatoriu';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Introdu un email valid';
    }

    if (userType === 'consilier') {
      const schoolDomains = ['@liceu.ro', '@scoala.ro', '@edu.ro'];
      if (!schoolDomains.some(domain => formData.email.toLowerCase().endsWith(domain))) {
        newErrors.email = 'Folosește un email școlar valid (@liceu.ro, @scoala.ro, @edu.ro)';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Parola este obligatorie';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Parola trebuie să aibă minim 8 caractere';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Parolele nu se potrivesc';
    }

    if (!formData.name) {
      newErrors.name = 'Numele este obligatoriu';
    }

    if (userType === 'elev') {
      if (!formData.gen) newErrors.gen = 'Selectează genul';
      if (!formData.varsta) newErrors.varsta = 'Selectează vârsta';
      if (!formData.clasa) newErrors.clasa = 'Selectează clasa ta (gimnaziu sau liceu)';
    }

    if (userType === 'consilier') {
      if (!formData.functie) newErrors.functie = 'Selectează funcția';
      if (!formData.codAcces) newErrors.codAcces = 'Codul de acces este obligatoriu';
    }

    if (userType === 'elev') {
      if (!formData.scoala) newErrors.scoala = 'Introdu numele școlii';
      if (!formData.oras) newErrors.oras = 'Introdu orașul/localitatea';
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'Trebuie să accepți termenii și condițiile';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    const userData = {
      email: formData.email,
      password: formData.password,
      name: formData.name,
      role: userType === 'elev' ? 'ELEV' as const : 'CONSILIER' as const,
      gender: formData.gen === 'Băiat' ? 'BAIAT' as const : formData.gen === 'Fată' ? 'FATA' as const : undefined,
      age: formData.varsta ? parseInt(formData.varsta) : undefined,
      class: formData.clasa || undefined,
      schoolName: userType === 'elev' ? formData.scoala : undefined,
      schoolCity: userType === 'elev' ? formData.oras : undefined,
      function: formData.functie || undefined,
      accessCode: formData.codAcces || undefined,
    };

    try {
      await register(userData);
      toast({
        title: 'Cont creat!',
        description: 'Te-ai înregistrat cu succes.',
      });
      navigate('/dashboard');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'A apărut o problemă. Te rugăm să încerci din nou.';
      toast({
        title: 'Eroare la înregistrare',
        description: message,
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  const strength = passwordStrength();
  const strengthInfo = getStrengthLabel(strength);

  const CLASA_OPTIONS: { value: string; label: string; group: 'gimnaziu' | 'liceu' }[] = [
    { value: 'Gimnaziu – clasa a V-a', label: 'Clasa a V-a', group: 'gimnaziu' },
    { value: 'Gimnaziu – clasa a VI-a', label: 'Clasa a VI-a', group: 'gimnaziu' },
    { value: 'Gimnaziu – clasa a VII-a', label: 'Clasa a VII-a', group: 'gimnaziu' },
    { value: 'Gimnaziu – clasa a VIII-a', label: 'Clasa a VIII-a', group: 'gimnaziu' },
    { value: 'Liceu – clasa a IX-a', label: 'Clasa a IX-a', group: 'liceu' },
    { value: 'Liceu – clasa a X-a', label: 'Clasa a X-a', group: 'liceu' },
    { value: 'Liceu – clasa a XI-a', label: 'Clasa a XI-a', group: 'liceu' },
    { value: 'Liceu – clasa a XII-a', label: 'Clasa a XII-a', group: 'liceu' },
  ];

  return (
    <Layout>
      <div className="min-h-[calc(100vh-4rem)] py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg mx-auto"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg shadow-soft mb-4"
            >
              <Heart className="h-8 w-8 text-primary-foreground" />
            </motion.div>
            <h1 className="text-3xl font-bold mb-2">Creează cont</h1>
            <p className="text-muted-foreground">Alege tipul de cont și completează datele</p>
          </div>

          <div className="flex gap-2 p-1 rounded-xl bg-muted mb-6">
            <button
              type="button"
              onClick={() => setUserType('elev')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                userType === 'elev'
                  ? 'bg-card shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <User className="inline-block h-4 w-4 mr-2" />
              Sunt elev
            </button>
            <button
              type="button"
              onClick={() => setUserType('consilier')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                userType === 'consilier'
                  ? 'bg-card shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <School className="inline-block h-4 w-4 mr-2" />
              Sunt consilier/profesor
            </button>
          </div>

          <div className="p-8 rounded-2xl bg-card shadow-card border border-border/50">
            <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
              
              <div className="space-y-2">
                <Label htmlFor="register-email">Email {userType === 'consilier' && '(școlar)'}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="register-email"
                    name="register-email"
                    type="email"
                    autoComplete="off"
                    placeholder={userType === 'elev' ? 'Adresa ta de email' : 'Email școlar'}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`pl-10 h-12 ${errors.email ? 'border-destructive' : ''}`}
                  />
                </div>
                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
              </div>

              
              <div className="space-y-2">
                <Label htmlFor="register-password">Parolă</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="register-password"
                    name="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min. 8 caractere"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`pl-10 pr-10 h-12 ${errors.password ? 'border-destructive' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {formData.password && (
                  <div className="space-y-1">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength >= i * 25 ? strengthInfo.color : 'bg-muted'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">Putere: {strengthInfo.text}</p>
                  </div>
                )}
                {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
              </div>

              
              <div className="space-y-2">
                <Label htmlFor="register-confirm-password">Confirmă parola</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="register-confirm-password"
                    name="register-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Reintrodu parola"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`pl-10 h-12 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                  />
                  {formData.confirmPassword && formData.password === formData.confirmPassword && (
                    <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-success" />
                  )}
                </div>
                {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword}</p>}
              </div>

              
              <div className="space-y-2">
                <Label htmlFor="name">Nume complet</Label>
                <Input
                  id="name"
                  placeholder="Prenume Nume"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`h-12 ${errors.name ? 'border-destructive' : ''}`}
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>

              <AnimatePresence mode="wait">
                {userType === 'elev' ? (
                  <motion.div
                    key="elev-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-5"
                  >
                    
                    <div className="space-y-2">
                      <Label>Gen</Label>
                      <div className="flex gap-4">
                        {['Băiat', 'Fată'].map((gen) => (
                          <label
                            key={gen}
                            className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                              formData.gen === gen
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="gen"
                              value={gen}
                              checked={formData.gen === gen}
                              onChange={(e) => setFormData({ ...formData, gen: e.target.value })}
                              className="sr-only"
                            />
                            <span className={formData.gen === gen ? 'text-primary font-medium' : ''}>
                              {gen}
                            </span>
                          </label>
                        ))}
                      </div>
                      {errors.gen && <p className="text-sm text-destructive">{errors.gen}</p>}
                    </div>

                    
                    <div className="space-y-2">
                      <Label>Vârsta</Label>
                      <Select
                        value={formData.varsta}
                        onValueChange={(value) => setFormData({ ...formData, varsta: value })}
                      >
                        <SelectTrigger className={`h-12 ${errors.varsta ? 'border-destructive' : ''}`}>
                          <SelectValue placeholder="Selectează vârsta" />
                        </SelectTrigger>
                        <SelectContent>
                          {[10, 11, 12, 13, 14, 15, 16, 17, 18].map((age) => (
                            <SelectItem key={age} value={age.toString()}>
                              {age} ani
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.varsta && <p className="text-sm text-destructive">{errors.varsta}</p>}
                    </div>

                    
                    <div className="space-y-2">
                      <Label>Clasă</Label>
                      <Select
                        value={formData.clasa}
                        onValueChange={(value) => setFormData({ ...formData, clasa: value })}
                      >
                        <SelectTrigger className={`h-12 ${errors.clasa ? 'border-destructive' : ''}`}>
                          <SelectValue placeholder="Alege clasa ta" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Gimnaziu (clasele 5–8)</SelectLabel>
                            {CLASA_OPTIONS.filter((o) => o.group === 'gimnaziu').map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                          <SelectGroup>
                            <SelectLabel>Liceu (clasele 9–12)</SelectLabel>
                            {CLASA_OPTIONS.filter((o) => o.group === 'liceu').map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {errors.clasa && <p className="text-sm text-destructive">{errors.clasa}</p>}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="consilier-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-5"
                  >
                    
                    <div className="space-y-2">
                      <Label>Funcția</Label>
                      <Select
                        value={formData.functie}
                        onValueChange={(value) => setFormData({ ...formData, functie: value })}
                      >
                        <SelectTrigger className={`h-12 ${errors.functie ? 'border-destructive' : ''}`}>
                          <SelectValue placeholder="Selectează funcția" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Consilier">Consilier școlar</SelectItem>
                          <SelectItem value="Profesor">Profesor</SelectItem>
                          <SelectItem value="Director">Director</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.functie && <p className="text-sm text-destructive">{errors.functie}</p>}
                    </div>

                    
                    <div className="space-y-2">
                      <Label htmlFor="codAcces">Cod de acces</Label>
                      <Input
                        id="codAcces"
                        placeholder="Introdu codul primit de la școală"
                        value={formData.codAcces}
                        onChange={(e) => setFormData({ ...formData, codAcces: e.target.value })}
                        className={`h-12 ${errors.codAcces ? 'border-destructive' : ''}`}
                      />
                      {errors.codAcces && <p className="text-sm text-destructive">{errors.codAcces}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {userType === 'elev' ? (
                <>
                  
                  <div className="space-y-2">
                    <Label htmlFor="scoala">Școala</Label>
                    <Input
                      id="scoala"
                      value={formData.scoala}
                      onChange={(e) => setFormData({ ...formData, scoala: e.target.value })}
                      className={`h-12 ${errors.scoala ? 'border-destructive' : ''}`}
                    />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Scrie <strong>tot numele instituției</strong>, cum apare oficial — de exemplu:{' '}
                      <em>Liceul Teoretic „Mihai Eminescu"</em>,{' '}
                      <em>Colegiul Național „Coriolan Brediceanu"</em>,{' '}
                      <em>Școala Gimnazială nr. 5</em>.
                    </p>
                    {errors.scoala && <p className="text-sm text-destructive">{errors.scoala}</p>}
                  </div>

                  
                  <div className="space-y-2">
                    <Label htmlFor="oras">Oraș / localitate</Label>
                    <Input
                      id="oras"
                      value={formData.oras}
                      onChange={(e) => setFormData({ ...formData, oras: e.target.value })}
                      className={`h-12 ${errors.oras ? 'border-destructive' : ''}`}
                    />
                    {errors.oras && <p className="text-sm text-destructive">{errors.oras}</p>}
                  </div>
                </>
              ) : (
                <p className="rounded-lg border border-border/50 bg-muted/30 p-3 text-sm text-muted-foreground">
                  Școala este stabilită automat pe baza codului de acces primit.
                </p>
              )}

              
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, acceptTerms: checked as boolean })
                    }
                    className="mt-1"
                  />
                  <label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">
                    Am citit și accept{' '}
                    <Link to="#" className="text-primary hover:underline">
                      Termenii și Condițiile
                    </Link>{' '}
                    și{' '}
                    <Link to="#" className="text-primary hover:underline">
                      Politica de Confidențialitate
                    </Link>
                  </label>
                </div>
                {errors.acceptTerms && <p className="text-sm text-destructive">{errors.acceptTerms}</p>}
              </div>

              <Button
                type="submit"
                className="w-full h-12 gradient-bg shadow-soft text-lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Se creează contul...
                  </>
                ) : (
                  'Creează cont'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-muted-foreground">
                Ai deja cont?{' '}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  Conectează-te
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
