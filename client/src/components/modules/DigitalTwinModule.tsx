import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, GitCompare, RotateCcw, Sliders, Users, Waves } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DisasterIncident,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
} from '../../types/disaster';
import { DisasterMap } from '../map/DisasterMap';
import { formatCompactNumber, formatDistance, RiskTier } from '../../utils/disasterUtils';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { ScrollReveal } from '../common/ScrollReveal';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisSelect } from '../common/AegisSelect';
import { AegisChartTooltip } from '../common/AegisChartTooltip';
import { MOTION_SPRINGS } from '../../utils/motionTokens';

interface DigitalTwinModuleProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  floodZones: FloodRiskZone[];
  evacuationRoutes: EvacuationRoute[];
  onLogActivity: (message: string, sector: string) => void;
  units?: 'metric' | 'imperial';
  showDemoBadges?: boolean;
}

const SCENARIO_PRESETS = [
  { label: 'Monsoon Baseline', surge: 0.4, rain: 45, breach: false },
  { label: '2021 Surge Replay', surge: 1.8, rain: 115, breach: false },
  { label: 'Severe Sangam Crest', surge: 2.9, rain: 175, breach: false },
  { label: 'Confluence Breach', surge: 4.1, rain: 220, breach: true },
] as const;

function computeScenarioImpact(
  floodZones: FloodRiskZone[],
  evacuationRoutes: EvacuationRoute[],
  resources: EmergencyResource[],
  effectiveSurge: number,
  rainfallMmHr: number
) {
  const zoneUpdates = floodZones.map((zone) => {
    const depth = zone.waterDepthMeters + effectiveSurge * 0.65;
    const severity: RiskTier =
      depth >= 2.3 ? 'critical' : depth >= 1.4 ? 'high' : depth >= 0.7 ? 'moderate' : 'low';
    const exposureRatio = Math.min(1, 0.28 + effectiveSurge * 0.16 + rainfallMmHr / 480);
    const exposedPop = Math.round(zone.populationEstimate * exposureRatio);
    return {
      ...zone,
      simulatedDepth: depth,
      simulatedSeverity: severity,
      exposedPop,
    };
  });

  const simulatedRoutes: EvacuationRoute[] = evacuationRoutes.map((route) => {
    let nextStatus = route.status;
    if (effectiveSurge >= 3.2) {
      if (route.id === 'EVR-02') nextStatus = 'blocked';
      else if (route.id === 'EVR-01') nextStatus = 'congested';
    } else if (effectiveSurge >= 2.2) {
      if (route.id === 'EVR-01' && nextStatus === 'clear') nextStatus = 'congested';
    } else if (effectiveSurge < 1.0 && route.id === 'EVR-04') {
      nextStatus = 'congested';
    }
    const speedPenalty = nextStatus === 'blocked' ? 1.55 : nextStatus === 'congested' ? 1.25 : 1;
    return {
      ...route,
      status: nextStatus,
      estimatedMinutes: Math.round(route.estimatedMinutes * speedPenalty),
    };
  });

  const totalExposed = zoneUpdates.reduce((sum, z) => sum + z.exposedPop, 0);
  const criticalWards = zoneUpdates.filter((z) => z.simulatedSeverity === 'critical').length;
  const blockedOrCongestedRoutes = simulatedRoutes.filter((r) => r.status !== 'clear').length;
  const totalShelterCapacity = resources
    .filter((r) => r.category === 'shelter' || r.category === 'relief_center')
    .reduce((sum, r) => sum + (r.capacity.max - r.capacity.current), 0);
  const estimatedRelocationNeed = Math.round(totalExposed * 0.24);
  const shelterDeficit = Math.max(0, estimatedRelocationNeed - totalShelterCapacity);

  return {
    zoneUpdates,
    simulatedRoutes,
    blockedOrCongestedRoutes,
    totalExposed,
    criticalWards,
    estimatedRelocationNeed,
    shelterDeficit,
  };
}

