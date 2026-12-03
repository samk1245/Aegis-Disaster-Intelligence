import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Eye, ShieldAlert } from 'lucide-react';
import { DisasterIncident } from '../../types/disaster';
import { alertBannerVariants, hudSwapVariants } from '../../utils/motionTokens';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';

interface ThreatLevelBannerProps {
  topIncident: DisasterIncident | null;
  onFocus: (incident: DisasterIncident) => void;
  showDemoBadges?: boolean;
}

export const ThreatLevelBanner: React.FC<ThreatLevelBannerProps> = ({
  topIncident,
  onFocus,
  showDemoBadges = true,
}) => {
  if (!topIncident) return null;

  const isCritical = topIncident.severity === 'critical';

  return (
    <motion.div
      variants={alertBannerVariants}
      initial="initial"
      animate="animate"
      className={`aegis-card relative overflow-hidden px-4 py-3.5 sm:px-5 sm:py-4 ${
        isCritical
          ? 'border-rose-500/30 border-l-4 border-l-rose-400'
          : 'border-orange-500/30 border-l-4 border-l-orange-400'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={topIncident.id}
          variants={hudSwapVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`p-2.5 rounded-xl border shrink-0 ${
                isCritical
                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                  : 'bg-orange-500/15 border-orange-500/35 text-orange-300'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <RiskTierBadge tier={topIncident.severity} labelOverride="Priority 1 Advisory" />
                <span className="font-mono text-xs text-[#9AA9A2]">
                  {topIncident.location.name}, {topIncident.location.country}
                </span>
                {showDemoBadges && topIncident.isDemoScenario && (
                  <AegisBadge tone="warning">Demo Scenario</AegisBadge>
                )}
              </div>

              <h2 className="card-heading text-[#F5F8F6] flex flex-wrap items-center gap-2.5">
                <span>{topIncident.title}</span>
                <AegisBadge tone="accent">Risk {topIncident.threatScore}/100</AegisBadge>
              </h2>

              <p className="secondary-copy mt-1 line-clamp-1 max-w-3xl">
                {topIncident.aiSummary}
              </p>
            </div>
          </div>

          <AegisButton
            variant="primary"
            size="sm"
            pill
            onClick={() => onFocus(topIncident)}
            className="group w-full md:w-auto shrink-0 uppercase tracking-[0.06em]"
            leftIcon={<Eye className="w-3.5 h-3.5" />}
            rightIcon={
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            }
          >
            Inspect Briefing
          </AegisButton>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};
