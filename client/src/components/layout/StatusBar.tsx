import React from 'react';
import { Radio, Wifi, Database, CheckCircle2 } from 'lucide-react';

interface StatusBarProps {
  lastSync: string;
  apiSource?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ lastSync, apiSource = 'Offline Mock Mode' }) => {
  const isLive = apiSource !== 'Offline Mock Mode';
  return (
    <footer className="bg-[#070b13] border-t border-slate-800/80 px-4 py-1.5 text-[11px] font-mono text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-300">GEO-MESH:</span>
          <span className="text-emerald-400 font-bold">1,612 SENSORS ONLINE</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5">
          <Radio className="w-3 h-3 text-cyan-400" />
          <span className="text-slate-300">EARLY WARNING RADAR:</span>
          <span className="text-cyan-400 font-bold">ACTIVE SCAN (0.04 Hz)</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Database className="w-3 h-3 text-amber-400" />
          <span>LAST SYNC:</span>
          <span className="text-slate-200">
            {new Date(lastSync).toLocaleTimeString('en-US', { hour12: false })}
          </span>
        </div>

        <div className="flex items-center gap-1 text-slate-400">
          <CheckCircle2 className={`w-3 h-3 ${isLive ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span>AGEIS v2.0 • {apiSource}</span>
        </div>
      </div>
    </footer>
  );
};
