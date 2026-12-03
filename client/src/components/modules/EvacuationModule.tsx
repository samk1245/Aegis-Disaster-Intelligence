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
import { AegisBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisSelect } from '../common/AegisSelect';
import { AegisTabs } from '../common/AegisTabs';

interface EvacuationModuleProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  routes: EvacuationRoute[];
  blockedRoads: BlockedRoad[];
  onNotify: (msg: string) => void;
  showDemoBadges?: boolean;
}

export const EvacuationModule: React.FC<EvacuationModuleProps> = ({
  incidents,
  resources,
  routes,
  blockedRoads,
  onNotify,
  showDemoBadges = true,
}) => {
  const [originSector, setOriginSector] = useState(routes[0]?.fromSector || '');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || '');
  const [roadStatusFilter, setRoadStatusFilter] = useState<'all' | BlockedRoad['status']>('all');
  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(null);

  // Real interactive map layer state
  const [showRadiusZones, setShowRadiusZones] = useState(false);
  const [showResources, setShowResources] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) || routes[0] || null,
    [routes, selectedRouteId]
  );

  const filteredRoads = useMemo(() => {
    if (roadStatusFilter === 'all') return blockedRoads;
    return blockedRoads.filter((r) => r.status === roadStatusFilter);
  }, [blockedRoads, roadStatusFilter]);

  const handlePlanRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = routes.find((r) => r.fromSector === originSector) || routes[0];
    if (matched) {
      setSelectedRouteId(matched.id);
      setShowRoutes(true);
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
          <span className="font-semibold text-[#F5F8F6]">{road.roadName}</span>
        ),
      },
      {
        key: 'sector',
        header: 'Sector',
        sortable: true,
        sortValue: (r) => r.sector,
        render: (road) => <span className="text-[#9AA9A2]">{road.sector}</span>,
      },
      {
        key: 'reason',
        header: 'Condition',
        render: (road) => <span className="text-[#9AA9A2]">{road.reason}</span>,
      },
      {
        key: 'waterDepthCm',
        header: 'Water Depth',
        align: 'right',
        sortable: true,
        sortValue: (r) => r.waterDepthCm,
        render: (road) => (
          <span className="font-mono font-bold text-orange-300 tabular-nums">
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
          <AegisBadge
            dot
            tone={
              road.status === 'submerged'
                ? 'critical'
                : road.status === 'structural_risk'
                ? 'high'
                : 'neutral'
            }
          >
            {road.status.replace('_', ' ')}
          </AegisBadge>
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
      <PageHeader
        compact
        icon={<Navigation className="w-3.5 h-3.5" />}
        eyebrow="Evacuation Planner & Safe Shelters"
        title="Evacuation Routes, Safe Shelters & Blocked Roads"
        description="Select suggested corridors, avoid submerged roads, and monitor open shelter capacity."
        actions={
          <AegisBadge tone="high" dot>
            {blockedRoads.length} BLOCKED SEGMENTS
          </AegisBadge>
        }
      />

      {/* Summary Metrics */}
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
            revealDelayMs={idx * 50}
            className="p-4 flex items-center justify-between"
          >
            <span className="eyebrow-label text-[#9AA9A2]">{stat.label}</span>
            <span className={`metric-number-compact ${stat.color}`}>
              <AnimatedCounter value={stat.val} />
            </span>
          </AegisCard>
        ))}
      </div>

      {/* Route Planner + Embedded Map */}
      <ScrollReveal yOffset={16} durationMs={520}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-5 space-y-4">
            <form onSubmit={handlePlanRoute} className="aegis-card aegis-card-featured p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                  <Route className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h2 className="card-heading text-[#F5F8F6]">Corridor Route Planner</h2>
              </div>

              <div>
                <label
                  htmlFor="evac-origin-select"
                  className="eyebrow-label text-[#9AA9A2] block mb-1.5"
                >
                  Origin Sector (Prayagraj)
                </label>
                <AegisSelect
                  id="evac-origin-select"
                  ariaLabel="Origin Sector"
                  value={originSector}
                  onChange={(val) => {
                    setOriginSector(val);
                    const found = routes.find((r) => r.fromSector === val);
                    if (found) setSelectedRouteId(found.id);
                  }}
                  options={routes.map((r) => ({
                    value: r.fromSector,
                    label: `${r.fromSector} → ${r.toShelter}`,
                  }))}
                />
              </div>

              {activeRoute && (
                <div className="aegis-well p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F5F8F6]">{activeRoute.name}</span>
                    <AegisBadge
                      tone={
                        activeRoute.status === 'clear'
                          ? 'safe'
                          : activeRoute.status === 'congested'
                          ? 'high'
                          : 'critical'
                      }
                      pill={false}
                    >
                      {activeRoute.status}
                    </AegisBadge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs text-[#F5F8F6]/85 pt-1 tabular-nums">
                    <div>
                      <span className="eyebrow-label text-[#9AA9A2] block">DISTANCE</span>
                      {activeRoute.distanceKm} km
                    </div>
                    <div>
                      <span className="eyebrow-label text-[#9AA9A2] block">EST. TIME</span>
                      ~{activeRoute.estimatedMinutes} min
                    </div>
                    <div>
                      <span className="eyebrow-label text-[#9AA9A2] block">MODE</span>
                      {activeRoute.transportMode}
                    </div>
                  </div>
                </div>
              )}

              <AegisButton
                type="submit"
                variant="primary"
                size="md"
                className="w-full uppercase tracking-[0.06em]"
              >
                Highlight Corridor on Map
              </AegisButton>
            </form>

            <AegisCard className="p-5 space-y-3">
              <h3 className="card-heading text-[#F5F8F6]">Evacuation Routes</h3>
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
                        setShowRoutes(true);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selected
                          ? 'bg-[#10251D] border-[#5ED29C]/55 shadow-md'
                          : 'bg-[#080D0B] border-white/[0.09] hover:border-white/25 hover:bg-[#0E1613]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[13px] font-semibold text-[#F5F8F6]">
                          {route.name}
                        </span>
                        {route.status === 'clear' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5ED29C] shrink-0" />
                        ) : (
                          <AlertTriangle
                            className={`w-4 h-4 shrink-0 ${
                              route.status === 'blocked' ? 'text-rose-400' : 'text-orange-300'
                            }`}
                          />
                        )}
                      </div>
                      <div className="text-xs font-mono text-[#9AA9A2] tabular-nums">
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
              selectedIncident={selectedIncident}
              onSelectIncident={setSelectedIncident}
              showRadiusZones={showRadiusZones}
              onToggleRadiusZones={() => setShowRadiusZones((v) => !v)}
              showResources={showResources}
              onToggleResources={() => setShowResources((v) => !v)}
              theater="prayagraj"
              evacuationRoutes={routes}
              showEvacuationRoutes={showRoutes}
              onToggleEvacuationRoutes={() => setShowRoutes((v) => !v)}
              highlightedRouteId={selectedRouteId}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Blocked Roads Table */}
      <AegisDataTable
        title="Blocked & Waterlogged Roads"
        subtitle="Arterial road closures and standing water depths reported across Prayagraj wards."
        badge={showDemoBadges ? <AegisBadge tone="warning">Demo Scenario</AegisBadge> : undefined}
        toolbar={
          <AegisTabs
            size="xs"
            ariaLabel="Filter road status"
            value={roadStatusFilter}
            onChange={setRoadStatusFilter}
            options={[
              { id: 'all', label: 'All' },
              { id: 'submerged', label: 'Submerged' },
              { id: 'structural_risk', label: 'Structural' },
              { id: 'restricted', label: 'Restricted' },
            ]}
          />
        }
        columns={blockedRoadColumns}
        data={filteredRoads}
        getRowKey={(r) => r.id}
        searchableText={(r) => `${r.roadName} ${r.sector} ${r.reason} ${r.status}`}
        searchPlaceholder="Filter road or sector..."
        initialSortKey="waterDepthCm"
        initialSortDir="desc"
        minWidthClass="min-w-[680px]"
      />

      {/* Safe Zones & Shelters Directory */}
      <ResourceDirectory
        resources={resources}
        onNotify={onNotify}
        showDemoBadges={showDemoBadges}
      />
    </div>
  );
};
