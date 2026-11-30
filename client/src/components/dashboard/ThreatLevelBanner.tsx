import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Eye, ShieldAlert } from 'lucide-react';
import { DisasterIncident } from '../../types/disaster';
import { alertBannerVariants, hudSwapVariants } from '../../utils/motionTokens';

interface ThreatLevelBannerProps {
  topIncident: DisasterIncident | null;
  onFocus: (incident: DisasterIncident) => void;
}

export const ThreatLevelBanner: React.FC<ThreatLevelBannerProps> = ({
  topIncident,
  onFocus,
}) => {
  if (!topIncident) return null;

  const isCritical = topIncident.severity === 'critical';

  return (
    <motion.div
      variants={alertBannerVariants}
      initial="initial"
      animate="animate"
      className={`relative overflow-hidden rounded-xl bg-[#0D1412] border p-3.5 sm:p-4 ${
        isCritical
          ? 'border-rose-500/35 border-l-2 border-l-rose-400'
          : 'border-amber-500/35 border-l-2 border-l-amber-400'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={topIncident.id}
          variants={hudSwapVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5"
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-lg border shrink-0 ${
                isCritical
                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-jakarta font-bold uppercase tracking-wider ${
                    isCritical
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                  }`}
                >
                  Priority 1 Advisory
                </span>
                <span className="font-mono text-[11px] text-white/65">
                  {topIncident.location.name}, {topIncident.location.country}
                </span>
                {topIncident.isDemoScenario && (
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[9px] text-amber-300 uppercase">
                    Demo Scenario
                  </span>
                )}
              </div>

              <h2 className="text-sm sm:text-base font-bold text-[#F4F7F5] tracking-tight flex flex-wrap items-center gap-2">
                <span>{topIncident.title}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#121C18] border border-white/10 font-mono text-[#5ED29C] font-medium tabular-nums">
                  Risk {topIncident.threatScore}/100
                </span>
              </h2>

              <p className="text-xs text-white/65 mt-1 line-clamp-1 max-w-2xl">
                {topIncident.aiSummary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onFocus(topIncident)}
            className="group inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-[11px] font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer w-full md:w-auto shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Inspect Briefing</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};
