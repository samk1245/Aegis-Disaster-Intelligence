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
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { ScrollReveal } from '../common/ScrollReveal';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { useScrollReveal } from '../../hooks/useScrollReveal';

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

const RiskProgressBar: React.FC<{
  score: number;
  isCritical: boolean;
  isHigh: boolean;
  delayMs: number;
}> = ({ score, isCritical, isHigh, delayMs }) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.1,
  });

  return (
    <div ref={ref} className="w-full h-2 rounded-full bg-[#121C18] overflow-hidden">
      <motion.div
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: isVisible ? 1 : 0 }}
        transition={{
          duration: MOTION_DURATIONS.meter,
          delay: delayMs / 1000,
          ease: MOTION_EASE.tactical,
        }}
        className={`h-full rounded-full origin-left ${
          isCritical ? 'bg-rose-500' : isHigh ? 'bg-amber-400' : 'bg-[#5ED29C]'
        }`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
};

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

  const gaugeReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.06 });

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
  const criticalCount = risks.filter((r) => r.category === 'Critical').length;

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
      <PageHeader
        icon={<Activity className="w-3.5 h-3.5" />}
        eyebrow="HYDROLOGICAL & MULTI-HAZARD RISK INTELLIGENCE"
        title="Risk Scores, Water-Level Monitoring & Alert Controls"
        description="Live Prayagraj meteorological probe paired with Ganga–Yamuna gauge thresholds and regional vulnerability scoring."
        actions={
          <div className="aegis-well flex items-center gap-5 px-5 py-3 font-mono tabular-nums">
            <div>
              <span className="eyebrow-label text-white/55 block">THEATERS</span>
              <span className="metric-number-compact text-[#5ED29C]">
                <AnimatedCounter value={risks.length} />
              </span>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <span className="eyebrow-label text-white/55 block">CRITICAL</span>
              <span className="metric-number-compact text-rose-300">
                <AnimatedCounter value={criticalCount} />
              </span>
            </div>
          </div>
        }
      />

      {/* Live Prayagraj Weather + Ganga/Yamuna Water Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Live Weather Probe */}
        <AegisCard
          variant="featured"
          interactive
          reveal
          revealDelayMs={0}
          className="lg:col-span-5 p-5 flex flex-col justify-between h-full"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                  <CloudSun className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h2 className="card-heading text-[#F4F7F5]">Prayagraj Atmospheric Probe</h2>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase border ${
                    weather?.available
                      ? 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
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
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">TEMPERATURE</span>
                  <span className="metric-number-compact text-[#F4F7F5]">
                    {weather.temperatureC ?? '--'}°C
                  </span>
                  <span className="block text-[11px] text-[#5ED29C] font-semibold mt-1">
                    {weather.condition || 'Observed'}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">RAINFALL / HUMIDITY</span>
                  <span className="metric-number-compact text-[#80E8B5]">
                    {weather.rainfallMm ?? 0} mm
                  </span>
                  <span className="block text-[11px] text-white/65 mt-1">
                    Humidity {weather.humidity ?? '--'}%
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">WIND / GUST</span>
                  <span className="text-sm font-bold text-[#F4F7F5]">
                    {weather.windSpeedKph ?? '--'} / {weather.gustKph ?? '--'} km/h
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">SURFACE PRESSURE</span>
                  <span className="text-sm font-bold text-amber-300">
                    {weather.pressureHpa ?? '--'} hPa
                  </span>
                </div>
              </div>
            ) : (
              <div className="aegis-well p-4 text-xs text-white/70 leading-relaxed">
                {weatherLoading
                  ? 'Querying live weather at 25.4358°N, 81.8463°E...'
                  : weather?.message}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-[11px] font-mono text-white/55 flex justify-between">
            <span>25.4358°N, 81.8463°E</span>
            <span>
              {weather?.observedAt
                ? `Observed ${new Date(weather.observedAt).toLocaleTimeString()}`
                : 'Awaiting probe'}
            </span>
          </div>
        </AegisCard>

        {/* Ganga / Yamuna Water-Level Gauge Monitor */}
        <ScrollReveal delayMs={80} className="lg:col-span-7">
          <div ref={gaugeReveal.ref} className="aegis-card p-5 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                    <Waves className="w-4 h-4 text-[#5ED29C]" />
                  </span>
                  <h2 className="card-heading text-[#F4F7F5]">
                    Prayagraj River Gauge Monitoring
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-amber-300 uppercase">
                    Demo Hydrological Data
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {waterGauges.map((g, idx) => (
                    <button
                      key={g.station}
                      type="button"
                      onClick={() => setSelectedGaugeIdx(idx)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition-colors cursor-pointer ${
                        idx === selectedGaugeIdx
                          ? 'bg-[#5ED29C] text-[#070B0A] font-bold'
                          : 'bg-[#070B0A] text-white/70 border border-white/10 hover:text-white'
                      }`}
                    >
                      {g.station}
                    </button>
                  ))}
                </div>
              </div>

              {activeGauge && (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-4 font-mono tabular-nums">
                    <div className="aegis-well p-3.5">
                      <span className="eyebrow-label text-white/55 block mb-1">CURRENT LEVEL</span>
                      <span
                        className={`metric-number-compact ${
                          activeGauge.currentMeters >= activeGauge.dangerMeters
                            ? 'text-rose-300'
                            : 'text-[#5ED29C]'
                        }`}
                      >
                        {activeGauge.currentMeters.toFixed(2)} m
                      </span>
                    </div>
                    <div className="aegis-well p-3.5">
                      <span className="eyebrow-label text-white/55 block mb-1">DANGER MARK</span>
                      <span className="metric-number-compact text-amber-300">
                        {activeGauge.dangerMeters.toFixed(2)} m
                      </span>
                    </div>
                    <div className="aegis-well p-3.5">
                      <span className="eyebrow-label text-white/55 block mb-1">RISE RATE</span>
                      <span className="metric-number-compact text-[#F4F7F5]">
                        +{activeGauge.rateCmPerHour} cm/hr
                      </span>
                    </div>
                  </div>

                  <div className="h-48 w-full">
                    {gaugeReveal.isVisible && (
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
                            tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[82.5, 86.0]}
                            stroke="rgba(255,255,255,0.2)"
                            tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0D1412',
                              border: '1px solid rgba(255,255,255,0.15)',
                              borderRadius: '10px',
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
                            isAnimationActive={!gaugeReveal.prefersReducedMotion}
                            animationDuration={650}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Regional Risk Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {risks.map((risk, index) => {
          const meta = getDisasterMeta(risk.primaryHazard);
          const isCritical = risk.category === 'Critical';
          const isHigh = risk.category === 'High';

          return (
            <AegisCard
              key={risk.id}
              variant={isCritical ? 'featured' : 'default'}
              interactive
              reveal
              revealDelayMs={index * 60}
              className="p-5 flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider"
                    style={{ color: meta.colorHex }}
                  >
                    <span>{meta.iconSymbol}</span>
                    <span>{meta.label}</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                        : isHigh
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                        : 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/35'
                    }`}
                  >
                    {risk.category}
                  </span>
                </div>

                <h3 className="card-heading text-[#F4F7F5] mb-1">{risk.region}</h3>
                <p className="secondary-copy mb-4">{risk.country}</p>

                <div className="mb-4">
                  <div className="flex items-baseline justify-between font-mono mb-2 tabular-nums">
                    <span className="eyebrow-label text-white/60">COMPOSITE INDEX</span>
                    <span
                      className={`text-xl font-extrabold ${
                        isCritical
                          ? 'text-rose-300'
                          : isHigh
                          ? 'text-amber-300'
                          : 'text-[#5ED29C]'
                      }`}
                    >
                      <AnimatedCounter value={risk.compositeRiskScore} suffix=" / 100" />
                    </span>
                  </div>
                  <RiskProgressBar
                    score={risk.compositeRiskScore}
                    isCritical={isCritical}
                    isHigh={isHigh}
                    delayMs={Math.min(index * 50, 250)}
                  />
                </div>

                <div className="aegis-well p-3 space-y-1.5 text-xs font-mono mb-4 tabular-nums">
                  <div className="flex justify-between text-white/65">
                    <span>Environmental Threat</span>
                    <span className="text-[#F4F7F5] font-bold">{risk.factors.environmental}%</span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>Population Exposure</span>
                    <span className="text-[#F4F7F5] font-bold">{risk.factors.populationDensity}%</span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>Infrastructure Fragility</span>
                    <span className="text-[#F4F7F5] font-bold">
                      {risk.factors.infrastructureVulnerability}%
                    </span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>Warning Coverage</span>
                    <span className="text-[#5ED29C] font-bold">
                      {risk.factors.earlyWarningCoverage}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-white/65 tabular-nums">
                <div className="flex items-center gap-1.5">
                  <span>Trend:</span>
                  {risk.trend === 'increasing' ? (
                    <span className="text-rose-300 flex items-center gap-0.5 font-bold">
                      <ArrowUpRight className="w-3.5 h-3.5" /> Rising
                    </span>
                  ) : risk.trend === 'decreasing' ? (
                    <span className="text-[#5ED29C] flex items-center gap-0.5 font-bold">
                      <ArrowDownRight className="w-3.5 h-3.5" /> Receding
                    </span>
                  ) : (
                    <span className="text-white/80 flex items-center gap-0.5">
                      <Minus className="w-3.5 h-3.5" /> Stable
                    </span>
                  )}
                </div>
                <span className="text-[#5ED29C] font-semibold">{risk.alertCount} Alerts</span>
              </div>
            </AegisCard>
          );
        })}
      </div>

      {/* Alert Management & Issue Broadcast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AegisCard reveal className="lg:col-span-7 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="card-heading text-[#F4F7F5]">
              Active Emergency Bulletins ({activeAlerts.length})
            </h3>
          </div>
          {activeAlerts.length === 0 ? (
            <p className="secondary-copy py-8 text-center">
              All active alerts have been dismissed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className="aegis-well p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                          alt.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {alt.severity}
                      </span>
                      <span className="text-[11px] font-mono text-white/60">{alt.targetArea}</span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#F4F7F5] leading-snug">
                      {alt.headline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissAlert(alt.id)}
                    className="aegis-btn-secondary px-3 py-1.5 rounded-lg text-[11px] cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          )}
        </AegisCard>

        <ScrollReveal delayMs={80} className="lg:col-span-5">
          <form
            onSubmit={handleBroadcastSubmit}
            className="aegis-card aegis-card-featured p-5 space-y-3.5 h-full"
          >
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                <Radio className="w-4 h-4 text-[#5ED29C]" />
              </span>
              <h3 className="card-heading text-[#F4F7F5]">Issue Emergency Broadcast</h3>
            </div>

            <div>
              <label htmlFor="broadcast-headline" className="eyebrow-label text-white/60 block mb-1.5">
                Bulletin Headline
              </label>
              <input
                id="broadcast-headline"
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Sangam Ward 42 Relocation Notice"
                className="aegis-input w-full px-3.5 py-2.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="broadcast-sector" className="eyebrow-label text-white/60 block mb-1.5">
                  Target Sector
                </label>
                <input
                  id="broadcast-sector"
                  type="text"
                  required
                  value={targetArea}
                  onChange={(e) => setTargetArea(e.target.value)}
                  placeholder="Target sector"
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="broadcast-severity" className="eyebrow-label text-white/60 block mb-1.5">
                  Severity Tier
                </label>
                <select
                  id="broadcast-severity"
                  aria-label="Broadcast severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as EmergencyAlert['severity'])}
                  className="aegis-input w-full px-3.5 py-2.5"
                >
                  <option value="critical">Critical</option>
                  <option value="warning">Warning</option>
                  <option value="advisory">Advisory</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="broadcast-directives" className="eyebrow-label text-white/60 block mb-1.5">
                Public Directives (semicolon separated)
              </label>
              <input
                id="broadcast-directives"
                type="text"
                value={instructionText}
                onChange={(e) => setInstructionText(e.target.value)}
                placeholder="Directives (separate multiple with ;)"
                className="aegis-input w-full px-3.5 py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={submittingAlert || !headline.trim()}
              className="aegis-btn-primary w-full py-2.5 px-4 rounded-xl text-xs cursor-pointer disabled:opacity-50"
            >
              {submittingAlert ? 'Broadcasting...' : 'Broadcast Alert'}
            </button>
          </form>
        </ScrollReveal>
      </div>
    </div>
  );
};