export const DigitalTwinModule: React.FC<DigitalTwinModuleProps> = ({
  incidents,
  resources,
  floodZones,
  evacuationRoutes,
  onLogActivity,
  units = 'metric',
  showDemoBadges = true,
}) => {
  const [surgeMeters, setSurgeMeters] = useState<number>(1.8);
  const [rainfallMmHr, setRainfallMmHr] = useState<number>(115);
  const [embankmentBreach, setEmbankmentBreach] = useState<boolean>(false);
  const [compareBaselineIdx, setCompareBaselineIdx] = useState<number>(0);
  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(
    incidents[0] || null
  );

  // Interactive map layer states
  const [showRadiusZones, setShowRadiusZones] = useState(false);
  const [showResources, setShowResources] = useState(true);
  const [showFloodZones, setShowFloodZones] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);

  const effectiveSurge = surgeMeters + (embankmentBreach ? 0.9 : 0);
  const simulatedRiverLevel = 82.8 + effectiveSurge;
  const dangerDelta = simulatedRiverLevel - 84.73;

  const impactAssessment = useMemo(
    () =>
      computeScenarioImpact(
        floodZones,
        evacuationRoutes,
        resources,
        effectiveSurge,
        rainfallMmHr
      ),
    [floodZones, evacuationRoutes, resources, effectiveSurge, rainfallMmHr]
  );

  const baselinePreset = SCENARIO_PRESETS[compareBaselineIdx] || SCENARIO_PRESETS[0];
  const baselineImpact = useMemo(() => {
    const baselineSurge = baselinePreset.surge + (baselinePreset.breach ? 0.9 : 0);
    return computeScenarioImpact(
      floodZones,
      evacuationRoutes,
      resources,
      baselineSurge,
      baselinePreset.rain
    );
  }, [floodZones, evacuationRoutes, resources, baselinePreset]);

  const comparisonChartData = useMemo(
    () => [
      {
        metric: 'Exposed (K)',
        baseline: Number((baselineImpact.totalExposed / 1000).toFixed(1)),
        simulated: Number((impactAssessment.totalExposed / 1000).toFixed(1)),
      },
      {
        metric: 'Shelter Need (K)',
        baseline: Number((baselineImpact.estimatedRelocationNeed / 1000).toFixed(1)),
        simulated: Number((impactAssessment.estimatedRelocationNeed / 1000).toFixed(1)),
      },
      {
        metric: 'Critical Wards',
        baseline: baselineImpact.criticalWards,
        simulated: impactAssessment.criticalWards,
      },
      {
        metric: 'Impacted Routes',
        baseline: baselineImpact.blockedOrCongestedRoutes,
        simulated: impactAssessment.blockedOrCongestedRoutes,
      },
    ],
    [baselineImpact, impactAssessment]
  );

  const applyPreset = (preset: (typeof SCENARIO_PRESETS)[number]) => {
    setSurgeMeters(preset.surge);
    setRainfallMmHr(preset.rain);
    setEmbankmentBreach(preset.breach);
    onLogActivity(
      `Digital Twin switched to "${preset.label}" (+${preset.surge.toFixed(1)}m surge).`,
      'Simulation Engine'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        icon={<Waves className="w-3.5 h-3.5" />}
        eyebrow="Interactive Digital Twin"
        title="Flood Simulation & Scenario Comparison"
        description="Adjust water-level surge, catchment rainfall, and levee stress to simulate flood zones and compare scenarios."
        badges={
          showDemoBadges ? (
            <AegisBadge tone="warning">Simulation Model • Not Live Sensor Data</AegisBadge>
          ) : undefined
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {SCENARIO_PRESETS.map((preset) => {
              const isActive =
                Math.abs(surgeMeters - preset.surge) < 0.05 &&
                rainfallMmHr === preset.rain &&
                embankmentBreach === preset.breach;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#5ED29C] text-[#070B0A] border-[#5ED29C] font-semibold shadow-md'
                      : 'bg-[#10201A] hover:bg-[#163328] border-white/10 hover:border-[#53D9D0]/50 text-[#F5F8F6]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Controls + Live Map */}
      <ScrollReveal yOffset={16} durationMs={520}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-4 space-y-4">
            <AegisCard className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                    <Sliders className="w-4 h-4 text-[#5ED29C]" />
                  </span>
                  <h2 className="card-heading text-[#F5F8F6]">Water-Level Controls</h2>
                </div>
                <button
                  type="button"
                  onClick={() => applyPreset(SCENARIO_PRESETS[1])}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9AA9A2] hover:text-[#5ED29C] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-surge-slider" className="text-[#F5F8F6]/85 font-medium">
                    River Surge Offset
                  </label>
                  <span className="font-mono font-bold text-[#5ED29C] tabular-nums">
                    +{surgeMeters.toFixed(1)} m ({formatDistance(simulatedRiverLevel, units)})
                  </span>
                </div>
                <input
                  id="twin-surge-slider"
                  type="range"
                  min={0}
                  max={4.5}
                  step={0.1}
                  value={surgeMeters}
                  onChange={(e) => setSurgeMeters(Number(e.target.value))}
                  className="aegis-slider w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#9AA9A2] mt-1.5">
                  <span>0.0 m (Normal)</span>
                  <span>Danger: 84.73 m</span>
                  <span>+4.5 m</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-rain-slider" className="text-[#F5F8F6]/85 font-medium">
                    Catchment Rainfall Rate
                  </label>
                  <span className="font-mono font-bold text-[#53D9D0] tabular-nums">
                    {rainfallMmHr} mm/24h
                  </span>
                </div>
                <input
                  id="twin-rain-slider"
                  type="range"
                  min={10}
                  max={280}
                  step={5}
                  value={rainfallMmHr}
                  onChange={(e) => setRainfallMmHr(Number(e.target.value))}
                  className="aegis-slider w-full cursor-pointer"
                />
              </div>

              <label className="aegis-well flex items-center justify-between p-3.5 cursor-pointer hover:border-[#5ED29C]/40 transition-colors">
                <div className="pr-3">
                  <div className="text-xs font-semibold text-[#F5F8F6]">
                    Simulate Bakshi Bandh Seepage Breach
                  </div>
                  <div className="text-[11px] text-[#9AA9A2] mt-0.5">
                    Adds +0.9m headwater pressure across Daraganj
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={embankmentBreach}
                  onChange={(e) => setEmbankmentBreach(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                    embankmentBreach
                      ? 'bg-[#5ED29C] justify-end'
                      : 'bg-[#121C18] border border-white/15 justify-start'
                  }`}
                >
                  <motion.span
                    layout
                    transition={MOTION_SPRINGS.toggle}
                    className={`w-4 h-4 rounded-full shadow-sm ${
                      embankmentBreach ? 'bg-[#070B0A]' : 'bg-white/75'
                    }`}
                  />
                </span>
              </label>
            </AegisCard>

            {/* Impact Readout */}
            <AegisCard variant="featured" className="p-5 space-y-3.5">
              <h3 className="card-heading text-[#F5F8F6]">Impact Visualization</h3>
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">DANGER DELTA</span>
                  <span
                    className={`metric-number-compact ${
                      dangerDelta >= 0 ? 'text-rose-300' : 'text-[#5ED29C]'
                    }`}
                  >
                    {dangerDelta >= 0 ? `+${dangerDelta.toFixed(2)}` : dangerDelta.toFixed(2)} m
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">CRITICAL WARDS</span>
                  <span className="metric-number-compact text-orange-300">
                    <AnimatedCounter value={impactAssessment.criticalWards} /> / {floodZones.length}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">EST. EXPOSED</span>
                  <span className="metric-number-compact text-[#F5F8F6]">
                    <AnimatedCounter value={impactAssessment.totalExposed} compact />
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#9AA9A2] block mb-1">SHELTER NEED</span>
                  <span className="metric-number-compact text-[#53D9D0]">
                    <AnimatedCounter value={impactAssessment.estimatedRelocationNeed} compact />
                  </span>
                </div>
              </div>

              {impactAssessment.shelterDeficit > 0 && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>
                    Relocation exceeds open camp beds by{' '}
                    <strong>{formatCompactNumber(impactAssessment.shelterDeficit)}</strong>. Stage
                    Naini overflow hubs.
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9AA9A2]">
                  <span>SIMULATED CORRIDOR STATUS</span>
                  <span className="text-orange-300 font-bold">
                    {impactAssessment.blockedOrCongestedRoutes}/
                    {impactAssessment.simulatedRoutes.length} IMPACTED
                  </span>
                </div>
                {impactAssessment.simulatedRoutes.map((route) => (
                  <div
                    key={route.id}
                    className="aegis-well flex items-center justify-between text-xs px-3 py-2"
                  >
                    <span className="text-[#F5F8F6]/85 truncate pr-2 font-medium">
                      {route.fromSector}
                    </span>
                    <span
                      className={`font-mono text-[11px] uppercase font-bold shrink-0 ${
                        route.status === 'clear'
                          ? 'text-[#5ED29C]'
                          : route.status === 'congested'
                          ? 'text-orange-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {route.status} • {route.estimatedMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            </AegisCard>
          </div>

          <div className="xl:col-span-8 h-[480px] sm:h-[640px]">
            <DisasterMap
              incidents={incidents}
              resources={resources}
              selectedIncident={selectedIncident}
              onSelectIncident={setSelectedIncident}
              showRadiusZones={showRadiusZones}
              onToggleRadiusZones={() => setShowRadiusZones((v) => !v)}
              showResources={showResources}
              onToggleResources={() => setShowResources((v) => !v)}
              theater="prayagraj"
              floodZones={floodZones}
              showFloodZones={showFloodZones}
              onToggleFloodZones={() => setShowFloodZones((v) => !v)}
              floodSurgeOffsetMeters={effectiveSurge}
              isFloodSimulation={true}
              evacuationRoutes={impactAssessment.simulatedRoutes}
              showEvacuationRoutes={showRoutes}
              onToggleEvacuationRoutes={() => setShowRoutes((v) => !v)}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Scenario Comparison Panel */}
      <AegisCard reveal className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#10251D] border border-[#53D9D0]/30">
              <GitCompare className="w-4 h-4 text-[#53D9D0]" />
            </span>
            <div>
              <h2 className="card-heading text-[#F5F8F6]">Scenario Comparison</h2>
              <p className="text-[11px] text-[#9AA9A2]">
                Compare active simulation (+{effectiveSurge.toFixed(1)}m surge) against a reference
                baseline
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-[#9AA9A2]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#374E44]" />
                {baselinePreset.label}
              </span>
              <span className="flex items-center gap-1.5 text-[#53D9D0]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#53D9D0]" />
                Active Simulation
              </span>
            </div>

            <AegisSelect
              ariaLabel="Comparison baseline preset"
              value={compareBaselineIdx}
              onChange={(val) => setCompareBaselineIdx(Number(val))}
              menuAlign="right"
              className="w-48"
              options={SCENARIO_PRESETS.map((p, i) => ({
                value: i,
                label: p.label,
              }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="aegis-well p-3.5">
              <span className="eyebrow-label text-[#9AA9A2] block mb-1">EXPOSED DELTA</span>
              <span className="metric-number-compact text-[#53D9D0]">
                {impactAssessment.totalExposed - baselineImpact.totalExposed >= 0 ? '+' : ''}
                {formatCompactNumber(impactAssessment.totalExposed - baselineImpact.totalExposed)}
              </span>
            </div>
            <div className="aegis-well p-3.5">
              <span className="eyebrow-label text-[#9AA9A2] block mb-1">WARD DELTA</span>
              <span className="metric-number-compact text-orange-300">
                {impactAssessment.criticalWards - baselineImpact.criticalWards >= 0 ? '+' : ''}
                {impactAssessment.criticalWards - baselineImpact.criticalWards}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonChartData}
                margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              >
                <XAxis
                  dataKey="metric"
                  stroke="rgba(255,255,255,0.18)"
                  tick={{ fontSize: 11, fill: '#9AA9A2' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.18)"
                  tick={{ fontSize: 11, fill: '#9AA9A2' }}
                  tickLine={false}
                />
                <Tooltip content={<AegisChartTooltip />} />
                <Bar
                  dataKey="baseline"
                  name={baselinePreset.label}
                  fill="#374E44"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="simulated"
                  name="Active Simulation"
                  fill="#53D9D0"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </AegisCard>

      {/* Ward Impact Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {impactAssessment.zoneUpdates.map((zone, idx) => {
          const depthPercent = Math.min(100, Math.round((zone.simulatedDepth / 4.2) * 100));
          return (
            <AegisCard
              key={zone.id}
              variant={zone.simulatedSeverity === 'critical' ? 'featured' : 'default'}
              interactive
              reveal
              revealDelayMs={idx * 50}
              className="p-4 space-y-2.5 h-full flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[11px] text-[#9AA9A2] truncate">{zone.ward}</span>
                  <RiskTierBadge tier={zone.simulatedSeverity} dot={false} />
                </div>
                <div className="text-sm font-semibold text-[#F5F8F6] leading-snug mb-2">
                  {zone.name}
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#10251D] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      zone.simulatedSeverity === 'critical'
                        ? 'bg-rose-400'
                        : zone.simulatedSeverity === 'high'
                        ? 'bg-orange-400'
                        : 'bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]'
                    }`}
                    style={{ width: `${depthPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-xs font-mono tabular-nums">
                <span className="text-[#5ED29C] font-bold">
                  {formatDistance(zone.simulatedDepth, units)} depth
                </span>
                <span className="text-[#F5F8F6]/80 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {formatCompactNumber(zone.exposedPop)}
                </span>
              </div>
            </AegisCard>
          );
        })}
      </div>
    </div>
  );
};
