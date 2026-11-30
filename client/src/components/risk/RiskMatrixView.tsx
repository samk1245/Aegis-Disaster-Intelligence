import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CloudSun,
  Minus,
  Radio,
  RefreshCw,
  Waves,
} from 'lucide-react';
import {
  DisasterType,
  EmergencyAlert,
  RegionalRiskMetric,
  WaterGaugeReading,
  WeatherTelemetrySnapshot,
} from '../../types/disaster';
import { getDisasterMeta } from '../../utils/disasterUtils';
import { fetchLiveWeatherAtCoords } from '../../services/api';
import { PRAYAGRAJ_CENTER } from '../../data/prayagrajData';
import {
  tacticalGridVariants,
  tacticalItemVariants,
  MOTION_DURATIONS,
  MOTION_EASE,
} from '../../utils/motionTokens';

interface RiskMatrixViewProps {
  risks: RegionalRiskMetric[];
  waterGauges: WaterGaugeReading[];
  alerts: EmergencyAlert[];
  onCreateBroadcast: (payload: {
    headline: string;
    severity: EmergencyAlert['severity'];
    targetArea: string;
    disasterType: DisasterType;
    instructions: string[];
    issuedBy: string;
  }) => Promise<void>;
  onDismissAlert: (id: string) => void;
}

