import React from 'react';
import { ShieldAlert, Activity, LifeBuoy, Home, ArrowUpRight } from 'lucide-react';
import { DashboardModule, DashboardStats } from '../../types/disaster';
import { formatCompactNumber, RiskTier } from '../../utils/disasterUtils';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';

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
  const riskTier: RiskTier =
    overallRiskScore >= 85
      ? 'critical'
      : overallRiskScore >= 70
      ? 'high'
      : overallRiskScore >= 45
      ? 'moderate'
      : overallRiskScore >= 25
      ? 'low'
      : 'safe';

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
      badgeNode: (
        <AegisBadge tone={isLiveBackend ? 'accent' : 'neutral'}>
          {isLiveBackend ? 'API + DEMO' : 'DEMO DATA'}
        </AegisBadge>
      ),
    },
    {
      title: 'Composite Risk Index',
      targetModule: 'risk' as DashboardModule,
      rawValue: overallRiskScore,
      suffix: '/100',
      accentMetric: true,
      featured: true,
      subtitle: 'Composite river surge & AI vulnerability index',
      icon: <Activity className="w-4 h-4 text-[#53D9D0]" />,
      badgeNode: <RiskTierBadge tier={riskTier} />,
    },
    {
      title: 'Rescue Squads Active',
      targetModule: 'rescue' as DashboardModule,
      rawValue: rescueDeployedCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${stats.emergencyUnitsDeployed} response personnel deployed`,
      icon: <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />,
      badgeNode: (
        <AegisBadge tone="safe">{stats.systemReadinessPercent}% READY</AegisBadge>
      ),
    },
    {
      title: 'Open Shelters',
      targetModule: 'evacuation' as DashboardModule,
      rawValue: availableSheltersCount,
      suffix: '',
      accentMetric: true,
      featured: false,
      subtitle: `${formatCompactNumber(stats.evacuatedCount)} displaced sheltered`,
      icon: <Home className="w-4 h-4 text-[#53D9D0]" />,
      badgeNode: <AegisBadge tone="low">CAPACITY OPEN</AegisBadge>,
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
          revealDelayMs={idx * 55}
          onClick={onSelectModule ? () => onSelectModule(card.targetModule) : undefined}
          className={`p-5 flex flex-col justify-between min-h-[154px] group ${
            onSelectModule ? 'cursor-pointer' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="eyebrow-label text-[#9AA9A2] group-hover:text-[#F5F8F6] transition-colors">
              {card.title}
            </span>
            <div className="flex items-center gap-1.5">
              <div className="p-2 rounded-xl bg-[#10251D] border border-white/10 shrink-0">
                {card.icon}
              </div>
              {onSelectModule && (
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9AA9A2] opacity-60 group-hover:opacity-100 group-hover:text-[#53D9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              )}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2 my-1">
            <span
              className={`metric-number ${
                card.accentMetric ? 'aegis-gradient-text' : 'text-[#F5F8F6]'
              }`}
            >
              <AnimatedCounter value={card.rawValue} suffix={card.suffix} startRatio={0.65} />
            </span>
            {card.badgeNode}
          </div>

          <p className="secondary-copy tabular-nums mt-2 truncate">{card.subtitle}</p>
        </AegisCard>
      ))}
    </div>
  );
};
