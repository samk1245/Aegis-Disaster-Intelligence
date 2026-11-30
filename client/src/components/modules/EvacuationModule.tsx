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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Navigation className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              SAFE ZONES &amp; CORRIDOR LOGISTICS
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Evacuation Planning, Safe Zones &amp; Blocked Roads
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Evaluate passable transit corridors, avoid submerged approach roads, and route residents to open shelters.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-[#121C18] border border-white/10 font-mono text-xs text-amber-300">
          {blockedRoads.length} BLOCKED SEGMENTS
        </span>
      </div>

      {/* Route Planner + Embedded Map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 space-y-4">
          <form
            onSubmit={handlePlanRoute}
            className="p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Route className="w-4 h-4 text-[#5ED29C]" />
              <h2 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                Corridor Route Planner
              </h2>
            </div>

            <div>
              <label
                htmlFor="evac-origin-select"
                className="block text-[11px] font-mono text-white/55 mb-1"
              >
                ORIGIN SECTOR (PRAYAGRAJ)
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
                className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] focus:outline-none focus:border-[#5ED29C]/60"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.fromSector}>
                    {r.fromSector} → {r.toShelter}
                  </option>
                ))}
              </select>
            </div>

            {activeRoute && (
              <div className="p-3 rounded-lg bg-[#070B0A] border border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F4F7F5]">{activeRoute.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold ${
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
                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-white/70 pt-1">
                  <div>
                    <span className="text-white/40 block text-[9px]">DISTANCE</span>
                    {activeRoute.distanceKm} km
                  </div>
                  <div>
                    <span className="text-white/40 block text-[9px]">EST. TIME</span>~
                    {activeRoute.estimatedMinutes} min
                  </div>
                  <div>
                    <span className="text-white/40 block text-[9px]">MODE</span>
                    {activeRoute.transportMode}
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Highlight Corridor on Map
            </button>
          </form>

          {/* Corridor Status List */}
          <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-2.5">
            <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
              Evacuation Routes
            </h3>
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
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#121C18] border-[#5ED29C]/50'
                      : 'bg-[#070B0A] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#F4F7F5]">{route.name}</span>
                    {route.status === 'clear' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-white/55">
                    {route.distanceKm} km • {route.estimatedMinutes} min • {route.transportMode}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-7 h-[460px] sm:h-[540px]">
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

      {/* Blocked Roads (Desktop Table + Mobile Cards) */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10">
        <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5] mb-3">
          Blocked &amp; Waterlogged Roads (Demo Scenario)
        </h3>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] text-white/45 uppercase">
                <th className="py-2.5 pr-4">Road Segment</th>
                <th className="py-2.5 pr-4">Sector</th>
                <th className="py-2.5 pr-4">Condition</th>
                <th className="py-2.5 pr-4">Water Depth</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {blockedRoads.map((road) => (
                <tr key={road.id} className="hover:bg-[#121C18]/60">
                  <td className="py-3 pr-4 font-semibold text-[#F4F7F5]">{road.roadName}</td>
                  <td className="py-3 pr-4 text-white/70">{road.sector}</td>
                  <td className="py-3 pr-4 text-white/60">{road.reason}</td>
                  <td className="py-3 pr-4 font-mono text-amber-300">{road.waterDepthCm} cm</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 font-mono text-[10px] uppercase">
                      {road.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-2.5">
          {blockedRoads.map((road) => (
            <div
              key={road.id}
              className="p-3 rounded-lg bg-[#070B0A] border border-white/10 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F4F7F5]">{road.roadName}</span>
                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono text-[9px] uppercase">
                  {road.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-white/55">{road.sector} • {road.waterDepthCm} cm water</div>
              <div className="text-white/65">{road.reason}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Safe Zones & Shelters Directory */}
      <ResourceDirectory resources={resources} onNotify={onNotify} />
    </div>
  );
};
