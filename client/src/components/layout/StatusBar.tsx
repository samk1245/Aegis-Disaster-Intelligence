import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Database, MapPin, Radio } from 'lucide-react';
import { TheaterMode } from '../../types/disaster';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface StatusBarProps {
  lastSync: string;
  apiSource?: string;
  theater: TheaterMode;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  lastSync,
  apiSource = 'Offline Demo Mode',
  theater,
}) => {
  const isLive =
    apiSource !== 'Offline Demo Mode' &&
    apiSource !== 'Offline Mock Mode' &&
    apiSource !== 'Connecting to API...';

  return (
    <footer className="bg-[#070B0A] border-t border-white/[0.08] px-4 sm:px-6 py-2 text-[11px] font-mono text-[#9AA9A2] flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isLive ? 'bg-[#5ED29C]' : 'bg-amber-400'
            }`}
          />
          <span className="text-[#F5F8F6]/75">THEATER:</span>
          <span className="text-[#5ED29C] font-semibold flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {theater === 'prayagraj'
              ? 'PRAYAGRAJ BASIN (25.4358°N, 81.8463°E)'
              : 'GLOBAL MULTI-HAZARD MESH'}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1.5">
          <Radio className="w-3 h-3 text-[#5ED29C]" />
          <span>TELEMETRY:</span>
          <span className="text-[#F5F8F6]/85">
            {isLive ? 'LIVE API + DEMO SCENARIO LAYER' : 'LOCAL DEMO SCENARIO (BACKEND OFFLINE)'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Database className="w-3 h-3 text-[#5ED29C]" />
          <span>LAST SYNC:</span>
          <motion.span
            key={lastSync}
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 1 }}
            transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASE.tactical }}
            className="text-[#F5F8F6]/90 tabular-nums"
          >
            {new Date(lastSync).toLocaleTimeString('en-US', { hour12: false })}
          </motion.span>
        </div>

        <div className="flex items-center gap-1.5 text-[#9AA9A2]">
          <CheckCircle2
            className={`w-3 h-3 ${isLive ? 'text-[#5ED29C]' : 'text-amber-400'}`}
          />
          <span>AEGIS • {apiSource}</span>
        </div>
      </div>
    </footer>
  );
};
