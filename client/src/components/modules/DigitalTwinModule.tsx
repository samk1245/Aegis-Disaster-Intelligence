import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, GitCompare, RotateCcw, Sliders, Users, Waves } from 'lucide-react';
import {
  DisasterIncident,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
} from '../../types/disaster';
import { DisasterMap } from '../map/DisasterMap';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { ScrollReveal } from '../common/ScrollReveal';

interface DigitalTwinModuleProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  floodZones: FloodRiskZone[];
  evacuationRoutes: EvacuationRoute[];
  onLogActivity: (message: string, sector: string) => void;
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
    const severity =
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
}) => {
  const [surgeMeters, setSurgeMeters] = useState<number>(1.8);
  const [rainfallMmHr, setRainfallMmHr] = useState<number>(115);
  const [embankmentBreach, setEmbankmentBreach] = useState<boolean>(false);
  const [compareBaselineIdx, setCompareBaselineIdx] = useState<number>(0);
  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(
    incidents[0] || null
  );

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
        icon={<Waves className="w-3.5 h-3.5" />}
        eyebrow="INTERACTIVE DIGITAL TWIN"
        title="Flood Simulation & Scenario Comparison"
        description="Adjust water-level surge, catchment rainfall, and levee stress to simulate flood zones and compare scenarios."
        badges={
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] font-semibold text-amber-300 uppercase">
            Simulation Model • Not Live Sensor Data
          </span>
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-jakarta font-semibold transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#5ED29C] text-[#070B0A] border-[#5ED29C] font-bold shadow-md'
                      : 'bg-[#10251D] hover:bg-[#163328] border-white/10 hover:border-[#53D9D0]/55 text-[#F5F8F6]'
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
      <ScrollReveal yOffset={20} durationMs={600}>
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
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A5B3AC] hover:text-[#5ED29C] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-surge-slider" className="text-[#F5F8F6]/85 font-semibold">
                    River Surge Offset
                  </label>
                  <span className="font-mono font-bold text-[#5ED29C] tabular-nums">
                    +{surgeMeters.toFixed(1)} m ({simulatedRiverLevel.toFixed(2)} m MSL)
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
                  className="w-full accent-[#5ED29C] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#A5B3AC] mt-1">
                  <span>0.0 m (Normal)</span>
                  <span>Danger: 84.73 m</span>
                  <span>+4.5 m</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-rain-slider" className="text-[#F5F8F6]/85 font-semibold">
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
                  className="w-full accent-[#53D9D0] cursor-pointer"
                />
              </div>

              <label className="aegis-well flex items-center justify-between p-3.5 cursor-pointer hover:border-[#5ED29C]/40 transition-colors">
                <div className="pr-3">
                  <div className="text-xs font-bold text-[#F5F8F6]">
                    Simulate Bakshi Bandh Seepage Breach
                  </div>
                  <div className="text-[11px] text-[#A5B3AC] mt-0.5">
                    Adds +0.9m headwater pressure across Daraganj
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={embankmentBreach}
                  onChange={(e) => setEmbankmentBreach(e.target.checked)}
                  className="w-4 h-4 accent-[#5ED29C] cursor-pointer shrink-0"
                />
              </label>
            </AegisCard>

            {/* Impact Readout */}
            <AegisCard variant="featured" className="p-5 space-y-3.5">
              <h3 className="card-heading text-[#F5F8F6]">Impact Visualization</h3>
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#A5B3AC] block mb-1">DANGER DELTA</span>
                  <span
                    className={`metric-number-compact ${
                      dangerDelta >= 0 ? 'text-rose-300' : 'text-[#5ED29C]'
                    }`}
                  >
                    {dangerDelta >= 0 ? `+${dangerDelta.toFixed(2)}` : dangerDelta.toFixed(2)} m
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#A5B3AC] block mb-1">CRITICAL WARDS</span>
                  <span className="metric-number-compact text-amber-300">
                    <AnimatedCounter value={impactAssessment.criticalWards} /> / {floodZones.length}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#A5B3AC] block mb-1">EST. EXPOSED</span>
                  <span className="metric-number-compact text-[#F5F8F6]">
                    <AnimatedCounter value={impactAssessment.totalExposed} compact />
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-[#A5B3AC] block mb-1">SHELTER NEED</span>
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
                <div className="flex items-center justify-between text-[11px] font-mono text-[#A5B3AC]">
                  <span>SIMULATED CORRIDOR STATUS</span>
                  <span className="text-amber-300 font-bold">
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
                          ? 'text-amber-300'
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
              showRadiusZones={false}
              onToggleRadiusZones={() => {}}
              showResources={true}
              onToggleResources={() => {}}
              theater="prayagraj"
              floodZones={floodZones}
              showFloodZones={true}
              floodSurgeOffsetMeters={effectiveSurge}
              isFloodSimulation={true}
              evacuationRoutes={impactAssessment.simulatedRoutes}
              showEvacuationRoutes={true}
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
              <p className="text-[11px] text-[#A5B3AC]">
                Compare active simulation (+{effectiveSurge.toFixed(1)}m surge) against a reference baseline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="eyebrow-label text-[#A5B3AC]">Baseline:</span>
            <select
              aria-label="Comparison baseline preset"
              value={compareBaselineIdx}
              onChange={(e) => setCompareBaselineIdx(Number(e.target.value))}
              className="aegis-input px-3 py-1.5 text-xs cursor-pointer"
            >
              {SCENARIO_PRESETS.map((p, i) => (
                <option key={p.label} value={i}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="aegis-well p-3.5">
              <span className="eyebrow-label text-[#A5B3AC] block mb-1">EXPOSED DELTA</span>
              <span className="metric-number-compact text-[#53D9D0]">
                {impactAssessment.totalExposed - baselineImpact.totalExposed >= 0 ? '+' : ''}
                {formatCompactNumber(impactAssessment.totalExposed - baselineImpact.totalExposed)}
              </span>
            </div>
            <div className="aegis-well p-3.5">
              <span className="eyebrow-label text-[#A5B3AC] block mb-1">WARD DELTA</span>
              <span className="metric-number-compact text-amber-300">
                {impactAssessment.criticalWards - baselineImpact.criticalWards >= 0 ? '+' : ''}
                {impactAssessment.criticalWards - baselineImpact.criticalWards}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <XAxis
                  dataKey="metric"
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 11, fill: '#A5B3AC' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 11, fill: '#A5B3AC' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1412',
                    border: '1px solid rgba(94,210,156,0.3)',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="baseline" name={baselinePreset.label} fill="#374E44" radius={[4, 4, 0, 0]} />
                <Bar dataKey="simulated" name="Active Simulation" fill="#53D9D0" radius={[4, 4, 0, 0]} />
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
              revealDelayMs={idx * 55}
              className="p-4 space-y-2.5 h-full flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[11px] text-[#A5B3AC]">{zone.ward}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                      zone.simulatedSeverity === 'critical'
                        ? 'bg-rose-500/20 text-rose-300'
                        : zone.simulatedSeverity === 'high'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-[#5ED29C]/15 text-[#5ED29C]'
                    }`}
                  >
                    {zone.simulatedSeverity}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#F5F8F6] leading-snug mb-2">{zone.name}</div>
                <div className="w-full h-1.5 rounded-full bg-[#10251D] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      zone.simulatedSeverity === 'critical'
                        ? 'bg-rose-400'
                        : zone.simulatedSeverity === 'high'
                        ? 'bg-amber-400'
                        : 'bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]'
                    }`}
                    style={{ width: `${depthPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-xs font-mono tabular-nums">
                <span className="text-[#5ED29C] font-bold">{zone.simulatedDepth.toFixed(1)}m depth</span>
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
