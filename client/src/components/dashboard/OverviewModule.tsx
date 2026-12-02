import React, { useState } from 'react';
import {
  Activity,
  BrainCircuit,
  Clock,
  LayoutDashboard,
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
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { ScrollReveal } from '../common/ScrollReveal';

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
  const pendingSosCount = sosReports.filter((s) => s.status === 'unverified').length;

  return (
    <div className="space-y-5">
      {/* Situation Summary Header */}
      <PageHeader
        icon={<LayoutDashboard className="w-3.5 h-3.5" />}
        eyebrow={
          theater === 'prayagraj'
            ? 'PRAYAGRAJ FLOOD OPERATIONS OVERVIEW'
            : 'GLOBAL MULTI-HAZARD OPERATIONS OVERVIEW'
        }
        title={
          theater === 'prayagraj'
            ? 'Ganga–Yamuna Confluence Situation Summary'
            : 'Global Disaster Telemetry Command'
        }
        description={
          theater === 'prayagraj'
            ? 'Monitoring Sangam, Phaphamau, Daraganj, Kareli, and Naini sectors with integrated evacuation & rescue logistics.'
            : 'Live USGS, NOAA/NWS, and GDACS event synchronization paired with resilient fallback telemetry.'
        }
        badges={
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] font-semibold text-amber-300 uppercase">
            {isLiveBackend ? 'Live API + Demo Layer' : 'Demo Scenario Data'}
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigateModule('digital_twin')}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              Run Flood Simulation
            </button>
            <button
              type="button"
              onClick={() => onNavigateModule('sos')}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              Citizen SOS ({pendingSosCount} Pending)
            </button>
            <button
              type="button"
              onClick={onOpenAiAssistant}
              className="aegis-btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>AI Copilot</span>
            </button>
          </>
        }
      />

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
        onSelectModule={onNavigateModule}
      />

      {/* External Telemetry Mesh */}
      <TelemetryFeedStrip
        telemetry={telemetry}
        isLiveBackend={isLiveBackend}
        isSyncing={isLiveSyncing}
        onForceLiveSync={onForceLiveSync}
      />

      {/* Primary Workspace: Large Map (8 cols) + Active Incidents (4 cols) */}
      <ScrollReveal yOffset={22} durationMs={640}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 h-[460px] sm:h-[580px]">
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

          <div className="xl:col-span-4 h-[460px] sm:h-[580px]">
            <IncidentFeed
              incidents={incidents}
              selectedIncident={selectedIncident}
              onSelectIncident={onSelectIncident}
              onOpenModal={onOpenIncidentModal}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Risk Panel, Rescue Overview & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Regional Risk Summary */}
        <AegisCard interactive reveal revealDelayMs={0} className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                  <TrendingUp className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h3 className="card-heading text-[#F4F7F5]">Risk Panel</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('risk')}
                className="text-xs font-jakarta font-semibold text-[#5ED29C] hover:text-[#80E8B5] transition-colors cursor-pointer"
              >
                Full Matrix →
              </button>
            </div>
            <div className="space-y-2.5">
              {risks.slice(0, 3).map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => onNavigateModule('risk')}
                  className="aegis-well w-full text-left p-3 flex items-center justify-between gap-3 hover:border-[#5ED29C]/40 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#F5F8F6] truncate">
                      {r.region}
                    </div>
                    <div className="text-[11px] text-[#A5B3AC] truncate">{r.country}</div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div
                      className={`text-sm font-extrabold tabular-nums ${
                        r.compositeRiskScore >= 85
                          ? 'text-rose-300'
                          : r.compositeRiskScore >= 70
                          ? 'text-amber-300'
                          : 'text-[#5ED29C]'
                      }`}
                    >
                      {r.compositeRiskScore}/100
                    </div>
                    <div className="text-[10px] text-[#A5B3AC] uppercase">{r.trend}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </AegisCard>

        {/* Rescue Team Overview */}
        <AegisCard interactive reveal revealDelayMs={80} className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                  <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h3 className="card-heading text-[#F4F7F5]">Rescue Team Overview</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('rescue')}
                className="text-xs font-jakarta font-semibold text-[#5ED29C] hover:text-[#80E8B5] transition-colors cursor-pointer"
              >
                Dispatch →
              </button>
            </div>
            <div className="space-y-2.5">
              {rescueTeams.slice(0, 3).map((team) => (
                <button
                  type="button"
                  key={team.id}
                  onClick={() => onNavigateModule('rescue')}
                  className="aegis-well w-full text-left p-3 flex items-center justify-between gap-3 hover:border-[#53D9D0]/40 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#F5F8F6] truncate">
                      {team.callsign}
                    </div>
                    <div className="text-[11px] text-[#A5B3AC] truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#5ED29C]/75 shrink-0" />
                      {team.assignedSector}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase shrink-0 ${
                      team.status === 'deployed'
                        ? 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/30'
                        : team.status === 'en_route'
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {team.status.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </AegisCard>

        {/* Recent Activity Feed */}
        <AegisCard interactive reveal revealDelayMs={160} className="p-5 h-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                <Activity className="w-4 h-4 text-[#5ED29C]" />
              </span>
              <h3 className="card-heading text-[#F4F7F5]">Recent Activity Feed</h3>
            </div>
            <span className="font-mono text-[10px] font-semibold text-white/55 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              LOG
            </span>
          </div>
          <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
            {activityFeed.slice(0, 6).map((item) => (
              <div key={item.id} className="aegis-well p-3 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                  <span className="text-[#5ED29C] font-semibold">
                    {item.timestamp} • {item.sector}
                  </span>
                  <span className="text-white/55 uppercase">{item.origin}</span>
                </div>
                <p className="text-white/85 leading-snug">{item.message}</p>
              </div>
            ))}
          </div>
        </AegisCard>
      </div>

      {/* Analytics Charts */}
      <AnalyticsCharts incidents={incidents} />
    </div>
  );
};
