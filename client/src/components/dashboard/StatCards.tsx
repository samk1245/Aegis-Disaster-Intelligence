import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';
import { ShieldAlert, Activity, LifeBuoy, Home } from 'lucide-react';
import { DashboardStats } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import {
  tacticalGridVariants,
  tacticalItemVariants,
  MOTION_EASE,
} from '../../utils/motionTokens';

interface StatCardsProps {
  stats: DashboardStats;
  overallRiskScore: number;
  rescueDeployedCount: number;
  availableSheltersCount: number;
  isLiveBackend: boolean;
}

const AnimatedValue: React.FC<{ target: number; compact?: boolean; suffix?: string }> = ({
  target,
  compact,
  suffix = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const initialStart = prefersReducedMotion ? target : Math.round(target * 0.85);
  const currentValRef = useRef(initialStart);
  const [display, setDisplay] = useState(initialStart);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentValRef.current = target;
      setDisplay(target);
      return;
    }

    const from = currentValRef.current;
    const controls = animate(from, target, {
      duration: 0.45,
      ease: MOTION_EASE.tactical,
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        currentValRef.current = rounded;
        setDisplay(rounded);
      },
      onComplete: () => {
        currentValRef.current = target;
        setDisplay(target);
      },
    });
    return () => {
      controls.stop();
    };
  }, [target, prefersReducedMotion]);

  return (
    <>
      {compact ? formatCompactNumber(display) : display}
      {suffix}
    </>
  );
};

export const StatCards: React.FC<StatCardsProps> = ({
  stats,
  overallRiskScore,
  rescueDeployedCount,
  availableSheltersCount,
  isLiveBackend,
}) => {
  const riskBadge =
    overallRiskScore >= 85
      ? { text: 'CRITICAL', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' }
      : overallRiskScore >= 65
      ? { text: 'HIGH', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
      : { text: 'MODERATE', cls: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/30' };

  const cards = [
    {
      title: 'Active Incidents',
      rawValue: stats.activeDisasters,
      suffix: '',
      compact: false,
      subtitle: `${stats.criticalZones} critical • ${formatCompactNumber(stats.atRiskPopulation)} exposed`,
      icon: <ShieldAlert className="w-4 h-4 text-rose-400" />,
      badge: isLiveBackend ? 'API + DEMO' : 'DEMO DATA',
      badgeClass: 'bg-white/[0.06] text-white/70 border-white/10',
    },
    {
      title: 'Overall Disaster Risk',
      rawValue: overallRiskScore,
      suffix: '/100',
      compact: false,
      subtitle: 'Composite river surge & vulnerability index',
      icon: <Activity className="w-4 h-4 text-amber-400" />,
      badge: riskBadge.text,
      badgeClass: riskBadge.cls,
    },
    {
      title: 'Rescue Teams Deployed',
      rawValue: rescueDeployedCount,
      suffix: '',
      compact: false,
      subtitle: `${stats.emergencyUnitsDeployed} response personnel & units tracked`,
      icon: <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />,
      badge: `${stats.systemReadinessPercent}% READY`,
      badgeClass: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/30',
    },
    {
      title: 'Available Shelters',
      rawValue: availableSheltersCount,
      suffix: '',
      compact: false,
      subtitle: `${formatCompactNumber(stats.evacuatedCount)} displaced residents sheltered`,
      icon: <Home className="w-4 h-4 text-[#5ED29C]" />,
      badge: 'CAPACITY OPEN',
      badgeClass: 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/30',
    },
  ];

  return (
    <motion.div
      variants={tacticalGridVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
    >
      {cards.map((card) => (
        <motion.div
          key={card.title}
          variants={tacticalItemVariants}
          className="p-4 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/40 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
              {card.title}
            </span>
            <div className="p-2 rounded-lg bg-[#121C18] border border-white/10">
              {card.icon}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <span className="text-2xl font-bold text-[#F4F7F5] font-mono tracking-tight tabular-nums">
              <AnimatedValue target={card.rawValue} compact={card.compact} suffix={card.suffix} />
            </span>
            <span
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${card.badgeClass}`}
            >
              {card.badge}
            </span>
          </div>

          <p className="text-xs text-white/55 tabular-nums truncate">{card.subtitle}</p>
        </motion.div>
      ))}
    </motion.div>
  );
};
