import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { BadgeProvider } from "@/components/wellbeing/BadgeSystem";
import { PWAInstallPrompt } from "@/components/pwa";

import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import Dashboard from "./pages/Dashboard";
import Consilier from "./pages/Consilier";
import About from "./pages/About";
import Settings from "./pages/Settings";
import Resurse from "./pages/Resurse";
import TesteHub from "./pages/TesteHub";
import AutoEvaluare from "./pages/AutoEvaluare";
import AboutBullying from "./pages/AboutBullying";
import SignsEffects from "./pages/SignsEffects";
import HowToReact from "./pages/HowToReact";
import GetHelp from "./pages/GetHelp";
import Bystanders from "./pages/Bystanders";
import Cyberbullying from "./pages/Cyberbullying";
import MoodTracker from "./pages/MoodTracker";
import EmpathyTest from "./pages/EmpathyTest";
import KnowledgeQuiz from "./pages/KnowledgeQuiz";
import PersonalityTest from "./pages/PersonalityTest";
import ResilienceTest from "./pages/ResilienceTest";
import Contact from "./pages/Contact";
import CelebrityStories from "./pages/CelebrityStories";
import PoliticaConfidentialitate from "./pages/PoliticaConfidentialitate";
import PoliticaCookies from "./pages/PoliticaCookies";
import Termeni from "./pages/Termeni";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <BadgeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <PWAInstallPrompt />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/consilier" element={<Consilier />} />
                <Route path="/despre" element={<About />} />
                <Route path="/resurse" element={<Resurse />} />
                <Route path="/teste" element={<TesteHub />} />
                <Route path="/auto-evaluare" element={<AutoEvaluare />} />
                <Route path="/setari" element={<Settings />} />
                <Route path="/about-bullying" element={<AboutBullying />} />
                <Route path="/signs-effects" element={<SignsEffects />} />
                <Route path="/how-to-react" element={<HowToReact />} />
                <Route path="/get-help" element={<GetHelp />} />
                <Route path="/bystanders" element={<Bystanders />} />
                <Route path="/cyberbullying" element={<Cyberbullying />} />
                <Route path="/mood-tracker" element={<MoodTracker />} />
                <Route path="/empathy-test" element={<EmpathyTest />} />
                <Route path="/knowledge-quiz" element={<KnowledgeQuiz />} />
                <Route path="/personality-test" element={<PersonalityTest />} />
                <Route path="/resilience-test" element={<ResilienceTest />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/povesti-vedete" element={<CelebrityStories />} />
                <Route path="/politica-confidentialitate" element={<PoliticaConfidentialitate />} />
                <Route path="/politica-cookies" element={<PoliticaCookies />} />
                <Route path="/termeni" element={<Termeni />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </BadgeProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
