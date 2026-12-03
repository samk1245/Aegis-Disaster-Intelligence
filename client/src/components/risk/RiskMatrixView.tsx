import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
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
  BrainCircuit,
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
import {
  formatDistance,
  formatSpeed,
  formatTemp,
  getDisasterMeta,
  RiskTier,
} from '../../utils/disasterUtils';
import { fetchLiveWeatherAtCoords } from '../../services/api';
import { PRAYAGRAJ_CENTER } from '../../data/prayagrajData';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { ScrollReveal } from '../common/ScrollReveal';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { SkeletonBlock } from '../common/SkeletonBlock';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisTabs } from '../common/AegisTabs';
import { AegisSelect } from '../common/AegisSelect';
import { AegisChartTooltip } from '../common/AegisChartTooltip';
import { AegisEmptyState } from '../common/AegisEmptyState';
import { DisasterTypeIcon } from '../common/DisasterIcon';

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
  units?: 'metric' | 'imperial';
  showDemoBadges?: boolean;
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
    <div ref={ref} className="w-full h-2 rounded-full bg-[#10201A] overflow-hidden">
      <motion.div
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: isVisible ? 1 : 0 }}
        transition={{
          duration: MOTION_DURATIONS.meter,
          delay: delayMs / 1000,
          ease: MOTION_EASE.tactical,
        }}
        className={`h-full rounded-full origin-left ${
          isCritical
            ? 'bg-gradient-to-r from-rose-500 to-rose-400'
            : isHigh
            ? 'bg-gradient-to-r from-orange-500 to-amber-400'
            : 'bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]'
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
  units = 'metric',
  showDemoBadges = true,
}) => {
  const [selectedGaugeIdx, setSelectedGaugeIdx] = useState(0);
  const [weather, setWeather] = useState<WeatherTelemetrySnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'Critical' | 'High' | 'Moderate' | 'Low'
  >('all');

  const gaugeReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.06 });
  const forecastReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.06 });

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
        message:
          'Backend atmospheric probe offline — start server to query live Open-Meteo / OWM.',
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

  const filteredRisks = useMemo(() => {
    if (categoryFilter === 'all') return risks;
    return risks.filter((r) => r.category === categoryFilter);
  }, [risks, categoryFilter]);

  // AI Flood Risk Prediction Model
  const aiPrediction = useMemo(() => {
    const baseLevel = activeGauge?.currentMeters ?? 84.9;
    const rateMetersHr = (activeGauge?.rateCmPerHour ?? 4.0) / 100;
    const rainBoost = weather?.available
      ? Math.min(0.08, (weather.rainfallMm ?? 0) * 0.004)
      : 0.02;

    const observedPoints = (activeGauge?.history || []).slice(-4).map((pt) => ({
      time: pt.time,
      observed: Number(pt.level.toFixed(2)),
      predicted: null as number | null,
    }));

    const lastObserved = observedPoints[observedPoints.length - 1]?.observed ?? baseLevel;
    const forecastOffsets = [
      { time: '+2h (AI)', factor: 2 },
      { time: '+4h (AI)', factor: 3.85 },
      { time: '+6h (AI)', factor: 5.5 },
    ];

    const series = [
      ...observedPoints.map((p, idx) =>
        idx === observedPoints.length - 1 ? { ...p, predicted: p.observed } : p
      ),
      ...forecastOffsets.map((step) => ({
        time: step.time,
        observed: null as number | null,
        predicted: Number((lastObserved + step.factor * (rateMetersHr + rainBoost)).toFixed(2)),
      })),
    ];

    const peakPredicted = series[series.length - 1]?.predicted ?? baseLevel;
    const aboveDanger = peakPredicted - (activeGauge?.dangerMeters ?? 84.73);
    const rainFactor = weather?.available ? Math.min(14, (weather.rainfallMm ?? 0) * 0.8) : 6;
    const score = Math.min(98, Math.max(42, Math.round(74 + aboveDanger * 28 + rainFactor)));
    const level: RiskTier = score >= 85 ? 'critical' : score >= 70 ? 'high' : 'moderate';

    return {
      score,
      level,
      peakPredicted,
      series,
    };
  }, [activeGauge, weather]);

  const comparisonData = useMemo(
    () =>
      risks.slice(0, 6).map((r) => ({
        name: r.region.split(' ')[0].replace(/–.*/, ''),
        fullRegion: r.region,
        composite: r.compositeRiskScore,
        environmental: r.factors.environmental,
      })),
    [risks]
  );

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

  const toTier = (cat: RegionalRiskMetric['category']): RiskTier => {
    if (cat === 'Critical') return 'critical';
    if (cat === 'High') return 'high';
    if (cat === 'Moderate') return 'moderate';
    return 'low';
  };

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        icon={<Activity className="w-3.5 h-3.5" />}
        eyebrow="AI Risk Prediction & Hydrological Intelligence"
        title="Flood Risk Prediction, Water Gauges & Alert Controls"
        description="Live atmospheric telemetry paired with river gauge forecasts, regional risk comparisons, and emergency alert controls."
        actions={
          <div className="aegis-well flex items-center gap-5 px-5 py-3 font-mono tabular-nums">
            <div>
              <span className="eyebrow-label text-[#9AA9A2] block">THEATERS</span>
              <span className="metric-number-compact text-[#5ED29C]">
                <AnimatedCounter value={risks.length} />
              </span>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <span className="eyebrow-label text-[#9AA9A2] block">CRITICAL</span>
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
                <span className="p-1.5 rounded-lg bg-[#10251D] border border-[#5ED29C]/30">
                  <CloudSun className="w-4 h-4 text-[#53D9D0]" />
                </span>
                <h2 className="card-heading text-[#F5F8F6]">Atmospheric Probe</h2>
              </div>
              <div className="flex items-center gap-2">
                <AegisBadge tone={weather?.available ? 'accent' : 'warning'}>
                  {weather?.available ? `LIVE: ${weather.provider}` : 'OFFLINE'}
                </AegisBadge>
                <button
                  type="button"
                  onClick={loadPrayagrajWeather}
                  disabled={weatherLoading}
                  aria-label="Refresh Prayagraj weather"
                  className="p-1.5 rounded-lg bg-[#10251D] hover:bg-[#163328] border border-white/10 text-[#5ED29C] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {weatherLoading ? (
              <div className="grid grid-cols-2 gap-3">
                <SkeletonBlock className="h-20 rounded-xl" />
                <SkeletonBlock className="h-20 rounded-xl" />
                <SkeletonBlock className="h-16 rounded-xl" />
                <SkeletonBlock className="h-16 rounded-xl" />
              </div>
            ) : weather?.available ? (
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">TEMPERATURE</span>
                  <span className="metric-number-compact text-[#F5F8F6]">
                    {formatTemp(weather.temperatureC, units)}
                  </span>
                  <span className="block text-[11px] text-[#5ED29C] font-semibold mt-1">
                    {weather.condition || 'Observed'}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">RAINFALL / HUMIDITY</span>
                  <span className="metric-number-compact text-[#53D9D0]">
                    {weather.rainfallMm ?? 0} mm
                  </span>
                  <span className="block text-[11px] text-[#9AA9A2] mt-1">
                    Humidity {weather.humidity ?? '--'}%
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">WIND / GUST</span>
                  <span className="text-sm font-bold text-[#F5F8F6]">
                    {formatSpeed(weather.windSpeedKph, units)} /{' '}
                    {formatSpeed(weather.gustKph, units)}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">PRESSURE</span>
                  <span className="text-sm font-bold text-orange-300">
                    {weather.pressureHpa ?? '--'} hPa
                  </span>
                </div>
              </div>
            ) : (
              <div className="aegis-well p-4 text-xs text-[#9AA9A2] leading-relaxed">
                {weather?.message}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-[11px] font-mono text-[#9AA9A2] flex justify-between">
            <span>25.4358°N, 81.8463°E</span>
            <span>
              {weather?.observedAt
                ? `Observed ${new Date(weather.observedAt).toLocaleTimeString()}`
                : 'Awaiting probe'}
            </span>
          </div>
        </AegisCard>

        {/* Ganga / Yamuna Water-Level Gauge Monitor */}
        <ScrollReveal delayMs={70} className="lg:col-span-7">
          <div ref={gaugeReveal.ref} className="aegis-card p-5 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                    <Waves className="w-4 h-4 text-[#5ED29C]" />
                  </span>
                  <h2 className="card-heading text-[#F5F8F6]">River Water-Level Trends</h2>
                  {showDemoBadges && <AegisBadge tone="warning">Demo Gauge Series</AegisBadge>}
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
                          : 'bg-[#080D0B] text-[#9AA9A2] border border-white/10 hover:text-white'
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
                      <span className="eyebrow-label text-[#9AA9A2] block mb-1">CURRENT LEVEL</span>
                      <span
                        className={`metric-number-compact ${
                          activeGauge.currentMeters >= activeGauge.dangerMeters
                            ? 'text-rose-300'
                            : 'text-[#5ED29C]'
                        }`}
                      >
                        {formatDistance(activeGauge.currentMeters, units)}
                      </span>
                    </div>
                    <div className="aegis-well p-3.5">
                      <span className="eyebrow-label text-[#9AA9A2] block mb-1">DANGER MARK</span>
                      <span className="metric-number-compact text-orange-300">
                        {formatDistance(activeGauge.dangerMeters, units)}
                      </span>
                    </div>
                    <div className="aegis-well p-3.5">
                      <span className="eyebrow-label text-[#9AA9A2] block mb-1">RISE RATE</span>
                      <span className="metric-number-compact text-[#53D9D0]">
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
                              <stop offset="5%" stopColor="#5ED29C" stopOpacity={0.36} />
                              <stop offset="95%" stopColor="#53D9D0" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="time"
                            stroke="rgba(255,255,255,0.18)"
                            tick={{ fontSize: 11, fill: '#9AA9A2' }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={['dataMin - 0.3', (max: number) => Math.max(86.0, Number((max + 0.3).toFixed(1)))]}
                            stroke="rgba(255,255,255,0.18)"
                            tick={{ fontSize: 11, fill: '#9AA9A2' }}
                            tickLine={false}
                          />
                          <Tooltip content={<AegisChartTooltip unitSuffix=" m" />} />
                          <ReferenceLine
                            y={activeGauge.dangerMeters}
                            stroke="#F43F5E"
                            strokeDasharray="4 4"
                            label={{ value: 'Danger 84.73m', fill: '#FDA4AF', fontSize: 10 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="level"
                            name="Stage Level"
                            stroke="#5ED29C"
                            strokeWidth={2.2}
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

      {/* AI Flood Risk Prediction & Regional Comparison */}
      <ScrollReveal yOffset={16} durationMs={520}>
        <div ref={forecastReveal.ref} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <AegisCard variant="featured" className="lg:col-span-7 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#10251D] border border-[#53D9D0]/35">
                  <BrainCircuit className="w-4 h-4 text-[#53D9D0]" />
                </span>
                <div>
                  <h2 className="card-heading text-[#F5F8F6]">AI 6-Hour Flood Risk Forecast</h2>
                  <p className="text-[11px] text-[#9AA9A2]">
                    Projected crest for {activeGauge?.station} combining river rise rate + weather
                    input
                  </p>
                </div>
              </div>
              {showDemoBadges && (
                <AegisBadge tone="warning">Model Forecast • Demo Projection</AegisBadge>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-[#9AA9A2] block mb-1">FLOOD RISK SCORE</span>
                <span className="metric-number-compact aegis-gradient-text">
                  <AnimatedCounter value={aiPrediction.score} suffix="/100" />
                </span>
              </div>
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-[#9AA9A2] block mb-1">RISK TIER</span>
                <div className="mt-1">
                  <RiskTierBadge tier={aiPrediction.level} />
                </div>
              </div>
              <div className="aegis-well p-3.5">
                <span className="eyebrow-label text-[#9AA9A2] block mb-1">+6H PROJECTED</span>
                <span className="metric-number-compact text-[#53D9D0]">
                  {formatDistance(aiPrediction.peakPredicted, units)}
                </span>
              </div>
            </div>

            <div className="h-48 w-full">
              {forecastReveal.isVisible && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={aiPrediction.series}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="aiForecastGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#53D9D0" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#53D9D0" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="time"
                      stroke="rgba(255,255,255,0.18)"
                      tick={{ fontSize: 11, fill: '#9AA9A2' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={['dataMin - 0.3', (max: number) => Math.max(86.2, Number((max + 0.3).toFixed(1)))]}
                      stroke="rgba(255,255,255,0.18)"
                      tick={{ fontSize: 11, fill: '#9AA9A2' }}
                      tickLine={false}
                    />
                    <Tooltip content={<AegisChartTooltip unitSuffix=" m" />} />
                    <ReferenceLine
                      y={activeGauge?.dangerMeters ?? 84.73}
                      stroke="#F43F5E"
                      strokeDasharray="4 4"
                    />
                    <Area
                      type="monotone"
                      dataKey="observed"
                      name="Observed Gauge"
                      stroke="#5ED29C"
                      strokeWidth={2}
                      fill="transparent"
                      connectNulls={false}
                      isAnimationActive={!forecastReveal.prefersReducedMotion}
                    />
                    <Area
                      type="monotone"
                      dataKey="predicted"
                      name="AI Crest Projection"
                      stroke="#53D9D0"
                      strokeWidth={2.4}
                      strokeDasharray="5 4"
                      fill="url(#aiForecastGrad)"
                      connectNulls={false}
                      isAnimationActive={!forecastReveal.prefersReducedMotion}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </AegisCard>

          {/* Sector Risk Comparison Chart */}
          <AegisCard className="lg:col-span-5 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="card-heading text-[#F5F8F6]">Risk Score Comparison</h2>
                <p className="text-[11px] text-[#9AA9A2]">
                  Composite vs environmental threat across monitored sectors
                </p>
              </div>
              <AegisBadge tone="cyan">0–100 SCALE</AegisBadge>
            </div>

            <div className="h-64 w-full">
              {forecastReveal.isVisible && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={comparisonData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      stroke="rgba(255,255,255,0.18)"
                      tick={{ fontSize: 11, fill: '#9AA9A2' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="rgba(255,255,255,0.18)"
                      tick={{ fontSize: 11, fill: '#9AA9A2' }}
                      tickLine={false}
                    />
                    <Tooltip content={<AegisChartTooltip unitSuffix="/100" />} />
                    <Bar
                      dataKey="composite"
                      name="Composite Risk"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={!forecastReveal.prefersReducedMotion}
                    >
                      {comparisonData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            entry.composite >= 85
                              ? '#F43F5E'
                              : entry.composite >= 70
                              ? '#F97316'
                              : '#5ED29C'
                          }
                        />
                      ))}
                    </Bar>
                    <Bar
                      dataKey="environmental"
                      name="Environmental"
                      fill="#53D9D0"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={!forecastReveal.prefersReducedMotion}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </AegisCard>
        </div>
      </ScrollReveal>

      {/* Regional Risk Matrix Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AegisTabs
          ariaLabel="Filter risk tiers"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={[
            { id: 'all', label: 'All Sectors', count: risks.length },
            {
              id: 'Critical',
              label: 'Critical',
              count: risks.filter((r) => r.category === 'Critical').length,
            },
            {
              id: 'High',
              label: 'High Risk',
              count: risks.filter((r) => r.category === 'High').length,
            },
            {
              id: 'Moderate',
              label: 'Moderate',
              count: risks.filter((r) => r.category === 'Moderate').length,
            },
            {
              id: 'Low',
              label: 'Low Risk',
              count: risks.filter((r) => r.category === 'Low').length,
            },
          ]}
        />
      </div>

      {/* Regional Risk Matrix */}
      {filteredRisks.length === 0 ? (
        <AegisEmptyState
          title="No sectors in this risk tier"
          description="Select another tier to inspect sector vulnerability factors."
          actionLabel="Show all sectors"
          onAction={() => setCategoryFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRisks.map((risk, index) => {
            const meta = getDisasterMeta(risk.primaryHazard);
            const tier = toTier(risk.category);
            const isCritical = risk.category === 'Critical';
            const isHigh = risk.category === 'High';

            return (
              <AegisCard
                key={risk.id}
                variant={isCritical ? 'featured' : 'default'}
                interactive
                reveal
                revealDelayMs={index * 55}
                className="p-5 flex flex-col justify-between h-full"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: meta.colorHex }}
                    >
                      <DisasterTypeIcon type={risk.primaryHazard} className="w-3.5 h-3.5" />
                      <span>{meta.label}</span>
                    </div>

                    <RiskTierBadge tier={tier} />
                  </div>

                  <h3 className="card-heading text-[#F5F8F6] mb-1">{risk.region}</h3>
                  <p className="secondary-copy mb-4">{risk.country}</p>

                  <div className="mb-4">
                    <div className="flex items-baseline justify-between font-mono mb-2 tabular-nums">
                      <span className="eyebrow-label text-[#9AA9A2]">COMPOSITE INDEX</span>
                      <span
                        className={`text-xl font-extrabold ${
                          isCritical
                            ? 'text-rose-300'
                            : isHigh
                            ? 'text-orange-300'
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
                      delayMs={Math.min(index * 45, 220)}
                    />
                  </div>

                  <div className="aegis-well p-3 space-y-1.5 text-xs font-mono mb-4 tabular-nums">
                    <div className="flex justify-between text-[#9AA9A2]">
                      <span>Environmental Threat</span>
                      <span className="text-[#F5F8F6] font-bold">
                        {risk.factors.environmental}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9AA9A2]">
                      <span>Population Exposure</span>
                      <span className="text-[#F5F8F6] font-bold">
                        {risk.factors.populationDensity}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9AA9A2]">
                      <span>Infrastructure Fragility</span>
                      <span className="text-[#F5F8F6] font-bold">
                        {risk.factors.infrastructureVulnerability}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9AA9A2]">
                      <span>Warning Coverage</span>
                      <span className="text-[#5ED29C] font-bold">
                        {risk.factors.earlyWarningCoverage}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-[#9AA9A2] tabular-nums">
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
                      <span className="text-[#F5F8F6] flex items-center gap-0.5">
                        <Minus className="w-3.5 h-3.5" /> Stable
                      </span>
                    )}
                  </div>
                  <span className="text-[#53D9D0] font-semibold">{risk.alertCount} Alerts</span>
                </div>
              </AegisCard>
            );
          })}
        </div>
      )}

      {/* Alert Management & Issue Broadcast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AegisCard reveal className="lg:col-span-7 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="card-heading text-[#F5F8F6]">
              Active Emergency Bulletins ({activeAlerts.length})
            </h3>
          </div>
          {activeAlerts.length === 0 ? (
            <AegisEmptyState
              title="All bulletins cleared"
              description="No active emergency broadcasts are currently open."
            />
          ) : (
            <div className="space-y-2.5">
              {activeAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className="aegis-well p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <AegisBadge tone={alt.severity === 'critical' ? 'critical' : 'high'}>
                        {alt.severity}
                      </AegisBadge>
                      <span className="text-[11px] font-mono text-[#9AA9A2]">
                        {alt.targetArea}
                      </span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#F5F8F6] leading-snug">
                      {alt.headline}
                    </p>
                  </div>
                  <AegisButton
                    variant="secondary"
                    size="xs"
                    onClick={() => onDismissAlert(alt.id)}
                    className="shrink-0"
                  >
                    Dismiss
                  </AegisButton>
                </div>
              ))}
            </div>
          )}
        </AegisCard>

        <ScrollReveal delayMs={70} className="lg:col-span-5">
          <form
            onSubmit={handleBroadcastSubmit}
            className="aegis-card aegis-card-featured p-5 space-y-3.5 h-full"
          >
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                <Radio className="w-4 h-4 text-[#5ED29C]" />
              </span>
              <h3 className="card-heading text-[#F5F8F6]">Issue Emergency Broadcast</h3>
            </div>

            <div>
              <label htmlFor="broadcast-headline" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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
                <label htmlFor="broadcast-sector" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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
                <label htmlFor="broadcast-severity" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Severity Tier
                </label>
                <AegisSelect
                  id="broadcast-severity"
                  ariaLabel="Broadcast severity"
                  value={severity}
                  onChange={(val) => setSeverity(val)}
                  options={[
                    { value: 'critical', label: 'Critical' },
                    { value: 'warning', label: 'Warning' },
                    { value: 'advisory', label: 'Advisory' },
                  ]}
                />
              </div>
            </div>

            <div>
              <label htmlFor="broadcast-directives" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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

            <AegisButton
              type="submit"
              variant="primary"
              size="md"
              loading={submittingAlert}
              disabled={submittingAlert || !headline.trim()}
              className="w-full uppercase tracking-[0.06em]"
            >
              {submittingAlert ? 'Broadcasting...' : 'Broadcast Alert'}
            </AegisButton>
          </form>
        </ScrollReveal>
      </div>
    </div>
  );
};
