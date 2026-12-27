import { useEffect, useState } from 'react';
import { fetchHealth } from '../services/api';
import { type ApiConnectionState } from '../components/ApiStatusBadge';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import HowItWorksSection from '../components/HowItWorksSection';
import FeaturesSection from '../components/FeaturesSection';
import DamageClassesSection from '../components/DamageClassesSection';
import CtaSection from '../components/CtaSection';
import Footer from '../components/Footer';

export default function LandingPage() {
  const [health, setHealth] = useState<ApiConnectionState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (active) setHealth({ status: 'connected', data });
      })
      .catch((err: unknown) => {
        if (active) {
          setHealth({
            status: 'offline',
            message: err instanceof Error ? err.message : 'Unable to reach backend API',
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar health={health} />
      <main>
        <HeroSection />
        <AboutSection />
        <HowItWorksSection />
        <FeaturesSection />
        <DamageClassesSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
