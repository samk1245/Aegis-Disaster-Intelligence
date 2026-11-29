import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DisasterIncident, WeatherTelemetrySnapshot } from '../../types/disaster';
import {
  X,
  MapPin,
  Users,
  AlertTriangle,
  BrainCircuit,
  ShieldCheck,
  CheckCircle,
  Radio,
  Activity,
  CloudSun,
} from 'lucide-react';
import {
  getDisasterMeta,
  getSeverityBadgeClass,
  getStatusBadgeClass,
  formatCompactNumber,
} from '../../utils/disasterUtils';
import { fetchLiveWeatherAtCoords } from '../../services/api';
import {
  modalBackdropVariants,
  modalPanelVariants,
  hudSwapVariants,
} from '../../utils/motionTokens';

interface IncidentDetailModalProps {
  incident: DisasterIncident | null;
  onClose: () => void;
  onDispatchBroadcast?: (incident: DisasterIncident) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  onClose,
  onDispatchBroadcast,
}) => {
  const [liveWeather, setLiveWeather] = useState<WeatherTelemetrySnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    if (!incident) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [incident, onClose]);

  useEffect(() => {
    if (!incident) {
      setLiveWeather(null);
      return;
    }

    let cancelled = false;
    setWeatherLoading(true);
    setLiveWeather(null);

    const [lat, lng] = incident.location.coordinates;
    fetchLiveWeatherAtCoords(lat, lng)
      .then((snapshot) => {
        if (!cancelled) setLiveWeather(snapshot);
      })
      .catch(() => {
        if (!cancelled) {
          setLiveWeather({
            provider: 'offline-fallback',
            available: false,
            coordinates: [lat, lng],
            observedAt: new Date().toISOString(),
            message: 'Backend weather probe unavailable — showing stored telemetry.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [incident]);

  if (!incident) return null;

  const meta = getDisasterMeta(incident.type);
  const telemetry = incident.telemetry || {};
  const impact = incident.impact || {
    affectedPopulation: 0,
    displacedCount: 0,
    casualties: 0,
    injured: 0,
    infrastructureRisk: 'moderate' as const,
  };
  const evacuationZones = incident.evacuationZones || [];
  const recommendations = incident.recommendations || [];
  const hasTelemetryValues =
    telemetry.windSpeedKph !== undefined ||
    telemetry.gustKph !== undefined ||
    telemetry.magnitude !== undefined ||
    telemetry.waterLevelMeters !== undefined ||
    telemetry.airQualityIndex !== undefined ||
    telemetry.rainfallMm !== undefined ||
    telemetry.depthKm !== undefined;
  const topLineAccent =
    incident.severity === 'critical'
      ? 'bg-rose-500/75'
      : incident.severity === 'high'
      ? 'bg-amber-500/75'
      : 'bg-cyan-500/60';

  return (
    <motion.div
      variants={modalBackdropVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        variants={modalPanelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#090f1c] border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <span className={`absolute top-0 inset-x-8 h-px ${topLineAccent} pointer-events-none z-10`} />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-[#0d1527] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-900 border border-slate-700 text-xl shadow">
              {meta.iconSymbol}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1 tabular-nums">
                <span className="font-mono text-xs font-bold text-slate-400">
                  {incident.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
                    incident.severity
                  )}`}
                >
                  {incident.severity}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${getStatusBadgeClass(
                    incident.status
                  )}`}
                >
                  {incident.status}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-cyan-950/40 text-cyan-300 border border-cyan-800/40">
                  THREAT SCORE: {incident.threatScore}/100
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {incident.title}
              </h2>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onClose}
            aria-label="Close tactical briefing"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
          {/* Location & Geo Header */}
          <div className="p-3.5 rounded-xl bg-[#0e162a] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="font-semibold text-white">{incident.location.name}</span>
              <span className="text-slate-500">•</span>
              <span>
                {incident.location.region}, {incident.location.country}
              </span>
            </div>
            <div className="font-mono text-[11px] text-cyan-400 tabular-nums">
              COORDS: [{incident.location.coordinates[0].toFixed(4)}°N,{' '}
              {incident.location.coordinates[1].toFixed(4)}°E] • RADIUS:{' '}
              {incident.location.radiusKm} KM
            </div>
          </div>

          {/* Key Impact Metrics Grid */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-rose-400" />
              Impacted Population & Field Casualties
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
              <div className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
                <span className="text-slate-500 block text-[11px] font-mono">TOTAL AT RISK</span>
                <span className="text-lg font-bold font-mono text-white">
                  {formatCompactNumber(impact.affectedPopulation)}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
                <span className="text-slate-500 block text-[11px] font-mono">DISPLACED</span>
                <span className="text-lg font-bold font-mono text-amber-400">
                  {formatCompactNumber(impact.displacedCount)}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
                <span className="text-slate-500 block text-[11px] font-mono">
                  CONFIRMED CASUALTIES
                </span>
                <span className="text-lg font-bold font-mono text-rose-400">
                  {impact.casualties}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
                <span className="text-slate-500 block text-[11px] font-mono">
                  INJURIES TREATED
                </span>
                <span className="text-lg font-bold font-mono text-cyan-400">
                  {impact.injured}
                </span>
              </div>
            </div>
          </div>

          {/* Telemetry Sensor Array */}
          {hasTelemetryValues && (
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Real-Time Environmental Telemetry
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
                {telemetry.windSpeedKph !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">SUSTAINED WIND:</span>
                    <span className="font-bold text-white">{telemetry.windSpeedKph} km/h</span>
                  </div>
                )}
                {telemetry.gustKph !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">PEAK GUST:</span>
                    <span className="font-bold text-rose-400">{telemetry.gustKph} km/h</span>
                  </div>
                )}
                {telemetry.magnitude !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">RICHTER SCALE:</span>
                    <span className="font-bold text-yellow-400">{telemetry.magnitude} M</span>
                  </div>
                )}
                {telemetry.waterLevelMeters !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">WATER SURGE:</span>
                    <span className="font-bold text-blue-400">
                      {telemetry.waterLevelMeters} m
                    </span>
                  </div>
                )}
                {telemetry.airQualityIndex !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">AIR QUALITY (AQI):</span>
                    <span className="font-bold text-rose-400">
                      {telemetry.airQualityIndex}
                    </span>
                  </div>
                )}
                {telemetry.rainfallMm !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">PRECIPITATION:</span>
                    <span className="font-bold text-cyan-300">{telemetry.rainfallMm} mm</span>
                  </div>
                )}
                {telemetry.depthKm !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070d18] border border-slate-800 flex justify-between">
                    <span className="text-slate-500">HYPOCENTER DEPTH:</span>
                    <span className="font-bold text-amber-300">{telemetry.depthKm} km</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Live Coordinate Weather Probe (Phase 3) */}
          <div className="p-3.5 rounded-xl bg-[#091224] border border-indigo-800/40 text-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-indigo-300 font-mono font-bold uppercase text-[11px]">
                <CloudSun className="w-4 h-4 text-cyan-400" />
                <span>Live Coordinate Atmospheric Probe</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 uppercase">
                {weatherLoading ? 'PROBING...' : liveWeather?.provider || 'STANDBY'}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {weatherLoading ? (
                <motion.p
                  key="weather-loading"
                  variants={hudSwapVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="text-[11px] font-mono text-slate-400 tabular-nums"
                >
                  Querying live meteorological conditions at [
                  {incident.location.coordinates[0].toFixed(2)},{' '}
                  {incident.location.coordinates[1].toFixed(2)}]...
                </motion.p>
              ) : liveWeather?.available ? (
                <motion.div
                  key="weather-ready"
                  variants={hudSwapVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] tabular-nums"
                >
                  <div className="p-2 rounded bg-[#070c17] border border-slate-800">
                    <span className="text-slate-500 block">TEMP / COND</span>
                    <span className="font-bold text-white">
                      {liveWeather.temperatureC ?? '--'}°C • {liveWeather.condition || 'Observed'}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070c17] border border-slate-800">
                    <span className="text-slate-500 block">WIND / GUST</span>
                    <span className="font-bold text-cyan-300">
                      {liveWeather.windSpeedKph ?? '--'} / {liveWeather.gustKph ?? '--'} km/h
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070c17] border border-slate-800">
                    <span className="text-slate-500 block">HUMIDITY</span>
                    <span className="font-bold text-emerald-300">
                      {liveWeather.humidity ?? '--'}%
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070c17] border border-slate-800">
                    <span className="text-slate-500 block">PRECIP / PRESS</span>
                    <span className="font-bold text-amber-300">
                      {liveWeather.rainfallMm ?? 0} mm • {liveWeather.pressureHpa ?? '--'} hPa
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  key="weather-fallback"
                  variants={hudSwapVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="text-[11px] font-mono text-slate-400"
                >
                  {liveWeather?.message ||
                    'Live external atmospheric probe offline — utilizing local sensor array telemetry.'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* AI Decision Support & Threat Assessment */}
          <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/40 text-xs">
            <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold uppercase mb-2">
              <BrainCircuit className="w-4 h-4" />
              <span>AGEIS AI Tactical Assessment (Gemini Model Core)</span>
            </div>
            <p className="text-slate-200 leading-relaxed font-sans mb-3 text-sm">
              {incident.aiSummary}
            </p>
            <p className="text-slate-400 leading-relaxed font-sans">
              {incident.description}
            </p>
          </div>

          {/* Evacuation Zones */}
          {evacuationZones.length > 0 && (
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                Active Evacuation Corridors & Red Zones
              </h3>
              <div className="flex flex-wrap gap-2">
                {evacuationZones.map((zone, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-950/50 border border-rose-800/50 text-rose-300 font-mono text-xs font-medium"
                  >
                    <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                    <span>{zone}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tactical Recommendations */}
          {recommendations.length > 0 && (
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Mandatory Emergency Response Directives
              </h3>
              <ul className="space-y-1.5 font-sans">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300 text-xs leading-relaxed">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Source Attribution */}
          <div className="pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-500 flex flex-col sm:flex-row justify-between gap-1">
            <span>
              Verified Source: <strong className="text-slate-400">{incident.source}</strong>
            </span>
            <span>
              Agency Certification:{' '}
              <strong className="text-slate-400">{incident.verifiedByAgency}</strong>
            </span>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-[#0d1527] flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            Reported: {new Date(incident.reportedAt).toLocaleString()}
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-medium transition-colors cursor-pointer"
            >
              Close Briefing
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (onDispatchBroadcast) {
                  onDispatchBroadcast(incident);
                } else {
                  alert(`Civilian Emergency Broadcast triggered for: ${incident.title}`);
                }
              }}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold tracking-wide transition-colors cursor-pointer flex items-center gap-1.5 shadow-lg shadow-rose-900/40"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>DISPATCH BROADCAST</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
