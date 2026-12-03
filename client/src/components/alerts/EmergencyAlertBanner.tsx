import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyAlert } from '../../types/disaster';
import { Radio, X } from 'lucide-react';
import { alertBannerVariants, MOTION_SPRINGS } from '../../utils/motionTokens';
import { AegisBadge } from '../common/AegisBadge';

interface EmergencyAlertBannerProps {
  alerts: EmergencyAlert[];
  onDismissAlert?: (id: string) => void;
  showDemoBadges?: boolean;
}

export const EmergencyAlertBanner: React.FC<EmergencyAlertBannerProps> = ({
  alerts,
  onDismissAlert,
  showDemoBadges = true,
}) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {alerts.slice(0, 2).map((alert) => {
          const isCritical = alert.severity === 'critical';

          return (
            <motion.div
              layout="position"
              key={alert.id}
              variants={alertBannerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={MOTION_SPRINGS.panel}
              className={`px-4 py-3 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isCritical
                  ? 'bg-[#150D0F] border-rose-500/35 border-l-4 border-l-rose-400'
                  : 'bg-[#14100B] border-orange-500/35 border-l-4 border-l-orange-400'
              }`}
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isCritical
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
                      : 'bg-orange-500/15 text-orange-300 border border-orange-500/35'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <AegisBadge tone={isCritical ? 'critical' : 'high'} pill={false}>
                      {alert.severity} Bulletin
                    </AegisBadge>
                    <span className="text-[11px] font-mono text-[#9AA9A2] truncate">
                      {alert.targetArea}
                    </span>
                    {showDemoBadges && alert.isDemoScenario && (
                      <AegisBadge tone="warning" pill={false}>
                        Demo
                      </AegisBadge>
                    )}
                  </div>
                  <h4 className="text-[13px] font-semibold text-[#F5F8F6] leading-snug">
                    {alert.headline}
                  </h4>
                  {(alert.instructions || []).length > 0 && (
                    <p className="text-xs text-[#9AA9A2] mt-0.5 line-clamp-1">
                      Directives: {alert.instructions.join(' • ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2.5 self-end sm:self-center">
                <span className="text-[11px] font-mono text-[#9AA9A2]">{alert.issuedBy}</span>
                {onDismissAlert && (
                  <button
                    type="button"
                    onClick={() => onDismissAlert(alert.id)}
                    aria-label="Dismiss alert"
                    title="Dismiss alert"
                    className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 text-[#9AA9A2] hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
