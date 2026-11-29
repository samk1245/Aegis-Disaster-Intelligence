import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyAlert } from '../../types/disaster';
import { Radio } from 'lucide-react';
import { alertBannerVariants, MOTION_SPRINGS } from '../../utils/motionTokens';

interface EmergencyAlertBannerProps {
  alerts: EmergencyAlert[];
  onOpenAlertDetails?: (alert: EmergencyAlert) => void;
}

export const EmergencyAlertBanner: React.FC<EmergencyAlertBannerProps> = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-3">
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
              className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md ${
                isCritical
                  ? 'bg-rose-950/40 border-rose-800/80 border-l-2 border-l-rose-500 text-rose-200'
                  : 'bg-amber-950/40 border-amber-800/80 border-l-2 border-l-amber-500 text-amber-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                    isCritical ? 'bg-rose-600/90 text-white' : 'bg-amber-600/90 text-white'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                        isCritical ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'
                      }`}
                    >
                      {alert.severity} BULLETIN
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      TARGET: {alert.targetArea}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white leading-snug">
                    {alert.headline}
                  </h4>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Directives: {(alert.instructions || []).join(' • ')}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="text-[10px] font-mono text-slate-400 block">
                  ISSUED BY: {alert.issuedBy}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
