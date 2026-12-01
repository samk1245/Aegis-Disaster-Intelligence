import React, { useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw, Sliders, Users, Waves } from 'lucide-react';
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
  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(
    incidents[0] || null
  );

  const effectiveSurge = surgeMeters + (embankmentBreach ? 0.9 : 0);
  const simulatedRiverLevel = 82.8 + effectiveSurge;
  const dangerDelta = simulatedRiverLevel - 84.73;

  const impactAssessment = useMemo(() => {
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
  }, [floodZones, evacuationRoutes, resources, effectiveSurge, rainfallMmHr]);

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
      {/* Header */}
      <PageHeader
        icon={<Waves className="w-3.5 h-3.5" />}
        eyebrow="HYDROLOGICAL DIGITAL TWIN"
        title="Prayagraj Flood-Level Scenario Simulator"
        description="Adjust Ganga–Yamuna surge elevation, catchment rainfall intensity, and bund stress to preview spatial inundation expansion and shelter load."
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
                      : 'bg-[#121C18] hover:bg-[#192822] border-white/10 hover:border-[#5ED29C]/45 text-[#F4F7F5]'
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
          {/* Simulation Controls & Impact Summary */}
          <div className="xl:col-span-4 space-y-4">
            <AegisCard className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                    <Sliders className="w-4 h-4 text-[#5ED29C]" />
                  </span>
                  <h2 className="card-heading text-[#F4F7F5]">Simulation Parameters</h2>
                </div>
                <button
                  type="button"
                  onClick={() => applyPreset(SCENARIO_PRESETS[1])}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-white/65 hover:text-[#5ED29C] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {/* Surge Slider */}
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-surge-slider" className="text-white/80 font-semibold">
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
                <div className="flex justify-between text-[11px] font-mono text-white/55 mt-1">
                  <span>0.0 m (Normal)</span>
                  <span>Danger: 84.73 m</span>
                  <span>+4.5 m</span>
                </div>
              </div>

              {/* Rainfall Slider */}
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="twin-rain-slider" className="text-white/80 font-semibold">
                    Catchment Rainfall Rate
                  </label>
                  <span className="font-mono font-bold text-[#80E8B5] tabular-nums">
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
                  className="w-full accent-[#5ED29C] cursor-pointer"
                />
              </div>

              {/* Embankment Breach Toggle */}
              <label className="aegis-well flex items-center justify-between p-3.5 cursor-pointer hover:border-[#5ED29C]/35 transition-colors">
                <div className="pr-3">
                  <div className="text-xs font-bold text-[#F4F7F5]">
                    Simulate Bakshi Bandh Seepage Breach
                  </div>
                  <div className="text-[11px] text-white/60 mt-0.5">
                    Adds +0.9m localized headwater pressure across Daraganj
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
              <h3 className="card-heading text-[#F4F7F5]">Projected Impact Readout</h3>
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">DANGER DELTA</span>
                  <span
                    className={`metric-number-compact ${
                      dangerDelta >= 0 ? 'text-rose-300' : 'text-[#5ED29C]'
                    }`}
                  >
                    {dangerDelta >= 0 ? `+${dangerDelta.toFixed(2)}` : dangerDelta.toFixed(2)} m
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">CRITICAL WARDS</span>
                  <span className="metric-number-compact text-amber-300">
                    {impactAssessment.criticalWards} / {floodZones.length}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">EST. EXPOSED</span>
                  <span className="metric-number-compact text-[#F4F7F5]">
                    {formatCompactNumber(impactAssessment.totalExposed)}
                  </span>
                </div>
                <div className="aegis-well p-3.5">
                  <span className="eyebrow-label text-white/55 block mb-1">SHELTER NEED</span>
                  <span className="metric-number-compact text-[#5ED29C]">
                    {formatCompactNumber(impactAssessment.estimatedRelocationNeed)}
                  </span>
                </div>
              </div>

              {impactAssessment.shelterDeficit > 0 && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>
                    Projected relocation exceeds open local camp headroom by{' '}
                    <strong>{formatCompactNumber(impactAssessment.shelterDeficit)}</strong> beds.
                    Stage Naini &amp; Trans-Ganga overflow camps.
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-white/60">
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
                    <span className="text-white/85 truncate pr-2 font-medium">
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

          {/* Twin Map Visualization */}
          <div className="xl:col-span-8 h-[480px] sm:h-[620px]">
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

      {/* Ward Impact Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {impactAssessment.zoneUpdates.map((zone, idx) => (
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
                <span className="font-mono text-[11px] text-white/60">{zone.ward}</span>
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
              <div className="text-sm font-bold text-[#F4F7F5] leading-snug">{zone.name}</div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-xs font-mono tabular-nums">
              <span className="text-[#5ED29C] font-bold">{zone.simulatedDepth.toFixed(1)}m depth</span>
              <span className="text-white/75 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {formatCompactNumber(zone.exposedPop)}
              </span>
            </div>
          </AegisCard>
        ))}
      </div>
    </div>
  );
};
