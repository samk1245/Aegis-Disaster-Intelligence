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
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { RiskTier } from '../../utils/disasterUtils';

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
  showDemoBadges?: boolean;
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
  showDemoBadges = true,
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

  const mapRiskTier = (category: RegionalRiskMetric['category']): RiskTier => {
    if (category === 'Critical') return 'critical';
    if (category === 'High') return 'high';
    if (category === 'Moderate') return 'moderate';
    return 'low';
  };

  return (
    <div className="space-y-4">
      {/* Compact Command Header */}
      <PageHeader
        compact
        icon={<LayoutDashboard className="w-3.5 h-3.5" />}
        eyebrow={
          theater === 'prayagraj'
            ? 'Prayagraj Flood Command Center'
            : 'Global Multi-Hazard Command Center'
        }
        title={
          theater === 'prayagraj'
            ? 'Ganga–Yamuna Confluence Operations'
            : 'Global Disaster Telemetry Command'
        }
        description={
          theater === 'prayagraj'
            ? 'Real-time tactical display across Sangam, Phaphamau, Daraganj, Kareli, and Naini sectors.'
            : 'Live USGS, NOAA/NWS, and GDACS event synchronization paired with resilient fallback telemetry.'
        }
        badges={
          showDemoBadges ? (
            <AegisBadge tone={isLiveBackend ? 'accent' : 'warning'}>
              {isLiveBackend ? 'Live API + Demo Layer' : 'Demo Scenario Data'}
            </AegisBadge>
          ) : undefined
        }
        actions={
          <>
            <AegisButton
              variant="secondary"
              size="sm"
              onClick={() => onNavigateModule('digital_twin')}
            >
              Run Simulation
            </AegisButton>
            <AegisButton
              variant="secondary"
              size="sm"
              onClick={() => onNavigateModule('sos')}
            >
              Citizen SOS ({pendingSosCount})
            </AegisButton>
            <AegisButton
              variant="primary"
              size="sm"
              onClick={onOpenAiAssistant}
              leftIcon={<BrainCircuit className="w-3.5 h-3.5" />}
            >
              AI Copilot
            </AegisButton>
          </>
        }
      />

      {/* Compact Top Bulletin */}
      <EmergencyAlertBanner
        alerts={activeAlerts.slice(0, 1)}
        onDismissAlert={onDismissAlert}
        showDemoBadges={showDemoBadges}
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

      {/* Visual Centerpiece: Large Interactive Map (8 cols) + Tactical Incident Feed (4 cols) */}
      <ScrollReveal yOffset={16} durationMs={520}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 h-[480px] sm:h-[580px]">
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

          <div className="xl:col-span-4 h-[480px] sm:h-[580px]">
            <IncidentFeed
              incidents={incidents}
              selectedIncident={selectedIncident}
              onSelectIncident={onSelectIncident}
              onOpenModal={onOpenIncidentModal}
              showDemoBadges={showDemoBadges}
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Priority 1 Tactical Briefing Strip */}
      <ThreatLevelBanner
        topIncident={topCritical}
        onFocus={(inc) => {
          onSelectIncident(inc);
          onOpenIncidentModal(inc);
        }}
        showDemoBadges={showDemoBadges}
      />

      {/* External Telemetry Mesh */}
      <TelemetryFeedStrip
        telemetry={telemetry}
        isLiveBackend={isLiveBackend}
        isSyncing={isLiveSyncing}
        onForceLiveSync={onForceLiveSync}
      />

      {/* Risk Intelligence, Rescue Status & Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Regional Risk Summary */}
        <AegisCard interactive reveal revealDelayMs={0} className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                  <TrendingUp className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h3 className="card-heading text-[#F5F8F6]">Risk Indicators</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('risk')}
                className="text-xs font-sans font-medium text-[#5ED29C] hover:text-[#9AF0C5] transition-colors cursor-pointer"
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
                    <div className="mt-1 flex items-center gap-2">
                      <RiskTierBadge tier={mapRiskTier(r.category)} dot={false} />
                      <span className="text-[11px] text-[#9AA9A2] truncate">{r.country}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div className="text-sm font-extrabold tabular-nums text-[#F5F8F6]">
                      {r.compositeRiskScore}/100
                    </div>
                    <div className="text-[10px] text-[#9AA9A2] uppercase">{r.trend}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </AegisCard>

        {/* Rescue Team Overview */}
        <AegisCard interactive reveal revealDelayMs={70} className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                  <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h3 className="card-heading text-[#F5F8F6]">Rescue Status</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('rescue')}
                className="text-xs font-sans font-medium text-[#5ED29C] hover:text-[#9AF0C5] transition-colors cursor-pointer"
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
                  className="aegis-well w-full text-left p-3 space-y-2 hover:border-[#53D9D0]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#F5F8F6] truncate">
                      {team.callsign}
                    </span>
                    <AegisBadge
                      tone={
                        team.status === 'deployed'
                          ? 'safe'
                          : team.status === 'en_route'
                          ? 'low'
                          : 'high'
                      }
                      pill={false}
                    >
                      {team.status.replace('_', ' ')}
                    </AegisBadge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#9AA9A2]">
                    <span className="truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#5ED29C]/75 shrink-0" />
                      {team.assignedSector}
                    </span>
                    <span className="font-mono text-[#9AF0C5] shrink-0 tabular-nums">
                      {team.responseProgress}%
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#10251D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]"
                      style={{ width: `${team.responseProgress}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </AegisCard>

        {/* Live Activity Feed */}
        <AegisCard interactive reveal revealDelayMs={140} className="p-5 h-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
                <Activity className="w-4 h-4 text-[#5ED29C]" />
              </span>
              <h3 className="card-heading text-[#F5F8F6]">Live Activity</h3>
            </div>
            <span className="font-mono text-[10px] font-semibold text-[#9AA9A2] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              FEED
            </span>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {activityFeed.slice(0, 6).map((item) => (
              <div key={item.id} className="aegis-well p-3 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                  <span className="text-[#5ED29C] font-semibold">
                    {item.timestamp} • {item.sector}
                  </span>
                  <span className="text-[#9AA9A2] uppercase">{item.origin}</span>
                </div>
                <p className="text-[#F5F8F6]/85 leading-snug">{item.message}</p>
              </div>
            ))}
          </div>
        </AegisCard>
      </div>

      {/* Analytics Charts */}
      <AnalyticsCharts incidents={incidents} showDemoBadges={showDemoBadges} />
    </div>
  );
};
