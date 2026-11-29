import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';
import { ShieldAlert, Users, Home, Truck } from 'lucide-react';
import { DashboardStats } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import {
  tacticalGridVariants,
  tacticalItemVariants,
  MOTION_EASE,
} from '../../utils/motionTokens';

interface StatCardsProps {
  stats: DashboardStats;
}

const AnimatedValue: React.FC<{ target: number; compact?: boolean }> = ({ target, compact }) => {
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

  return <>{compact ? formatCompactNumber(display) : display}</>;
};

export const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Active Incidents',
      rawValue: stats.activeDisasters,
      compact: false,
      subtitle: `${stats.criticalZones} in Critical Status`,
      icon: <ShieldAlert className="w-5 h-5 text-rose-500" />,
      borderGlow: 'border-rose-900/60 hover:border-rose-600/70',
      topAccent: 'bg-rose-500/70',
      badgeBg: 'bg-rose-500/10 text-rose-400',
      change: 'Live multi-feed',
    },
    {
      title: 'Population At Risk',
      rawValue: stats.atRiskPopulation,
      compact: true,
      subtitle: `Across ${stats.activeDisasters} active impact radii`,
      icon: <Users className="w-5 h-5 text-amber-500" />,
      borderGlow: 'border-amber-900/60 hover:border-amber-600/70',
      topAccent: 'bg-amber-500/70',
      badgeBg: 'bg-amber-500/10 text-amber-400',
      change: 'High density sectors',
    },
    {
      title: 'Displaced & Sheltered',
      rawValue: stats.evacuatedCount,
      compact: true,
      subtitle: `${stats.sheltersOpen} shelters open`,
      icon: <Home className="w-5 h-5 text-cyan-400" />,
      borderGlow: 'border-cyan-900/60 hover:border-cyan-600/70',
      topAccent: 'bg-cyan-500/70',
      badgeBg: 'bg-cyan-500/10 text-cyan-400',
      change: '88% capacity occupied',
    },
    {
      title: 'Response Units Active',
      rawValue: stats.emergencyUnitsDeployed,
      compact: false,
      subtitle: 'Medical, Search & Rescue, Fire',
      icon: <Truck className="w-5 h-5 text-emerald-400" />,
      borderGlow: 'border-emerald-900/60 hover:border-emerald-600/70',
      topAccent: 'bg-emerald-500/70',
      badgeBg: 'bg-emerald-500/10 text-emerald-400',
      change: `${stats.systemReadinessPercent}% readiness`,
    },
  ];

  return (
    <motion.div
      variants={tacticalGridVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
    >
      {cards.map((card) => (
        <motion.div
          key={card.title}
          variants={tacticalItemVariants}
          className={`p-3.5 rounded-xl bg-[#0b101c] border ${card.borderGlow} transition-colors duration-150 shadow-lg relative overflow-hidden`}
        >
          <span
            className={`absolute top-0 inset-x-4 h-px ${card.topAccent} opacity-50 pointer-events-none`}
          />

          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {card.title}
            </span>
            <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
              {card.icon}
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold text-white font-mono tracking-tight tabular-nums">
              <AnimatedValue target={card.rawValue} compact={card.compact} />
            </span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${card.badgeBg}`}>
              {card.change}
            </span>
          </div>

          <p className="text-[11px] text-slate-400 font-medium tabular-nums">
            {card.subtitle}
          </p>
        </motion.div>
      ))}
    </motion.div>
  );
};
