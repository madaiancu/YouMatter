import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmergencyButton } from '@/components/wellbeing/EmergencyButton';
import { SafeSpaceBanner } from '@/components/wellbeing/SafeSpaceBanner';
import { MoodCheckIn } from '@/components/wellbeing/MoodCheckIn';
import { BreathingButton } from '@/components/wellbeing/BreathingButton';
import { CookieConsent } from '@/components/gdpr/CookieConsent';

interface LayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function Layout({ children, showHeader = true, showFooter = true }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showHeader && <Header />}
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}

      <EmergencyButton />
      <BreathingButton />
      <SafeSpaceBanner />
      <MoodCheckIn />

      <CookieConsent />
    </div>
  );
}
