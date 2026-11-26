import React from 'react';
import { ShieldAlert, Users, Home, Truck, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { DashboardStats } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';

interface StatCardsProps {
  stats: DashboardStats;
}

export const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Active Incidents',
      value: stats.activeDisasters,
      subtitle: `${stats.criticalZones} in Critical Status`,
      icon: <ShieldAlert className="w-5 h-5 text-rose-500" />,
      borderGlow: 'border-rose-900/60 hover:border-rose-600/80',
      badgeBg: 'bg-rose-500/10 text-rose-400',
      change: '+2 in last 24h',
    },
    {
      title: 'Population At Risk',
      value: formatCompactNumber(stats.atRiskPopulation),
      subtitle: 'Across 6 active impact radii',
      icon: <Users className="w-5 h-5 text-amber-500" />,
      borderGlow: 'border-amber-900/60 hover:border-amber-600/80',
      badgeBg: 'bg-amber-500/10 text-amber-400',
      change: 'High density sectors',
    },
    {
      title: 'Displaced & Sheltered',
      value: formatCompactNumber(stats.evacuatedCount),
      subtitle: `${stats.sheltersOpen} shelters open`,
      icon: <Home className="w-5 h-5 text-cyan-400" />,
      borderGlow: 'border-cyan-900/60 hover:border-cyan-600/80',
      badgeBg: 'bg-cyan-500/10 text-cyan-400',
      change: '88% capacity occupied',
    },
    {
      title: 'Response Units Active',
      value: stats.emergencyUnitsDeployed,
      subtitle: 'Medical, Search & Rescue, Fire',
      icon: <Truck className="w-5 h-5 text-emerald-400" />,
      borderGlow: 'border-emerald-900/60 hover:border-emerald-600/80',
      badgeBg: 'bg-emerald-500/10 text-emerald-400',
      change: '94.6% readiness',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {cards.map((card, i) => (
        <div
          key={i}
          className={`p-3.5 rounded-xl bg-[#0b101c] border ${card.borderGlow} transition-all duration-200 shadow-lg relative overflow-hidden group`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {card.title}
            </span>
            <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
              {card.icon}
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold text-white font-mono tracking-tight">
              {card.value}
            </span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${card.badgeBg}`}>
              {card.change}
            </span>
          </div>

          <p className="text-[11px] text-slate-400 font-medium">
            {card.subtitle}
          </p>

          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />
        </div>
      ))}
    </div>
  );
};
