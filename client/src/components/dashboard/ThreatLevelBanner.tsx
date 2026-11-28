import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, ShieldAlert } from 'lucide-react';
import { DisasterIncident } from '../../types/disaster';
import { bannerSlideVariants } from '../../utils/motionTokens';

interface ThreatLevelBannerProps {
  topIncident: DisasterIncident | null;
  onFocus: (incident: DisasterIncident) => void;
}

export const ThreatLevelBanner: React.FC<ThreatLevelBannerProps> = ({
  topIncident,
  onFocus,
}) => {
  if (!topIncident) return null;

  return (
    <motion.div
      variants={bannerSlideVariants}
      initial="initial"
      animate="animate"
      className="relative overflow-hidden rounded-xl bg-gradient-to-r from-rose-950/70 via-rose-900/30 to-[#0b101c] border border-rose-800/60 p-3.5 shadow-xl"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="relative p-2.5 rounded-lg bg-rose-600 text-white shrink-0 shadow-lg shadow-rose-900/40">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-500 text-white">
                FLASH ADVISORY • PRIORITY 1
              </span>
              <span className="font-mono text-xs text-rose-300 font-semibold">
                {topIncident.location.name}, {topIncident.location.country}
              </span>
            </div>

            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>{topIncident.title}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 font-mono text-cyan-300 font-normal">
                Score: {topIncident.threatScore}/100
              </span>
            </h2>

            <p className="text-xs text-slate-300 mt-0.5 line-clamp-1 max-w-2xl">
              {topIncident.aiSummary}
            </p>
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onFocus(topIncident)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold font-mono tracking-wide transition-colors shadow-lg shadow-rose-900/40 cursor-pointer w-full md:w-auto justify-center"
          >
            <Eye className="w-4 h-4" />
            <span>FOCUS TARGET & BRIEFING</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
