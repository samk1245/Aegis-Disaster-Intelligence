import React from 'react';
import { ShieldAlert, Activity, LifeBuoy, Home } from 'lucide-react';
import { DashboardStats } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';

interface StatCardsProps {
  stats: DashboardStats;
  overallRiskScore: number;
  rescueDeployedCount: number;
  availableSheltersCount: number;
  isLiveBackend: boolean;
}

export const StatCards: React.FC<StatCardsProps> = ({
  stats,
  overallRiskScore,
  rescueDeployedCount,
  availableSheltersCount,
  isLiveBackend,
}) => {
  const riskBadge =
    overallRiskScore >= 85
      ? { text: 'CRITICAL', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35' }
      : overallRiskScore >= 65
      ? { text: 'HIGH', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35' }
      : { text: 'MODERATE', cls: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35' };

  const cards = [
    {
      title: 'Active Incidents',
      rawValue: stats.activeDisasters,
      suffix: '',
      accentMetric: false,
      featured: stats.criticalZones > 0,
      subtitle: `${stats.criticalZones} critical • ${formatCompactNumber(stats.atRiskPopulation)} exposed`,
      icon: <ShieldAlert className="w-4 h-4 text-rose-400" />,
      badge: isLiveBackend ? 'API + DEMO' : 'DEMO DATA',
      badgeClass: 'bg-white/[0.06] text-white/75 border-white/15',
    },
    {
      title: 'Overall Disaster Risk',
      rawValue: overallRiskScore,
      suffix: '/100',
      accentMetric: false,
      featured: true,
      subtitle: 'Composite river surge & vulnerability index',
      icon: <Activity className="w-4 h-4 text-amber-400" />,
      badge: riskBadge.text,
      badgeClass: riskBadge.cls,
    },
    {
      title: 'Rescue Teams Deployed',
      rawValue: rescueDeployedCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${stats.emergencyUnitsDeployed} response personnel & units tracked`,
      icon: <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />,
      badge: `${stats.systemReadinessPercent}% READY`,
      badgeClass: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35',
    },
    {
      title: 'Available Shelters',
      rawValue: availableSheltersCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${formatCompactNumber(stats.evacuatedCount)} displaced residents sheltered`,
      icon: <Home className="w-4 h-4 text-[#5ED29C]" />,
      badge: 'CAPACITY OPEN',
      badgeClass: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <AegisCard
          key={card.title}
          variant={card.featured ? 'featured' : 'default'}
          interactive
          reveal
          revealDelayMs={idx * 65}
          className="p-5 flex flex-col justify-between min-h-[164px]"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="eyebrow-label text-white/70">{card.title}</span>
            <div className="p-2 rounded-xl bg-[#121C18] border border-white/10 shrink-0">
              {card.icon}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2 my-1">
            <span
              className={`metric-number ${
                card.accentMetric ? 'text-[#5ED29C]' : 'text-[#F4F7F5]'
              }`}
            >
              <AnimatedCounter value={card.rawValue} suffix={card.suffix} startRatio={0.6} />
            </span>
            <span
              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${card.badgeClass}`}
            >
              {card.badge}
            </span>
          </div>

          <p className="secondary-copy tabular-nums mt-2 truncate">{card.subtitle}</p>
        </AegisCard>
      ))}
    </div>
  );
};
