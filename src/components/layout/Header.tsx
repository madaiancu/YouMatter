import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, LogOut, User, Settings, ChevronDown, BookOpen, ClipboardList, Brain, Smile, Star } from 'lucide-react';
import ymLogo from '@/assets/ym-logo.png';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isResurseOpen, setIsResurseOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return user.role === 'CONSILIER' ? '/consilier' : '/dashboard';
  };
  const isCounselor = isAuthenticated && user?.role === 'CONSILIER';

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="w-9 h-9 rounded-xl overflow-hidden shadow-soft"
            >
              <img src={ymLogo} alt="YouMatter" className="w-full h-full object-cover" />
            </motion.div>
            <span className="text-xl font-bold gradient-text">YouMatter</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {isCounselor ? (
              <Link
                to="/consilier"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Dashboard Consilier
              </Link>
            ) : (
              <>
                <Link
                  to="/despre"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Despre
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors outline-none">
                    <BookOpen className="h-4 w-4" />
                    Resurse
                    <ChevronDown className="h-3 w-3" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56 bg-card border border-border shadow-lg z-[100]">
                    <DropdownMenuItem asChild>
                      <Link to="/resurse" className="flex items-center gap-2 cursor-pointer">
                        <BookOpen className="h-4 w-4 text-blue-500" />
                        <div>
                          <div className="font-medium">Ghiduri educaționale</div>
                          <div className="text-xs text-muted-foreground">Învață despre bullying</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/povesti-vedete" className="flex items-center gap-2 cursor-pointer">
                        <Star className="h-4 w-4 text-pink-500" />
                        <div>
                          <div className="font-medium">Povești vedete</div>
                          <div className="text-xs text-muted-foreground">Celebrități care au învins</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                    {isAuthenticated && user?.role === 'ELEV' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to="/teste" className="flex items-center gap-2 cursor-pointer">
                            <ClipboardList className="h-4 w-4 text-violet-500" />
                            <div>
                              <div className="font-medium">Teste psihologice</div>
                              <div className="text-xs text-muted-foreground">Descoperă-te pe tine</div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/knowledge-quiz" className="flex items-center gap-2 cursor-pointer">
                            <Brain className="h-4 w-4 text-amber-500" />
                            <div>
                              <div className="font-medium">Quiz educațional</div>
                              <div className="text-xs text-muted-foreground">Testează-ți cunoștințele</div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/mood-tracker" className="flex items-center gap-2 cursor-pointer">
                            <Smile className="h-4 w-4 text-green-500" />
                            <div>
                              <div className="font-medium">Mood tracker</div>
                              <div className="text-xs text-muted-foreground">Urmărește-ți starea zilnic</div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Link
                  to="/contact"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Contact
                </Link>
                {isAuthenticated && (
                  <Link
                    to={getDashboardLink()}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {user?.role === 'CONSILIER' ? 'Dashboard Consilier' : 'Dashboard'}
                  </Link>
                )}
                {isAuthenticated && user?.role === 'ELEV' && (
                  <Link
                    to="/chat"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Chat
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait">
                {theme === 'light' ? (
                  <motion.div
                    key="moon"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="sun"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {!isCounselor && (
                  <Link to="/setari">
                    <Button variant="ghost" size="icon">
                      <Settings className="h-5 w-5" />
                    </Button>
                  </Link>
                )}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user?.name?.split(' ')[0]}</span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Ieși
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost">Conectare</Button>
                </Link>
                <Link to="/register">
                  <Button className="gradient-bg shadow-soft">Înregistrare</Button>
                </Link>
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-muted"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg bg-muted"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/50 glass"
          >
            <nav className="container mx-auto px-4 py-4 space-y-3">
              {!isCounselor && (
                <Link
                  to="/despre"
                  onClick={() => setIsMenuOpen(false)}
                  className="block py-2 text-muted-foreground hover:text-foreground"
                >
                  Despre
                </Link>
              )}

              {!isCounselor && (
              <div>
                <button
                  onClick={() => setIsResurseOpen(!isResurseOpen)}
                  className="flex items-center justify-between w-full py-2 text-muted-foreground hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Resurse
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isResurseOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isResurseOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pl-6 space-y-2 overflow-hidden"
                    >
                      <Link
                        to="/resurse"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <BookOpen className="h-4 w-4 text-blue-500" />
                        Ghiduri educaționale
                      </Link>
                      <Link
                        to="/povesti-vedete"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <Star className="h-4 w-4 text-pink-500" />
                        Povești vedete
                      </Link>
                      {isAuthenticated && user?.role === 'ELEV' && (
                        <>
                          <Link
                            to="/teste"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                          >
                            <ClipboardList className="h-4 w-4 text-violet-500" />
                            Teste psihologice
                          </Link>
                          <Link
                            to="/knowledge-quiz"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                          >
                            <Brain className="h-4 w-4 text-amber-500" />
                            Quiz educațional
                          </Link>
                          <Link
                            to="/mood-tracker"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                          >
                            <Smile className="h-4 w-4 text-green-500" />
                            Mood tracker
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              )}

              {!isCounselor && (
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="block py-2 text-muted-foreground hover:text-foreground"
                >
                  Contact
                </Link>
              )}
              {isAuthenticated && (
                <>
                  <Link
                    to={getDashboardLink()}
                    onClick={() => setIsMenuOpen(false)}
                    className="block py-2 text-muted-foreground hover:text-foreground"
                  >
                    {user?.role === 'CONSILIER' ? 'Dashboard Consilier' : 'Dashboard'}
                  </Link>
                  {user?.role === 'ELEV' && (
                    <Link
                      to="/chat"
                      onClick={() => setIsMenuOpen(false)}
                      className="block py-2 text-muted-foreground hover:text-foreground"
                    >
                      Chat
                    </Link>
                  )}
                  {!isCounselor && (
                    <Link
                      to="/setari"
                      onClick={() => setIsMenuOpen(false)}
                      className="block py-2 text-muted-foreground hover:text-foreground"
                    >
                      Setări
                    </Link>
                  )}
                </>
              )}
              <div className="pt-3 border-t border-border/50 space-y-2">
                {isAuthenticated ? (
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Deconectare
                  </Button>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="outline" className="w-full">Conectare</Button>
                    </Link>
                    <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                      <Button className="w-full gradient-bg">Înregistrare</Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
