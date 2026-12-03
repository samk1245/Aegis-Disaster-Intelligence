import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DisasterIncident, WeatherTelemetrySnapshot } from '../../types/disaster';
import {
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
  getStatusBadgeClass,
  formatCompactNumber,
  formatDistance,
  formatSpeed,
  formatTemp,
} from '../../utils/disasterUtils';
import { fetchLiveWeatherAtCoords } from '../../services/api';
import { hudSwapVariants } from '../../utils/motionTokens';
import { SkeletonBlock } from '../common/SkeletonBlock';
import { AegisModal } from '../common/AegisModal';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { DisasterTypeIcon } from '../common/DisasterIcon';

interface IncidentDetailModalProps {
  incident: DisasterIncident | null;
  onClose: () => void;
  onDispatchBroadcast?: (incident: DisasterIncident) => void;
  units?: 'metric' | 'imperial';
  showDemoBadges?: boolean;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  onClose,
  onDispatchBroadcast,
  units = 'metric',
  showDemoBadges = true,
}) => {
  const [liveWeather, setLiveWeather] = useState<WeatherTelemetrySnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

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
    <AegisModal
      title={incident.title}
      eyebrow={incident.id}
      icon={<DisasterTypeIcon type={incident.type} className="w-5 h-5 text-[#53D9D0]" />}
      badges={
        <>
          <RiskTierBadge tier={incident.severity} />
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase ${getStatusBadgeClass(
              incident.status
            )}`}
          >
            {incident.status}
          </span>
          <AegisBadge tone="accent">Risk {incident.threatScore}/100</AegisBadge>
          {showDemoBadges && incident.isDemoScenario && (
            <AegisBadge tone="warning">Demo Scenario</AegisBadge>
          )}
        </>
      }
      onClose={onClose}
      footer={
        <>
          <div className="text-xs font-mono text-[#9AA9A2] tabular-nums">
            Reported: {new Date(incident.reportedAt).toLocaleString()}
          </div>
          <div className="flex items-center gap-2.5">
            <AegisButton variant="secondary" size="sm" onClick={onClose}>
              Close
            </AegisButton>
            <AegisButton
              variant="primary"
              size="sm"
              onClick={() => onDispatchBroadcast?.(incident)}
              leftIcon={<Radio className="w-3.5 h-3.5" />}
            >
              Dispatch Broadcast
            </AegisButton>
          </div>
        </>
      }
    >
      <div className="aegis-well-elevated p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#F5F8F6]/85">
          <MapPin className="w-4 h-4 text-[#5ED29C] shrink-0" />
          <span className="font-semibold text-[#F5F8F6]">{incident.location.name}</span>
          <span className="text-white/25">•</span>
          <span className="text-[#9AA9A2]">
            {incident.location.region}, {incident.location.country}
          </span>
        </div>
        <div className="font-mono text-xs font-semibold text-[#5ED29C] tabular-nums">
          [{incident.location.coordinates[0].toFixed(4)}°N,{' '}
          {incident.location.coordinates[1].toFixed(4)}°E] • R: {incident.location.radiusKm} KM
        </div>
      </div>

      <div>
        <h3 className="eyebrow-label text-[#9AA9A2] mb-2.5 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-[#5ED29C]" />
          Impacted Population &amp; Casualties
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#9AA9A2] block mb-1">EXPOSED</span>
            <span className="metric-number-compact text-[#F5F8F6]">
              {formatCompactNumber(impact.affectedPopulation)}
            </span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#9AA9A2] block mb-1">DISPLACED</span>
            <span className="metric-number-compact text-orange-300">
              {formatCompactNumber(impact.displacedCount)}
            </span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#9AA9A2] block mb-1">CASUALTIES</span>
            <span className="metric-number-compact text-rose-300">{impact.casualties}</span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#9AA9A2] block mb-1">INJURED</span>
            <span className="metric-number-compact text-[#5ED29C]">{impact.injured}</span>
          </div>
        </div>
      </div>

      {hasTelemetryValues && (
        <div>
          <h3 className="eyebrow-label text-[#9AA9A2] mb-2.5 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#5ED29C]" />
            Environmental Parameters
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
            {telemetry.waterLevelMeters !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">WATER LEVEL</span>
                <span className="font-bold text-[#5ED29C]">
                  {formatDistance(telemetry.waterLevelMeters, units)}
                </span>
              </div>
            )}
            {telemetry.windSpeedKph !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">WIND</span>
                <span className="font-bold text-[#F5F8F6]">
                  {formatSpeed(telemetry.windSpeedKph, units)}
                </span>
              </div>
            )}
            {telemetry.gustKph !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">GUST</span>
                <span className="font-bold text-rose-300">
                  {formatSpeed(telemetry.gustKph, units)}
                </span>
              </div>
            )}
            {telemetry.magnitude !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">MAGNITUDE</span>
                <span className="font-bold text-yellow-300">{telemetry.magnitude} M</span>
              </div>
            )}
            {telemetry.rainfallMm !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">RAINFALL</span>
                <span className="font-bold text-[#9AF0C5]">{telemetry.rainfallMm} mm</span>
              </div>
            )}
            {telemetry.airQualityIndex !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">AQI</span>
                <span className="font-bold text-rose-300">{telemetry.airQualityIndex}</span>
              </div>
            )}
            {telemetry.depthKm !== undefined && (
              <div className="aegis-well p-3 flex justify-between">
                <span className="text-[#9AA9A2]">DEPTH</span>
                <span className="font-bold text-orange-300">{telemetry.depthKm} km</span>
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
          <AegisBadge tone={liveWeather?.available ? 'accent' : 'neutral'} pill={false}>
            {weatherLoading ? 'PROBING...' : liveWeather?.provider || 'STANDBY'}
          </AegisBadge>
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
                <span className="text-[#9AA9A2] text-[10px] block">TEMP / COND</span>
                <span className="font-bold text-[#F5F8F6]">
                  {formatTemp(liveWeather.temperatureC, units)} •{' '}
                  {liveWeather.condition || 'Observed'}
                </span>
              </div>
              <div className="aegis-well p-2.5">
                <span className="text-[#9AA9A2] text-[10px] block">WIND / GUST</span>
                <span className="font-bold text-[#9AF0C5]">
                  {formatSpeed(liveWeather.windSpeedKph, units)} /{' '}
                  {formatSpeed(liveWeather.gustKph, units)}
                </span>
              </div>
              <div className="aegis-well p-2.5">
                <span className="text-[#9AA9A2] text-[10px] block">HUMIDITY</span>
                <span className="font-bold text-[#5ED29C]">{liveWeather.humidity ?? '--'}%</span>
              </div>
              <div className="aegis-well p-2.5">
                <span className="text-[#9AA9A2] text-[10px] block">PRECIP / PRESS</span>
                <span className="font-bold text-orange-300">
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
              className="text-xs font-mono text-[#9AA9A2]"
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
        <p className="body-copy font-medium text-[#F5F8F6] mb-2">{incident.aiSummary}</p>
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
              <li
                key={i}
                className="flex items-start gap-2.5 text-[#F5F8F6]/85 text-[13px] leading-relaxed"
              >
                <CheckCircle className="w-4 h-4 text-[#5ED29C] shrink-0 mt-0.5" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-3 border-t border-white/10 text-xs font-mono text-[#9AA9A2] flex flex-col sm:flex-row justify-between gap-1">
        <span>
          Source: <strong className="text-[#F5F8F6]/85">{incident.source}</strong>
        </span>
        <span>
          Agency: <strong className="text-[#F5F8F6]/85">{incident.verifiedByAgency}</strong>
        </span>
      </div>
    </AegisModal>
  );
};
