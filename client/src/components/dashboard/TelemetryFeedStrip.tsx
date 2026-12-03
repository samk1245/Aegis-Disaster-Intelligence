import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CloudLightning, RefreshCw, Satellite, Waves, Radio } from 'lucide-react';
import { TelemetryProviderHealth, TelemetryStatusPayload } from '../../types/disaster';
import { alertBannerVariants, MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { AegisButton } from '../common/AegisButton';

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
        dot: 'bg-[#5ED29C]',
        pill: 'bg-[#10251D] border-[#5ED29C]/35 text-[#9AF0C5]',
        label: 'ONLINE',
      };
    case 'cached':
      return {
        dot: 'bg-[#53D9D0]',
        pill: 'bg-[#0D1412] border-white/15 text-[#F5F8F6]',
        label: 'CACHED',
      };
    case 'degraded':
      return {
        dot: 'bg-orange-400',
        pill: 'bg-orange-950/35 border-orange-500/35 text-orange-300',
        label: 'DEGRADED',
      };
    case 'offline':
      return {
        dot: 'bg-rose-400',
        pill: 'bg-rose-950/35 border-rose-500/35 text-rose-300',
        label: 'OFFLINE',
      };
    default:
      return {
        dot: 'bg-white/45',
        pill: 'bg-[#0D1412] border-white/10 text-[#9AA9A2]',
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
        {
          key: 'usgs' as const,
          icon: <Waves className="w-3.5 h-3.5 text-amber-300" />,
          data: telemetry.providers.usgs,
        },
        {
          key: 'noaa' as const,
          icon: <Radio className="w-3.5 h-3.5 text-rose-300" />,
          data: telemetry.providers.noaa,
        },
        {
          key: 'gdacs' as const,
          icon: <Satellite className="w-3.5 h-3.5 text-[#5ED29C]" />,
          data: telemetry.providers.gdacs,
        },
        {
          key: 'weather' as const,
          icon: <CloudLightning className="w-3.5 h-3.5 text-[#53D9D0]" />,
          data: telemetry.providers.weather,
        },
      ]
    : [];

  return (
    <motion.div
      variants={alertBannerVariants}
      initial="initial"
      animate="animate"
      className="aegis-card relative overflow-hidden px-4 py-3 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 text-xs font-mono">
        <span
          className={`w-2 h-2 rounded-full ${isLiveBackend ? 'bg-[#5ED29C]' : 'bg-amber-400'}`}
        />
        <span className="eyebrow-label text-[#F5F8F6]">External Telemetry Mesh</span>
        <span className="hidden sm:inline text-white/20">|</span>
        <span className="hidden sm:inline text-[#9AA9A2]">
          {telemetry?.weatherEngine ||
            (isLiveBackend ? 'Live Feeds Ready' : 'Backend Offline — Local Demo Mode')}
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
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition-colors ${style.pill}`}
                >
                  {icon}
                  <span className="font-bold">{key.toUpperCase()}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={`${style.label}-${data.recordsUpserted}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.tactical }}
                      className="flex items-center gap-1 tabular-nums"
                    >
                      <span>{style.label}</span>
                      {data.recordsUpserted > 0 && (
                        <span className="text-[#9AA9A2]">({data.recordsUpserted})</span>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ) : (
          <span className="text-[11px] font-mono font-semibold text-amber-300 px-3 py-1.5 rounded-xl bg-amber-950/35 border border-amber-500/30">
            DEMO SCENARIO ACTIVE (API OFFLINE)
          </span>
        )}

        <AegisButton
          variant="secondary"
          size="xs"
          onClick={onForceLiveSync}
          disabled={isSyncing}
          className="border-[#5ED29C]/35 text-[#9AF0C5] uppercase tracking-wider"
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />}
        >
          {isSyncing ? 'Pulling...' : 'Pull Live Feeds'}
        </AegisButton>
      </div>

      <AnimatePresence>
        {isSyncing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATIONS.micro }}
            className="absolute bottom-0 inset-x-0 h-[2px] bg-[#10251D] overflow-hidden pointer-events-none"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '250%' }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#5ED29C] to-transparent"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
