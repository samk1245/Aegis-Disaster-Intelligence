import React from 'react';
import { DashboardModule } from '../../types/disaster';
import { ScrollProgressBar } from '../common/ScrollProgressBar';
import { LandingHeader } from './LandingHeader';
import { HeroSection } from './HeroSection';
import { LandingSections } from './LandingSections';

interface LandingPageProps {
  onOpenDashboard: (module?: DashboardModule) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenDashboard }) => {
  const handleExplore = () => {
    const targetEl = document.getElementById('architecture') || document.getElementById('projects');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onOpenDashboard('overview');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B0A] text-[#F4F7F5] overflow-x-hidden">
      <ScrollProgressBar />
      <LandingHeader onOpenDashboard={() => onOpenDashboard('overview')} />
      <main>
        <HeroSection
          onExplore={handleExplore}
          onOpenDashboard={() => onOpenDashboard('overview')}
        />
        <LandingSections onOpenDashboard={onOpenDashboard} />
      </main>
    </div>
  );
};
