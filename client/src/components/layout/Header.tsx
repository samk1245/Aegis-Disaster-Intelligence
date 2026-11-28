import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldAlert, 
  Radio, 
  RefreshCw, 
  Volume2, 
  VolumeX, 
  Clock,
  Activity
} from 'lucide-react';
import { DashboardStats } from '../../types/disaster';

interface HeaderProps {
  stats: DashboardStats;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({ stats, onRefresh, isRefreshing }) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentUtc, setCurrentUtc] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false }));
      setCurrentUtc(now.toUTCString().slice(17, 25) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#080d17]/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 shadow-xl">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & System Status */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-rose-600 to-rose-900 border border-rose-500/50 shadow-lg shadow-rose-900/30">
              <ShieldAlert className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-widest text-white text-base font-mono">
                  AGEIS
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                  DEFCON 2
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-tight">
                Disaster Intelligence & Emergency Operations
              </p>
            </div>
          </div>

          {/* Mobile indicator */}
          <div className="flex md:hidden items-center gap-1.5 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>LIVE</span>
          </div>
        </div>

        {/* Center: Live Telemetry Status Strip */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#0d1424] border border-slate-800 text-slate-300">
            <Activity className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span className="text-slate-400 text-[11px]">ACTIVE THREATS:</span>
            <span className="font-bold text-rose-400">{stats.activeDisasters}</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#0d1424] border border-slate-800 text-slate-300">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="text-slate-400 text-[11px]">SATELLITE SYNC:</span>
            <span className="font-bold text-emerald-400">OPTIMAL (99.8%)</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#0d1424] border border-slate-800 text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400 text-[11px]">ZULU TIME:</span>
            <span className="font-bold text-amber-300">{currentUtc || '16:30:00 UTC'}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {/* Audio siren toggle */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Alert Sirens' : 'Enable Emergency Siren Tone'}
            className={`p-1.5 rounded-lg border text-xs transition-colors flex items-center gap-1.5 font-mono cursor-pointer ${
              soundEnabled
                ? 'bg-rose-950/40 text-rose-400 border-rose-700/60'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-rose-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="text-[11px] hidden sm:inline">{soundEnabled ? 'ALERT ON' : 'MUTED'}</span>
          </motion.button>

          {/* Sync / Refresh Button */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 text-xs font-mono font-medium transition-colors cursor-pointer shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isRefreshing ? 'SYNCING...' : 'SYNC FEED'}</span>
          </motion.button>

          {/* Live Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SYSTEM ACTIVE</span>
          </div>
        </div>
      </div>
    </header>
  );
};