export const RiskMatrixView: React.FC<RiskMatrixViewProps> = ({
  risks,
  waterGauges,
  alerts,
  onCreateBroadcast,
  onDismissAlert,
}) => {
  const [selectedGaugeIdx, setSelectedGaugeIdx] = useState(0);
  const [weather, setWeather] = useState<WeatherTelemetrySnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // New Broadcast Form
  const [headline, setHeadline] = useState('');
  const [targetArea, setTargetArea] = useState('Daraganj & Sangam Wards, Prayagraj');
  const [severity, setSeverity] = useState<EmergencyAlert['severity']>('warning');
  const [instructionText, setInstructionText] = useState(
    'Proceed to KP Ground or Parade Relief Camp if ground floor floods.'
  );
  const [submittingAlert, setSubmittingAlert] = useState(false);

  const loadPrayagrajWeather = async () => {
    setWeatherLoading(true);
    try {
      const snap = await fetchLiveWeatherAtCoords(PRAYAGRAJ_CENTER[0], PRAYAGRAJ_CENTER[1]);
      setWeather(snap);
    } catch {
      setWeather({
        provider: 'offline-fallback',
        available: false,
        coordinates: PRAYAGRAJ_CENTER,
        observedAt: new Date().toISOString(),
        message: 'Backend atmospheric probe offline — start server to query live Open-Meteo / OWM.',
      });
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadPrayagrajWeather();
  }, []);

  const activeGauge = waterGauges[selectedGaugeIdx] || waterGauges[0];
  const activeAlerts = alerts.filter((a) => a.active !== false);

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim() || !targetArea.trim()) return;
    setSubmittingAlert(true);
    try {
      await onCreateBroadcast({
        headline: headline.trim(),
        severity,
        targetArea: targetArea.trim(),
        disasterType: 'flood',
        instructions: instructionText
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean),
        issuedBy: 'AEGIS Prayagraj Risk Desk',
      });
      setHeadline('');
    } finally {
      setSubmittingAlert(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              HYDROLOGICAL &amp; MULTI-HAZARD RISK INTELLIGENCE
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Risk Scores, Water-Level Monitoring &amp; Alert Controls
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Live Prayagraj meteorological probe paired with Ganga–Yamuna gauge thresholds and regional vulnerability scoring.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#070B0A] px-4 py-2.5 rounded-lg border border-white/10 font-mono text-xs tabular-nums">
          <div>
            <span className="text-white/45 block text-[10px]">THEATERS</span>
            <span className="text-[#5ED29C] font-bold text-base">{risks.length}</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <span className="text-white/45 block text-[10px]">CRITICAL</span>
            <span className="text-rose-300 font-bold text-base">
              {risks.filter((r) => r.category === 'Critical').length}
            </span>
          </div>
        </div>
      </div>

      {/* Live Prayagraj Weather + Ganga/Yamuna Water Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Live Weather Probe */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-[#5ED29C]" />
                <h2 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                  Prayagraj Atmospheric Probe
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase border ${
                    weather?.available
                      ? 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {weather?.available ? `LIVE: ${weather.provider}` : 'OFFLINE'}
                </span>
                <button
                  type="button"
                  onClick={loadPrayagrajWeather}
                  disabled={weatherLoading}
                  aria-label="Refresh Prayagraj weather"
                  className="p-1.5 rounded-lg bg-[#121C18] hover:bg-[#192822] border border-white/10 text-[#5ED29C] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {weather?.available ? (
              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">TEMPERATURE</span>
                  <span className="text-lg font-bold text-[#F4F7F5]">
                    {weather.temperatureC ?? '--'}°C
                  </span>
                  <span className="block text-[10px] text-[#5ED29C] mt-0.5">
                    {weather.condition || 'Observed'}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">RAINFALL / HUMIDITY</span>
                  <span className="text-lg font-bold text-[#80E8B5]">
                    {weather.rainfallMm ?? 0} mm
                  </span>
                  <span className="block text-[10px] text-white/55 mt-0.5">
                    Humidity {weather.humidity ?? '--'}%
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">WIND / GUST</span>
                  <span className="font-bold text-[#F4F7F5]">
                    {weather.windSpeedKph ?? '--'} / {weather.gustKph ?? '--'} km/h
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">SURFACE PRESSURE</span>
                  <span className="font-bold text-amber-300">
                    {weather.pressureHpa ?? '--'} hPa
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-white/60">
                {weatherLoading
                  ? 'Querying live weather at 25.4358°N, 81.8463°E...'
                  : weather?.message}
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] font-mono text-white/45 flex justify-between">
            <span>25.4358°N, 81.8463°E</span>
            <span>
              {weather?.observedAt
                ? `Observed ${new Date(weather.observedAt).toLocaleTimeString()}`
                : 'Awaiting probe'}
            </span>
          </div>
        </div>

        {/* Ganga / Yamuna Water-Level Gauge Monitor */}
        <div className="lg:col-span-7 p-4 rounded-xl bg-[#0D1412] border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Waves className="w-4 h-4 text-[#5ED29C]" />
              <h2 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                Prayagraj River Gauge Monitoring
              </h2>
              <span className="px-2 py-0.5 rounded bg-white/[0.06] font-mono text-[9px] text-amber-300 uppercase">
                Demo Hydrological Data
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {waterGauges.map((g, idx) => (
                <button
                  key={g.station}
                  type="button"
                  onClick={() => setSelectedGaugeIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-colors cursor-pointer ${
                    idx === selectedGaugeIdx
                      ? 'bg-[#5ED29C] text-[#070B0A] font-bold'
                      : 'bg-[#070B0A] text-white/65 border border-white/10 hover:text-white'
                  }`}
                >
                  {g.station}
                </button>
              ))}
            </div>
          </div>

          {activeGauge && (
            <>
              <div className="grid grid-cols-3 gap-2.5 mb-3 font-mono text-xs tabular-nums">
                <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">CURRENT LEVEL</span>
                  <span
                    className={`text-base font-bold ${
                      activeGauge.currentMeters >= activeGauge.dangerMeters
                        ? 'text-rose-300'
                        : 'text-[#5ED29C]'
                    }`}
                  >
                    {activeGauge.currentMeters.toFixed(2)} m
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">DANGER MARK</span>
                  <span className="text-base font-bold text-amber-300">
                    {activeGauge.dangerMeters.toFixed(2)} m
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/10">
                  <span className="text-white/45 text-[10px] block">RISE RATE</span>
                  <span className="text-base font-bold text-[#F4F7F5]">
                    +{activeGauge.rateCmPerHour} cm/hr
                  </span>
                </div>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeGauge.history}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="riverGaugeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#5ED29C" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#5ED29C" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="time"
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.55)' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[82.5, 86.0]}
                      stroke="rgba(255,255,255,0.2)"
                      tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.55)' }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0D1412',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '8px',
                        fontSize: '11px',
                      }}
                    />
                    <ReferenceLine
                      y={activeGauge.dangerMeters}
                      stroke="#f43f5e"
                      strokeDasharray="4 4"
                      label={{ value: 'Danger 84.73m', fill: '#fda4af', fontSize: 10 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="level"
                      stroke="#5ED29C"
                      strokeWidth={2}
                      fill="url(#riverGaugeGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Regional Risk Matrix */}
      <motion.div
        variants={tacticalGridVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
      >
        {risks.map((risk, index) => {
          const meta = getDisasterMeta(risk.primaryHazard);
          const isCritical = risk.category === 'Critical';
          const isHigh = risk.category === 'High';

          return (
            <motion.div
              key={risk.id}
              variants={tacticalItemVariants}
              className="p-4 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className="flex items-center gap-1.5 font-mono text-xs font-semibold"
                    style={{ color: meta.colorHex }}
                  >
                    <span>{meta.iconSymbol}</span>
                    <span>{meta.label}</span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : isHigh
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/30'
                    }`}
                  >
                    {risk.category}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#F4F7F5] mb-0.5">{risk.region}</h3>
                <p className="text-xs text-white/50 mb-3">{risk.country}</p>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5 tabular-nums">
                    <span className="text-white/50">COMPOSITE INDEX:</span>
                    <span
                      className={`font-bold ${
                        isCritical
                          ? 'text-rose-300'
                          : isHigh
                          ? 'text-amber-300'
                          : 'text-[#5ED29C]'
                      }`}
                    >
                      {risk.compositeRiskScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#121C18] overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: MOTION_DURATIONS.meter,
                        delay: Math.min(index * 0.04, 0.24),
                        ease: MOTION_EASE.tactical,
                      }}
                      className={`h-full rounded-full origin-left ${
                        isCritical ? 'bg-rose-500' : isHigh ? 'bg-amber-400' : 'bg-[#5ED29C]'
                      }`}
                      style={{ width: `${risk.compositeRiskScore}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] font-mono mb-4 tabular-nums">
                  <div className="flex justify-between text-white/55">
                    <span>Environmental Threat:</span>
                    <span className="text-[#F4F7F5] font-semibold">{risk.factors.environmental}%</span>
                  </div>
                  <div className="flex justify-between text-white/55">
                    <span>Population Exposure:</span>
                    <span className="text-[#F4F7F5] font-semibold">{risk.factors.populationDensity}%</span>
                  </div>
                  <div className="flex justify-between text-white/55">
                    <span>Infrastructure Fragility:</span>
                    <span className="text-[#F4F7F5] font-semibold">
                      {risk.factors.infrastructureVulnerability}%
                    </span>
                  </div>
                  <div className="flex justify-between text-white/55">
                    <span>Warning Coverage:</span>
                    <span className="text-[#5ED29C] font-semibold">
                      {risk.factors.earlyWarningCoverage}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-white/50 tabular-nums">
                <div className="flex items-center gap-1">
                  <span>Trend:</span>
                  {risk.trend === 'increasing' ? (
                    <span className="text-rose-300 flex items-center gap-0.5 font-semibold">
                      <ArrowUpRight className="w-3.5 h-3.5" /> Rising
                    </span>
                  ) : risk.trend === 'decreasing' ? (
                    <span className="text-[#5ED29C] flex items-center gap-0.5 font-semibold">
                      <ArrowDownRight className="w-3.5 h-3.5" /> Receding
                    </span>
                  ) : (
                    <span className="text-white/75 flex items-center gap-0.5">
                      <Minus className="w-3.5 h-3.5" /> Stable
                    </span>
                  )}
                </div>
                <span className="text-[#5ED29C]">{risk.alertCount} Alerts</span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Alert Management & Issue Broadcast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
              Active Emergency Bulletins ({activeAlerts.length})
            </h3>
          </div>
          {activeAlerts.length === 0 ? (
            <p className="text-xs text-white/50 py-6 text-center">
              All active alerts have been dismissed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className="p-3 rounded-lg bg-[#070B0A] border border-white/10 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                          alt.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {alt.severity}
                      </span>
                      <span className="text-[10px] font-mono text-white/50">{alt.targetArea}</span>
                    </div>
                    <p className="text-xs font-semibold text-[#F4F7F5]">{alt.headline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissAlert(alt.id)}
                    className="px-2.5 py-1 rounded bg-[#121C18] hover:bg-white/10 text-[10px] font-mono text-white/70 cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleBroadcastSubmit}
          className="lg:col-span-5 p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#5ED29C]" />
            <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
              Issue Emergency Broadcast
            </h3>
          </div>

          <input
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Alert headline (e.g. Sangam Ward 42 Relocation Notice)"
            className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={targetArea}
              onChange={(e) => setTargetArea(e.target.value)}
              placeholder="Target sector"
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] focus:outline-none focus:border-[#5ED29C]/60"
            />
            <select
              aria-label="Broadcast severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as EmergencyAlert['severity'])}
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] focus:outline-none focus:border-[#5ED29C]/60"
            >
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="advisory">Advisory</option>
            </select>
          </div>

          <input
            type="text"
            value={instructionText}
            onChange={(e) => setInstructionText(e.target.value)}
            placeholder="Directives (separate multiple with ;)"
            className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] focus:outline-none focus:border-[#5ED29C]/60"
          />

          <button
            type="submit"
            disabled={submittingAlert || !headline.trim()}
            className="w-full py-2 px-4 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] disabled:opacity-50 text-[#070B0A] font-jakarta text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {submittingAlert ? 'Broadcasting...' : 'Broadcast Alert'}
          </button>
        </form>
      </div>
    </div>
  );
};
