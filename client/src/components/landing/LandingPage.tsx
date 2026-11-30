import React from 'react';
import { DashboardModule } from '../../types/disaster';
import { LandingHeader } from './LandingHeader';
import { HeroSection } from './HeroSection';
import { LandingSections } from './LandingSections';

interface LandingPageProps {
  onOpenDashboard: (module?: DashboardModule) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenDashboard }) => {
  const handleExplore = () => {
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onOpenDashboard('overview');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B0A] text-[#F4F7F5] overflow-x-hidden">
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
