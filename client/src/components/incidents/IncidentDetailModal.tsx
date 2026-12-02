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
import { SkeletonBlock } from '../common/SkeletonBlock';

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
      className="fixed inset-0 z-[1300] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={incident.title}
        variants={modalPanelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="aegis-card aegis-card-featured relative w-full max-w-3xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-[#F4F7F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-white/10 bg-[#070B0A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#121C18] border border-white/10 text-xl shrink-0">
              {meta.iconSymbol}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5 tabular-nums">
                <span className="font-mono text-xs font-bold text-white/65">
                  {incident.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
                    incident.severity
                  )}`}
                >
                  {incident.severity}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${getStatusBadgeClass(
                    incident.status
                  )}`}
                >
                  {incident.status}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-[#121C18] text-[#5ED29C] border border-[#5ED29C]/35">
                  RISK: {incident.threatScore}/100
                </span>
                {incident.isDemoScenario && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase bg-white/[0.06] text-amber-300 border border-white/10">
                    Demo Scenario
                  </span>
                )}
              </div>
              <h2 className="card-heading text-[#F4F7F5] leading-snug truncate">
                {incident.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tactical briefing"
            className="p-2 rounded-xl bg-[#121C18] hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
          <div className="aegis-well-elevated p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-white/85">
              <MapPin className="w-4 h-4 text-[#5ED29C] shrink-0" />
              <span className="font-bold text-[#F4F7F5]">{incident.location.name}</span>
              <span className="text-white/30">•</span>
              <span className="text-white/75">
                {incident.location.region}, {incident.location.country}
              </span>
            </div>
            <div className="font-mono text-xs font-semibold text-[#5ED29C] tabular-nums">
              [{incident.location.coordinates[0].toFixed(4)}°N,{' '}
              {incident.location.coordinates[1].toFixed(4)}°E] • R:{' '}
              {incident.location.radiusKm} KM
            </div>
          </div>

          <div>
            <h3 className="eyebrow-label text-white/65 mb-2.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#5ED29C]" />
              Impacted Population &amp; Casualties
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-white/55 block mb-1">EXPOSED</span>
                <span className="metric-number-compact text-[#F4F7F5]">
                  {formatCompactNumber(impact.affectedPopulation)}
                </span>
              </div>
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-white/55 block mb-1">DISPLACED</span>
                <span className="metric-number-compact text-amber-300">
                  {formatCompactNumber(impact.displacedCount)}
                </span>
              </div>
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-white/55 block mb-1">CASUALTIES</span>
                <span className="metric-number-compact text-rose-300">
                  {impact.casualties}
                </span>
              </div>
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-white/55 block mb-1">INJURED</span>
                <span className="metric-number-compact text-[#5ED29C]">
                  {impact.injured}
                </span>
              </div>
            </div>
          </div>

          {hasTelemetryValues && (
            <div>
              <h3 className="eyebrow-label text-white/65 mb-2.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#5ED29C]" />
                Environmental Parameters
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
                {telemetry.waterLevelMeters !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">WATER LEVEL</span>
                    <span className="font-bold text-[#5ED29C]">{telemetry.waterLevelMeters} m</span>
                  </div>
                )}
                {telemetry.windSpeedKph !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">WIND</span>
                    <span className="font-bold text-[#F4F7F5]">{telemetry.windSpeedKph} km/h</span>
                  </div>
                )}
                {telemetry.gustKph !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">GUST</span>
                    <span className="font-bold text-rose-300">{telemetry.gustKph} km/h</span>
                  </div>
                )}
                {telemetry.magnitude !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">MAGNITUDE</span>
                    <span className="font-bold text-yellow-300">{telemetry.magnitude} M</span>
                  </div>
                )}
                {telemetry.rainfallMm !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">RAINFALL</span>
                    <span className="font-bold text-[#80E8B5]">{telemetry.rainfallMm} mm</span>
                  </div>
                )}
                {telemetry.airQualityIndex !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">AQI</span>
                    <span className="font-bold text-rose-300">{telemetry.airQualityIndex}</span>
                  </div>
                )}
                {telemetry.depthKm !== undefined && (
                  <div className="aegis-well p-3 flex justify-between">
                    <span className="text-white/55">DEPTH</span>
                    <span className="font-bold text-amber-300">{telemetry.depthKm} km</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Live Coordinate Weather Probe */}
          <div className="aegis-well-elevated p-4 text-xs">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-[#5ED29C] eyebrow-label">
                <CloudSun className="w-4 h-4" />
                <span>Live Coordinate Atmospheric Probe</span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-[#070B0A] border border-white/10 text-white/80 uppercase">
                {weatherLoading ? 'PROBING...' : liveWeather?.provider || 'STANDBY'}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {weatherLoading ? (
                <motion.div
                  key="weather-loading"
                  variants={hudSwapVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                >
                  <SkeletonBlock className="h-14 rounded-xl" />
                  <SkeletonBlock className="h-14 rounded-xl" />
                  <SkeletonBlock className="h-14 rounded-xl" />
                  <SkeletonBlock className="h-14 rounded-xl" />
                </motion.div>
              ) : liveWeather?.available ? (
                <motion.div
                  key="weather-ready"
                  variants={hudSwapVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs tabular-nums"
                >
                  <div className="aegis-well p-2.5">
                    <span className="text-white/55 text-[10px] block">TEMP / COND</span>
                    <span className="font-bold text-[#F4F7F5]">
                      {liveWeather.temperatureC ?? '--'}°C • {liveWeather.condition || 'Observed'}
                    </span>
                  </div>
                  <div className="aegis-well p-2.5">
                    <span className="text-white/55 text-[10px] block">WIND / GUST</span>
                    <span className="font-bold text-[#80E8B5]">
                      {liveWeather.windSpeedKph ?? '--'} / {liveWeather.gustKph ?? '--'} km/h
                    </span>
                  </div>
                  <div className="aegis-well p-2.5">
                    <span className="text-white/55 text-[10px] block">HUMIDITY</span>
                    <span className="font-bold text-[#5ED29C]">
                      {liveWeather.humidity ?? '--'}%
                    </span>
                  </div>
                  <div className="aegis-well p-2.5">
                    <span className="text-white/55 text-[10px] block">PRECIP / PRESS</span>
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
                  className="text-xs font-mono text-white/65"
                >
                  {liveWeather?.message ||
                    'Live atmospheric probe offline — utilizing local scenario telemetry.'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* AI Assessment */}
          <div className="aegis-well-elevated p-4 border-[#5ED29C]/25">
            <div className="flex items-center gap-2 text-[#5ED29C] eyebrow-label mb-2">
              <BrainCircuit className="w-4 h-4" />
              <span>AEGIS Operational Assessment</span>
            </div>
            <p className="body-copy font-medium text-[#F4F7F5] mb-2.5">{incident.aiSummary}</p>
            <p className="secondary-copy">{incident.description}</p>
          </div>

          {evacuationZones.length > 0 && (
            <div>
              <h3 className="eyebrow-label text-rose-300 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                Evacuation Corridors &amp; High-Risk Sectors
              </h3>
              <div className="flex flex-wrap gap-2">
                {evacuationZones.map((zone, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-950/40 border border-rose-500/35 text-rose-200 font-mono text-xs"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>{zone}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {recommendations.length > 0 && (
            <div>
              <h3 className="eyebrow-label text-[#5ED29C] mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Recommended Directives
              </h3>
              <ul className="space-y-2">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-white/85 text-[13px] leading-relaxed">
                    <CheckCircle className="w-4 h-4 text-[#5ED29C] shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-3 border-t border-white/10 text-xs font-mono text-white/55 flex flex-col sm:flex-row justify-between gap-1">
            <span>
              Source: <strong className="text-white/85">{incident.source}</strong>
            </span>
            <span>
              Agency: <strong className="text-white/85">{incident.verifiedByAgency}</strong>
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 border-t border-white/10 bg-[#070B0A] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-white/55 tabular-nums">
            Reported: {new Date(incident.reportedAt).toLocaleString()}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="aegis-btn-secondary px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onDispatchBroadcast?.(incident)}
              className="aegis-btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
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
