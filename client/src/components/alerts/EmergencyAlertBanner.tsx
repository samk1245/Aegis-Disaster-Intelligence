import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyAlert } from '../../types/disaster';
import { Radio, X } from 'lucide-react';
import { alertBannerVariants, MOTION_SPRINGS } from '../../utils/motionTokens';

interface EmergencyAlertBannerProps {
  alerts: EmergencyAlert[];
  onDismissAlert?: (id: string) => void;
}

export const EmergencyAlertBanner: React.FC<EmergencyAlertBannerProps> = ({
  alerts,
  onDismissAlert,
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
              className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isCritical
                  ? 'bg-[#140C0E] border-rose-500/35 border-l-2 border-l-rose-400'
                  : 'bg-[#14110B] border-amber-500/30 border-l-2 border-l-amber-400'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                    isCritical
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-jakarta font-bold uppercase tracking-wider ${
                        isCritical
                          ? 'bg-rose-500/25 text-rose-200'
                          : 'bg-amber-500/25 text-amber-200'
                      }`}
                    >
                      {alert.severity} Bulletin
                    </span>
                    <span className="text-[11px] font-mono text-white/55 truncate">
                      TARGET: {alert.targetArea}
                    </span>
                    {alert.isDemoScenario && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] text-amber-300 uppercase">
                        Demo
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-semibold text-[#F4F7F5] leading-snug">
                    {alert.headline}
                  </h4>
                  <div className="text-[11px] text-white/60 mt-0.5">
                    Directives: {(alert.instructions || []).join(' • ')}
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-3 self-end sm:self-center">
                <span className="text-[10px] font-mono text-white/45">
                  {alert.issuedBy}
                </span>
                {onDismissAlert && (
                  <button
                    type="button"
                    onClick={() => onDismissAlert(alert.id)}
                    aria-label="Dismiss alert"
                    title="Dismiss alert"
                    className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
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
