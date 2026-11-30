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

  return (
    <motion.div
      variants={modalBackdropVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={onClose}
      className="fixed inset-0 z-[1300] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        variants={modalPanelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#0D1412] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F4F7F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#070B0A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#121C18] border border-white/10 text-xl shrink-0">
              {meta.iconSymbol}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1 tabular-nums">
                <span className="font-mono text-xs font-semibold text-white/55">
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
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-[#121C18] text-[#5ED29C] border border-[#5ED29C]/30">
                  RISK: {incident.threatScore}/100
                </span>
                {incident.isDemoScenario && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-amber-300 border border-white/10">
                    Demo Scenario
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#F4F7F5] leading-snug truncate">
                {incident.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tactical briefing"
            className="p-2 rounded-lg bg-[#121C18] hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-[#121C18] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-white/80">
              <MapPin className="w-4 h-4 text-[#5ED29C] shrink-0" />
              <span className="font-semibold text-[#F4F7F5]">{incident.location.name}</span>
              <span className="text-white/30">•</span>
              <span>
                {incident.location.region}, {incident.location.country}
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#5ED29C] tabular-nums">
              [{incident.location.coordinates[0].toFixed(4)}°N,{' '}
              {incident.location.coordinates[1].toFixed(4)}°E] • R:{' '}
              {incident.location.radiusKm} KM
            </div>
          </div>

          <div>
            <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-white/55 mb-2 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#5ED29C]" />
              Impacted Population &amp; Casualties
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
              <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                <span className="text-white/45 block text-[10px] font-mono">EXPOSED</span>
                <span className="text-lg font-bold font-mono text-[#F4F7F5]">
                  {formatCompactNumber(impact.affectedPopulation)}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                <span className="text-white/45 block text-[10px] font-mono">DISPLACED</span>
                <span className="text-lg font-bold font-mono text-amber-300">
                  {formatCompactNumber(impact.displacedCount)}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                <span className="text-white/45 block text-[10px] font-mono">CASUALTIES</span>
                <span className="text-lg font-bold font-mono text-rose-300">
                  {impact.casualties}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                <span className="text-white/45 block text-[10px] font-mono">INJURED</span>
                <span className="text-lg font-bold font-mono text-[#5ED29C]">
                  {impact.injured}
                </span>
              </div>
            </div>
          </div>

          {hasTelemetryValues && (
            <div>
              <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-white/55 mb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#5ED29C]" />
                Environmental Parameters
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
                {telemetry.waterLevelMeters !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">WATER LEVEL:</span>
                    <span className="font-bold text-[#5ED29C]">{telemetry.waterLevelMeters} m</span>
                  </div>
                )}
                {telemetry.windSpeedKph !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">WIND:</span>
                    <span className="font-bold text-[#F4F7F5]">{telemetry.windSpeedKph} km/h</span>
                  </div>
                )}
                {telemetry.gustKph !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">GUST:</span>
                    <span className="font-bold text-rose-300">{telemetry.gustKph} km/h</span>
                  </div>
                )}
                {telemetry.magnitude !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">MAGNITUDE:</span>
                    <span className="font-bold text-yellow-300">{telemetry.magnitude} M</span>
                  </div>
                )}
                {telemetry.rainfallMm !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">RAINFALL:</span>
                    <span className="font-bold text-[#80E8B5]">{telemetry.rainfallMm} mm</span>
                  </div>
                )}
                {telemetry.airQualityIndex !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">AQI:</span>
                    <span className="font-bold text-rose-300">{telemetry.airQualityIndex}</span>
                  </div>
                )}
                {telemetry.depthKm !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10 flex justify-between">
                    <span className="text-white/45">DEPTH:</span>
                    <span className="font-bold text-amber-300">{telemetry.depthKm} km</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Live Coordinate Weather Probe */}
          <div className="p-3.5 rounded-xl bg-[#121C18] border border-white/10 text-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-[#5ED29C] font-jakarta font-bold uppercase text-[11px]">
                <CloudSun className="w-4 h-4" />
                <span>Live Coordinate Atmospheric Probe</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#070B0A] border border-white/10 text-white/75 uppercase">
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
                  className="text-[11px] font-mono text-white/55 tabular-nums"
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
                  <div className="p-2 rounded bg-[#070B0A] border border-white/10">
                    <span className="text-white/45 block">TEMP / COND</span>
                    <span className="font-bold text-[#F4F7F5]">
                      {liveWeather.temperatureC ?? '--'}°C • {liveWeather.condition || 'Observed'}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070B0A] border border-white/10">
                    <span className="text-white/45 block">WIND / GUST</span>
                    <span className="font-bold text-[#80E8B5]">
                      {liveWeather.windSpeedKph ?? '--'} / {liveWeather.gustKph ?? '--'} km/h
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070B0A] border border-white/10">
                    <span className="text-white/45 block">HUMIDITY</span>
                    <span className="font-bold text-[#5ED29C]">
                      {liveWeather.humidity ?? '--'}%
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#070B0A] border border-white/10">
                    <span className="text-white/45 block">PRECIP / PRESS</span>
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
                  className="text-[11px] font-mono text-white/55"
                >
                  {liveWeather?.message ||
                    'Live atmospheric probe offline — utilizing local scenario telemetry.'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* AI Assessment */}
          <div className="p-4 rounded-xl bg-[#121C18] border border-[#5ED29C]/25 text-xs">
            <div className="flex items-center gap-2 text-[#5ED29C] font-jakarta font-bold uppercase mb-2">
              <BrainCircuit className="w-4 h-4" />
              <span>AEGIS Operational Assessment</span>
            </div>
            <p className="text-[#F4F7F5] leading-relaxed mb-2.5 text-sm">{incident.aiSummary}</p>
            <p className="text-white/65 leading-relaxed">{incident.description}</p>
          </div>

          {evacuationZones.length > 0 && (
            <div>
              <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-rose-300 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                Evacuation Corridors &amp; High-Risk Sectors
              </h3>
              <div className="flex flex-wrap gap-2">
                {evacuationZones.map((zone, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-950/35 border border-rose-500/30 text-rose-200 font-mono text-xs"
                  >
                    <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                    <span>{zone}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {recommendations.length > 0 && (
            <div>
              <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#5ED29C] mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Recommended Directives
              </h3>
              <ul className="space-y-1.5">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-white/80 text-xs leading-relaxed">
                    <CheckCircle className="w-3.5 h-3.5 text-[#5ED29C] shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-white/45 flex flex-col sm:flex-row justify-between gap-1">
            <span>
              Source: <strong className="text-white/75">{incident.source}</strong>
            </span>
            <span>
              Agency: <strong className="text-white/75">{incident.verifiedByAgency}</strong>
            </span>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 bg-[#070B0A] flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-mono text-white/45 tabular-nums">
            Reported: {new Date(incident.reportedAt).toLocaleString()}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#121C18] hover:bg-white/10 text-white/80 text-xs font-jakarta font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onDispatchBroadcast?.(incident)}
              className="px-4 py-2 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] text-xs font-jakarta font-bold tracking-wide transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>DISPATCH BROADCAST</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
