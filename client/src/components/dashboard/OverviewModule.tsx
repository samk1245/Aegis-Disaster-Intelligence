import React, { useState } from 'react';
import {
  Activity,
  BrainCircuit,
  Clock,
  LifeBuoy,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import {
  ActivityFeedItem,
  CitizenSosReport,
  DashboardModule,
  DashboardStats,
  DisasterIncident,
  EmergencyAlert,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
  RegionalRiskMetric,
  RescueTeam,
  TelemetryStatusPayload,
  TheaterMode,
} from '../../types/disaster';
import { ThreatLevelBanner } from './ThreatLevelBanner';
import { TelemetryFeedStrip } from './TelemetryFeedStrip';
import { StatCards } from './StatCards';
import { AnalyticsCharts } from './AnalyticsCharts';
import { DisasterMap } from '../map/DisasterMap';
import { IncidentFeed } from '../incidents/IncidentFeed';
import { EmergencyAlertBanner } from '../alerts/EmergencyAlertBanner';

interface OverviewModuleProps {
  theater: TheaterMode;
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  alerts: EmergencyAlert[];
  risks: RegionalRiskMetric[];
  stats: DashboardStats;
  telemetry?: TelemetryStatusPayload;
  isLiveBackend: boolean;
  isLiveSyncing: boolean;
  onForceLiveSync: () => void;
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (inc: DisasterIncident) => void;
  onOpenIncidentModal: (inc: DisasterIncident) => void;
  onDismissAlert: (id: string) => void;
  floodZones: FloodRiskZone[];
  evacuationRoutes: EvacuationRoute[];
  rescueTeams: RescueTeam[];
  sosReports: CitizenSosReport[];
  activityFeed: ActivityFeedItem[];
  onNavigateModule: (mod: DashboardModule) => void;
  onOpenAiAssistant: () => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  theater,
  incidents,
  resources,
  alerts,
  risks,
  stats,
  telemetry,
  isLiveBackend,
  isLiveSyncing,
  onForceLiveSync,
  selectedIncident,
  onSelectIncident,
  onOpenIncidentModal,
  onDismissAlert,
  floodZones,
  evacuationRoutes,
  rescueTeams,
  sosReports,
  activityFeed,
  onNavigateModule,
  onOpenAiAssistant,
}) => {
  const [showRadiusZones, setShowRadiusZones] = useState(true);
  const [showResources, setShowResources] = useState(true);
  const [showFloodZones, setShowFloodZones] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRescue, setShowRescue] = useState(true);
  const [showSos, setShowSos] = useState(true);

  const activeAlerts = alerts.filter((a) => a.active !== false);
  const topCritical = incidents.find((i) => i.severity === 'critical') || incidents[0] || null;
  const overallRiskScore = risks.length
    ? Math.round(risks.reduce((acc, r) => acc + r.compositeRiskScore, 0) / risks.length)
    : 82;
  const deployedTeamsCount = rescueTeams.filter(
    (t) => t.status === 'deployed' || t.status === 'en_route'
  ).length;
  const availableSheltersCount = resources.filter(
    (r) => (r.category === 'shelter' || r.category === 'relief_center') && r.status !== 'full'
  ).length;

  return (
    <div className="space-y-4">
      {/* Situation Summary Header */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.18em] text-[#5ED29C]">
              {theater === 'prayagraj'
                ? 'PRAYAGRAJ FLOOD OPERATIONS OVERVIEW'
                : 'GLOBAL MULTI-HAZARD OPERATIONS OVERVIEW'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[9px] text-amber-300 uppercase">
              {isLiveBackend ? 'Live API + Demo Layer' : 'Demo Scenario Data'}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-[#F4F7F5]">
            {theater === 'prayagraj'
              ? 'Ganga–Yamuna Confluence Situation Summary'
              : 'Global Disaster Telemetry Command'}
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            {theater === 'prayagraj'
              ? 'Monitoring Sangam, Phaphamau, Daraganj, Kareli, and Naini sectors with integrated evacuation & rescue logistics.'
              : 'Live USGS, NOAA/NWS, and GDACS event synchronization paired with resilient fallback telemetry.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateModule('digital_twin')}
            className="px-3 py-1.5 rounded-lg bg-[#121C18] hover:bg-[#192621] border border-white/10 hover:border-[#5ED29C]/40 text-xs font-medium text-[#F4F7F5] transition-colors cursor-pointer"
          >
            Run Flood Simulation
          </button>
          <button
            type="button"
            onClick={() => onNavigateModule('sos')}
            className="px-3 py-1.5 rounded-lg bg-[#121C18] hover:bg-[#192621] border border-white/10 hover:border-[#5ED29C]/40 text-xs font-medium text-[#F4F7F5] transition-colors cursor-pointer"
          >
            Citizen SOS ({sosReports.filter((s) => s.status === 'unverified').length} Pending)
          </button>
          <button
            type="button"
            onClick={onOpenAiAssistant}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] text-xs font-jakarta font-bold transition-colors cursor-pointer"
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI Copilot</span>
          </button>
        </div>
      </div>

      {/* Active Alerts & Priority Advisory */}
      <EmergencyAlertBanner alerts={activeAlerts} onDismissAlert={onDismissAlert} />
      <ThreatLevelBanner
        topIncident={topCritical}
        onFocus={(inc) => {
          onSelectIncident(inc);
          onOpenIncidentModal(inc);
        }}
      />

      {/* Overview KPI Cards */}
      <StatCards
        stats={stats}
        overallRiskScore={overallRiskScore}
        rescueDeployedCount={deployedTeamsCount}
        availableSheltersCount={availableSheltersCount}
        isLiveBackend={isLiveBackend}
      />

      {/* External Telemetry Mesh */}
      <TelemetryFeedStrip
        telemetry={telemetry}
        isLiveBackend={isLiveBackend}
        isSyncing={isLiveSyncing}
        onForceLiveSync={onForceLiveSync}
      />

      {/* Primary Workspace: Large Map (8 cols) + Active Incidents (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 h-[460px] sm:h-[560px]">
          <DisasterMap
            incidents={incidents}
            resources={resources}
            selectedIncident={selectedIncident}
            onSelectIncident={(inc) => {
              onSelectIncident(inc);
              onOpenIncidentModal(inc);
            }}
            showRadiusZones={showRadiusZones}
            onToggleRadiusZones={() => setShowRadiusZones((v) => !v)}
            showResources={showResources}
            onToggleResources={() => setShowResources((v) => !v)}
            theater={theater}
            floodZones={theater === 'prayagraj' ? floodZones : []}
            showFloodZones={showFloodZones}
            onToggleFloodZones={() => setShowFloodZones((v) => !v)}
            evacuationRoutes={theater === 'prayagraj' ? evacuationRoutes : []}
            showEvacuationRoutes={showRoutes}
            onToggleEvacuationRoutes={() => setShowRoutes((v) => !v)}
            rescueTeams={theater === 'prayagraj' ? rescueTeams : []}
            showRescueTeams={showRescue}
            onToggleRescueTeams={() => setShowRescue((v) => !v)}
            sosReports={sosReports}
            showSosReports={showSos}
            onToggleSosReports={() => setShowSos((v) => !v)}
          />
        </div>

        <div className="xl:col-span-4 h-[460px] sm:h-[560px]">
          <IncidentFeed
            incidents={incidents}
            selectedIncident={selectedIncident}
            onSelectIncident={onSelectIncident}
            onOpenModal={onOpenIncidentModal}
          />
        </div>
      </div>

      {/* Risk Panel, Rescue Overview & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Regional Risk Summary */}
        <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#5ED29C]" />
                <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                  Risk Panel
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('risk')}
                className="text-[11px] font-jakarta font-semibold text-[#5ED29C] hover:text-[#80E8B5] cursor-pointer"
              >
                Full Matrix →
              </button>
            </div>
            <div className="space-y-2.5">
              {risks.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.08] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F4F7F5] truncate">{r.region}</div>
                    <div className="text-[10px] text-white/50 truncate">{r.country}</div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div
                      className={`text-sm font-bold ${
                        r.compositeRiskScore >= 85
                          ? 'text-rose-300'
                          : r.compositeRiskScore >= 70
                          ? 'text-amber-300'
                          : 'text-[#5ED29C]'
                      }`}
                    >
                      {r.compositeRiskScore}/100
                    </div>
                    <div className="text-[9px] text-white/45 uppercase">{r.trend}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rescue Team Overview */}
        <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />
                <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                  Rescue Team Overview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('rescue')}
                className="text-[11px] font-jakarta font-semibold text-[#5ED29C] hover:text-[#80E8B5] cursor-pointer"
              >
                Dispatch →
              </button>
            </div>
            <div className="space-y-2">
              {rescueTeams.slice(0, 3).map((team) => (
                <div
                  key={team.id}
                  className="p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.08] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F4F7F5] truncate">
                      {team.callsign}
                    </div>
                    <div className="text-[10px] text-white/50 truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#5ED29C]/70 shrink-0" />
                      {team.assignedSector}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase shrink-0 ${
                      team.status === 'deployed'
                        ? 'bg-[#5ED29C]/15 text-[#5ED29C]'
                        : team.status === 'en_route'
                        ? 'bg-sky-500/15 text-sky-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {team.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#5ED29C]" />
              <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                Recent Activity Feed
              </h3>
            </div>
            <span className="font-mono text-[10px] text-white/45 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              LOG
            </span>
          </div>
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {activityFeed.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.07] text-xs"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                  <span className="text-[#5ED29C]">
                    {item.timestamp} • {item.sector}
                  </span>
                  <span className="text-white/40 uppercase">{item.origin}</span>
                </div>
                <p className="text-white/80 leading-snug">{item.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <AnalyticsCharts incidents={incidents} />
    </div>
  );
};
