import React from 'react';
import { motion } from 'framer-motion';
import { CloudLightning, RefreshCw, Satellite, Waves, Radio } from 'lucide-react';
import { TelemetryProviderHealth, TelemetryStatusPayload } from '../../types/disaster';
import { bannerSlideVariants } from '../../utils/motionTokens';

interface TelemetryFeedStripProps {
  telemetry?: TelemetryStatusPayload;
  isLiveBackend: boolean;
  isSyncing: boolean;
  onForceLiveSync: () => void;
}

function getStatusPillStyle(status: TelemetryProviderHealth) {
  switch (status) {
    case 'online':
      return {
        dot: 'bg-emerald-400',
        pill: 'bg-emerald-950/50 border-emerald-700/50 text-emerald-300',
        label: 'ONLINE',
      };
    case 'cached':
      return {
        dot: 'bg-cyan-400',
        pill: 'bg-cyan-950/50 border-cyan-700/50 text-cyan-300',
        label: 'CACHED',
      };
    case 'degraded':
      return {
        dot: 'bg-amber-400',
        pill: 'bg-amber-950/50 border-amber-700/50 text-amber-300',
        label: 'DEGRADED',
      };
    case 'offline':
      return {
        dot: 'bg-rose-400',
        pill: 'bg-rose-950/50 border-rose-700/50 text-rose-300',
        label: 'OFFLINE',
      };
    default:
      return {
        dot: 'bg-slate-400',
        pill: 'bg-slate-900 border-slate-700 text-slate-400',
        label: 'STANDBY',
      };
  }
}

export const TelemetryFeedStrip: React.FC<TelemetryFeedStripProps> = ({
  telemetry,
  isLiveBackend,
  isSyncing,
  onForceLiveSync,
}) => {
  const providers = telemetry
    ? [
        { key: 'usgs' as const, icon: <Waves className="w-3.5 h-3.5 text-yellow-400" />, data: telemetry.providers.usgs },
        { key: 'noaa' as const, icon: <Radio className="w-3.5 h-3.5 text-rose-400" />, data: telemetry.providers.noaa },
        { key: 'gdacs' as const, icon: <Satellite className="w-3.5 h-3.5 text-cyan-400" />, data: telemetry.providers.gdacs },
        { key: 'weather' as const, icon: <CloudLightning className="w-3.5 h-3.5 text-indigo-400" />, data: telemetry.providers.weather },
      ]
    : [];

  return (
    <motion.div
      variants={bannerSlideVariants}
      initial="initial"
      animate="animate"
      className="p-2.5 sm:px-3.5 rounded-xl bg-[#090f1d] border border-slate-800/90 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-2.5 shadow-lg"
    >
      <div className="flex items-center gap-2 text-[11px] font-mono">
        <span className={`w-2 h-2 rounded-full ${isLiveBackend ? 'bg-cyan-400 animate-pulse' : 'bg-amber-400'}`} />
        <span className="font-bold uppercase tracking-wider text-slate-200">
          Phase 3 External Telemetry Mesh
        </span>
        <span className="hidden sm:inline text-slate-500">|</span>
        <span className="hidden sm:inline text-slate-400">
          {telemetry?.weatherEngine || (isLiveBackend ? 'Live Feeds Ready' : 'Offline Resilient Mode')}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-between xl:justify-end">
        {providers.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {providers.map(({ key, icon, data }) => {
              const style = getStatusPillStyle(data.status);
              return (
                <div
                  key={key}
                  title={data.error || `${data.label}: ${data.recordsUpserted} synced`}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-mono ${style.pill}`}
                >
                  {icon}
                  <span className="text-slate-200 font-semibold">{key.toUpperCase()}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  <span>{style.label}</span>
                  {data.recordsUpserted > 0 && (
                    <span className="text-slate-400">({data.recordsUpserted})</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <span className="text-[10px] font-mono text-amber-400/90 px-2 py-1 rounded bg-amber-950/30 border border-amber-800/40">
            LOCAL MOCK TELEMETRY ACTIVE
          </span>
        )}

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onForceLiveSync}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-700/50 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'PULLING FEEDS...' : 'PULL LIVE FEEDS'}</span>
        </motion.button>
      </div>
    </motion.div>
  );
};
