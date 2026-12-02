import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Navigation, Route } from 'lucide-react';
import {
  BlockedRoad,
  DisasterIncident,
  EmergencyResource,
  EvacuationRoute,
} from '../../types/disaster';
import { DisasterMap } from '../map/DisasterMap';
import { ResourceDirectory } from '../resources/ResourceDirectory';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { ScrollReveal } from '../common/ScrollReveal';
import { AegisDataTable, AegisTableColumn } from '../common/AegisDataTable';

interface EvacuationModuleProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  routes: EvacuationRoute[];
  blockedRoads: BlockedRoad[];
  onNotify: (msg: string) => void;
}

export const EvacuationModule: React.FC<EvacuationModuleProps> = ({
  incidents,
  resources,
  routes,
  blockedRoads,
  onNotify,
}) => {
  const [originSector, setOriginSector] = useState(routes[0]?.fromSector || '');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || '');

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) || routes[0] || null,
    [routes, selectedRouteId]
  );

  const handlePlanRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = routes.find((r) => r.fromSector === originSector) || routes[0];
    if (matched) {
      setSelectedRouteId(matched.id);
      onNotify(
        `Route highlighted: ${matched.name} (${matched.status.toUpperCase()} • ~${matched.estimatedMinutes} min)`
      );
    }
  };

  const blockedRoadColumns: AegisTableColumn<BlockedRoad>[] = useMemo(
    () => [
      {
        key: 'roadName',
        header: 'Road Segment',
        sortable: true,
        sortValue: (r) => r.roadName,
        render: (road) => (
          <span className="font-semibold text-[#F4F7F5]">{road.roadName}</span>
        ),
      },
      {
        key: 'sector',
        header: 'Sector',
        sortable: true,
        sortValue: (r) => r.sector,
        render: (road) => <span className="text-white/75">{road.sector}</span>,
      },
      {
        key: 'reason',
        header: 'Condition',
        render: (road) => <span className="text-white/70">{road.reason}</span>,
      },
      {
        key: 'waterDepthCm',
        header: 'Water Depth',
        align: 'right',
        sortable: true,
        sortValue: (r) => r.waterDepthCm,
        render: (road) => (
          <span className="font-mono font-bold text-amber-300 tabular-nums">
            {road.waterDepthCm} cm
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortValue: (r) => r.status,
        render: (road) => (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase border ${
              road.status === 'submerged'
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                : road.status === 'structural_risk'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : 'bg-white/[0.06] text-white/80 border-white/15'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                road.status === 'submerged'
                  ? 'bg-rose-400'
                  : road.status === 'structural_risk'
                  ? 'bg-amber-400'
                  : 'bg-white/70'
              }`}
            />
            {road.status.replace('_', ' ')}
          </span>
        ),
      },
    ],
    []
  );

  const clearRoutesCount = routes.filter((r) => r.status === 'clear').length;
  const openSheltersCount = resources.filter(
    (r) => (r.category === 'shelter' || r.category === 'relief_center') && r.status !== 'full'
  ).length;
  const openBedsCount = resources
    .filter((r) => r.category === 'shelter' || r.category === 'relief_center')
    .reduce((sum, r) => sum + Math.max(0, r.capacity.max - r.capacity.current), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <PageHeader
        icon={<Navigation className="w-3.5 h-3.5" />}
        eyebrow="EVACUATION PLANNER & SAFE SHELTERS"
        title="Evacuation Routes, Safe Shelters & Blocked Roads"
        description="Select suggested corridors, avoid submerged roads, and monitor open shelter capacity."
        actions={
          <span className="aegis-well-elevated px-4 py-2 font-mono text-xs font-bold text-amber-300">
            {blockedRoads.length} BLOCKED SEGMENTS
          </span>
        }
      />

      {/* Evacuation Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Clear Corridors', val: clearRoutesCount, color: 'text-[#5ED29C]' },
          { label: 'Blocked Roads', val: blockedRoads.length, color: 'text-rose-300' },
          { label: 'Open Shelters', val: openSheltersCount, color: 'text-[#53D9D0]' },
          { label: 'Available Beds', val: openBedsCount, color: 'text-[#9AF0C5]' },
        ].map((stat, idx) => (
          <AegisCard
            key={stat.label}
            reveal
            revealDelayMs={idx * 55}
            className="p-4 flex items-center justify-between"
          >
            <span className="eyebrow-label text-[#A5B3AC]">{stat.label}</span>
            <span className={`metric-number-compact ${stat.color}`}>
              <AnimatedCounter value={stat.val} />
            </span>
          </AegisCard>
        ))}
      </div>

      {/* Route Planner + Embedded Map */}
      <ScrollReveal yOffset={20} durationMs={600}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-5 space-y-4">
            <form onSubmit={handlePlanRoute} className="aegis-card aegis-card-featured p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                  <Route className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h2 className="card-heading text-[#F4F7F5]">Corridor Route Planner</h2>
              </div>

              <div>
                <label
                  htmlFor="evac-origin-select"
                  className="eyebrow-label text-white/60 block mb-1.5"
                >
                  Origin Sector (Prayagraj)
                </label>
                <select
                  id="evac-origin-select"
                  value={originSector}
                  onChange={(e) => {
                    const val = e.target.value;
                    setOriginSector(val);
                    const found = routes.find((r) => r.fromSector === val);
                    if (found) setSelectedRouteId(found.id);
                  }}
                  className="aegis-input w-full px-3.5 py-2.5 cursor-pointer"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.fromSector}>
                      {r.fromSector} → {r.toShelter}
                    </option>
                  ))}
                </select>
              </div>

              {activeRoute && (
                <div className="aegis-well p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#F4F7F5]">{activeRoute.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] uppercase font-bold ${
                        activeRoute.status === 'clear'
                          ? 'bg-[#5ED29C]/15 text-[#5ED29C]'
                          : activeRoute.status === 'congested'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {activeRoute.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs text-white/80 pt-1 tabular-nums">
                    <div>
                      <span className="eyebrow-label text-white/50 block">DISTANCE</span>
                      {activeRoute.distanceKm} km
                    </div>
                    <div>
                      <span className="eyebrow-label text-white/50 block">EST. TIME</span>
                      ~{activeRoute.estimatedMinutes} min
                    </div>
                    <div>
                      <span className="eyebrow-label text-white/50 block">MODE</span>
                      {activeRoute.transportMode}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="aegis-btn-primary w-full py-2.5 px-4 rounded-xl text-xs cursor-pointer"
              >
                Highlight Corridor on Map
              </button>
            </form>

            {/* Corridor Status List */}
            <AegisCard className="p-5 space-y-3">
              <h3 className="card-heading text-[#F4F7F5]">Evacuation Routes</h3>
              <div className="space-y-2.5">
                {routes.map((route) => {
                  const selected = route.id === selectedRouteId;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => {
                        setSelectedRouteId(route.id);
                        setOriginSector(route.fromSector);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selected
                          ? 'bg-[#121C18] border-[#5ED29C]/55 shadow-md'
                          : 'bg-[#080D0B] border-white/10 hover:border-white/25 hover:bg-[#0E1613]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[13px] font-bold text-[#F4F7F5]">{route.name}</span>
                        {route.status === 'clear' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5ED29C] shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-mono text-white/65 tabular-nums">
                        {route.distanceKm} km • {route.estimatedMinutes} min • {route.transportMode}
                      </div>
                    </button>
                  );
                })}
              </div>
            </AegisCard>
          </div>

          <div className="xl:col-span-7 h-[460px] sm:h-[580px]">
            <DisasterMap
              incidents={incidents}
              resources={resources}
              selectedIncident={null}
              onSelectIncident={() => {}}
              showRadiusZones={false}
              onToggleRadiusZones={() => {}}
              showResources={true}
              onToggleResources={() => {}}
              theater="prayagraj"
              evacuationRoutes={routes}
              showEvacuationRoutes={true}
              highlightedRouteId={selectedRouteId}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Blocked Roads Table (Modern Responsive Operations Table) */}
      <AegisDataTable
        title="Blocked & Waterlogged Roads"
        subtitle="Arterial road closures and standing water depths reported across Prayagraj wards."
        badge={
          <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-amber-300 uppercase">
            Demo Scenario
          </span>
        }
        columns={blockedRoadColumns}
        data={blockedRoads}
        getRowKey={(r) => r.id}
        searchableText={(r) => `${r.roadName} ${r.sector} ${r.reason} ${r.status}`}
        searchPlaceholder="Filter road or sector..."
        initialSortKey="waterDepthCm"
        initialSortDir="desc"
        minWidthClass="min-w-[680px]"
      />

      {/* Safe Zones & Shelters Directory */}
      <ResourceDirectory resources={resources} onNotify={onNotify} />
    </div>
  );
};
