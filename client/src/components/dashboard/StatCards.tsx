import React from 'react';
import { ShieldAlert, Activity, LifeBuoy, Home, ArrowUpRight } from 'lucide-react';
import { DashboardModule, DashboardStats } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';

interface StatCardsProps {
  stats: DashboardStats;
  overallRiskScore: number;
  rescueDeployedCount: number;
  availableSheltersCount: number;
  isLiveBackend: boolean;
  onSelectModule?: (mod: DashboardModule) => void;
}

export const StatCards: React.FC<StatCardsProps> = ({
  stats,
  overallRiskScore,
  rescueDeployedCount,
  availableSheltersCount,
  isLiveBackend,
  onSelectModule,
}) => {
  const riskBadge =
    overallRiskScore >= 85
      ? { text: 'CRITICAL', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35' }
      : overallRiskScore >= 65
      ? { text: 'HIGH', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35' }
      : { text: 'MODERATE', cls: 'bg-[#5ED29C]/15 text-[#9AF0C5] border-[#5ED29C]/35' };

  const cards = [
    {
      title: 'Active Incidents',
      targetModule: 'live_map' as DashboardModule,
      rawValue: stats.activeDisasters,
      suffix: '',
      accentMetric: false,
      featured: stats.criticalZones > 0,
      subtitle: `${stats.criticalZones} critical • ${formatCompactNumber(stats.atRiskPopulation)} exposed`,
      icon: <ShieldAlert className="w-4 h-4 text-rose-400" />,
      badge: isLiveBackend ? 'API + DEMO' : 'DEMO DATA',
      badgeClass: 'bg-white/[0.06] text-[#A5B3AC] border-white/15',
    },
    {
      title: 'Overall Disaster Risk',
      targetModule: 'risk' as DashboardModule,
      rawValue: overallRiskScore,
      suffix: '/100',
      accentMetric: true,
      featured: true,
      subtitle: 'Composite river surge & AI vulnerability index',
      icon: <Activity className="w-4 h-4 text-[#53D9D0]" />,
      badge: riskBadge.text,
      badgeClass: riskBadge.cls,
    },
    {
      title: 'Rescue Teams Deployed',
      targetModule: 'rescue' as DashboardModule,
      rawValue: rescueDeployedCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${stats.emergencyUnitsDeployed} response personnel & units active`,
      icon: <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />,
      badge: `${stats.systemReadinessPercent}% READY`,
      badgeClass: 'bg-[#10251D] text-[#9AF0C5] border-[#5ED29C]/35',
    },
    {
      title: 'Available Shelters',
      targetModule: 'evacuation' as DashboardModule,
      rawValue: availableSheltersCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${formatCompactNumber(stats.evacuatedCount)} displaced residents sheltered`,
      icon: <Home className="w-4 h-4 text-[#53D9D0]" />,
      badge: 'CAPACITY OPEN',
      badgeClass: 'bg-[#10251D] text-[#53D9D0] border-[#53D9D0]/35',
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
          onClick={onSelectModule ? () => onSelectModule(card.targetModule) : undefined}
          className={`p-5 flex flex-col justify-between min-h-[168px] group ${
            onSelectModule ? 'cursor-pointer' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="eyebrow-label text-[#A5B3AC] group-hover:text-[#F5F8F6] transition-colors">
              {card.title}
            </span>
            <div className="flex items-center gap-1.5">
              <div className="p-2 rounded-xl bg-[#10251D] border border-white/10 shrink-0">
                {card.icon}
              </div>
              {onSelectModule && (
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A5B3AC] opacity-60 group-hover:opacity-100 group-hover:text-[#53D9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              )}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2 my-1">
            <span
              className={`metric-number ${
                card.accentMetric ? 'aegis-gradient-text' : 'text-[#F5F8F6]'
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
