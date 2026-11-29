import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { StatusBar } from './components/layout/StatusBar';
import { ThreatLevelBanner } from './components/dashboard/ThreatLevelBanner';
import { TelemetryFeedStrip } from './components/dashboard/TelemetryFeedStrip';
import { StatCards } from './components/dashboard/StatCards';
import { AnalyticsCharts } from './components/dashboard/AnalyticsCharts';
import { DisasterMap } from './components/map/DisasterMap';
import { IncidentFeed } from './components/incidents/IncidentFeed';
import { IncidentDetailModal } from './components/incidents/IncidentDetailModal';
import { EmergencyAlertBanner } from './components/alerts/EmergencyAlertBanner';
import { RiskMatrixView } from './components/risk/RiskMatrixView';
import { ResourceDirectory } from './components/resources/ResourceDirectory';
import { AiIntelligencePreview } from './components/ai/AiIntelligencePreview';
import {
  fetchCommandCenterData,
  syncLiveTelemetry,
  createEmergencyBroadcast,
} from './services/api';
import {
  viewTransitionVariants,
  toastVariants,
  tacticalGridVariants,
  tacticalItemVariants,
} from './utils/motionTokens';

import {
  MOCK_INCIDENTS,
  MOCK_RESOURCES,
  MOCK_ALERTS,
  MOCK_REGIONAL_RISKS,
  MOCK_STATS,
} from './data/mockData';
import {
  DisasterIncident,
  EmergencyResource,
  EmergencyAlert,
  RegionalRiskMetric,
  DashboardStats,
  TelemetryStatusPayload,
} from './types/disaster';
import { CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('operations');
  const [incidents, setIncidents] = useState<DisasterIncident[]>(MOCK_INCIDENTS);
  const [resources, setResources] = useState<EmergencyResource[]>(MOCK_RESOURCES);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(MOCK_ALERTS);
  const [risks, setRisks] = useState<RegionalRiskMetric[]>(MOCK_REGIONAL_RISKS);
  const [stats, setStats] = useState<DashboardStats>(MOCK_STATS);
  const [telemetryStatus, setTelemetryStatus] = useState<TelemetryStatusPayload | undefined>(undefined);
  const [apiSource, setApiSource] = useState<string>('Connecting to API...');

  // Selected incident for map focus
  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(
    MOCK_INCIDENTS[0]
  );
  // Modal for detailed tactical briefing
  const [modalIncident, setModalIncident] = useState<DisasterIncident | null>(null);

  // Map layer toggle states
  const [showRadiusZones, setShowRadiusZones] = useState<boolean>(true);
  const [showResources, setShowResources] = useState<boolean>(true);

  // Sync simulation state
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState<boolean>(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToastMessage = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setSyncToast(message);
    toastTimerRef.current = setTimeout(() => {
      setSyncToast(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncWithBackend = useCallback(async (showToast: boolean, forceExternalSync = false) => {
    setIsRefreshing(true);
    if (forceExternalSync) setIsLiveSyncing(true);
    try {
      let syncNote = '';
      if (forceExternalSync) {
        try {
          const syncReport = await syncLiveTelemetry(true);
          const onlineCount = Object.values(syncReport.providers).filter(
            (p) => p.status === 'online' || p.status === 'cached'
          ).length;
          syncNote =
            onlineCount > 0
              ? ` Pulled live feeds (${syncReport.totalDisastersUpserted} incidents, ${syncReport.totalAlertsUpserted} alerts).`
              : ' Upstream feeds unreachable — retaining resilient cache.';
        } catch {
          // Continue to standard command data sync
        }
      }

      const payload = await fetchCommandCenterData();
      if (payload.incidents.length > 0) {
        setIncidents(payload.incidents);
        setSelectedIncident((prev) =>
          prev
            ? payload.incidents.find((i) => i.id === prev.id || i.title === prev.title) ||
              payload.incidents[0]
            : payload.incidents[0]
        );
      }
      if (payload.resources.length > 0) setResources(payload.resources);
      if (payload.alerts.length > 0) setAlerts(payload.alerts);
      if (payload.risks.length > 0) setRisks(payload.risks);
      if (payload.stats) setStats(payload.stats);
      setTelemetryStatus(payload.telemetry);
      setApiSource(`API LIVE (${payload.dbEngine})`);
      if (showToast) {
        showToastMessage(`Synchronized with AGEIS Backend (${payload.dbEngine}).${syncNote}`);
      }
    } catch {
      setApiSource('Offline Mock Mode');
      setTelemetryStatus(undefined);
      setStats((prev) => ({
        ...prev,
        lastSync: new Date().toISOString(),
      }));
      if (showToast) {
        showToastMessage('Backend offline — displaying local resilient mock telemetry.');
      }
    } finally {
      setIsRefreshing(false);
      setIsLiveSyncing(false);
    }
  }, [showToastMessage]);

  useEffect(() => {
    syncWithBackend(false);
  }, [syncWithBackend]);

  const handleRefresh = () => {
    syncWithBackend(true, false);
  };

  const handleForceLiveSync = () => {
    syncWithBackend(true, true);
  };

  const handleDispatchBroadcast = async (incident: DisasterIncident) => {
    const newAlertPayload = {
      headline: `URGENT EOC DISPATCH: ${incident.title}`,
      severity: (incident.severity === 'critical' ? 'critical' : 'warning') as EmergencyAlert['severity'],
      targetArea: `${incident.location.name}, ${incident.location.country}`,
      disasterType: incident.type,
      instructions:
        (incident.recommendations || []).length > 0
          ? incident.recommendations.slice(0, 3)
          : ['Follow local civil defense directives and proceed to nearest safe shelter.'],
      issuedBy: 'AGEIS Tactical EOC Command',
    };

    try {
      const created = await createEmergencyBroadcast(newAlertPayload);
      setAlerts((prev) => [created, ...prev]);
      showToastMessage(`Civilian emergency broadcast transmitted for ${incident.location.name}.`);
    } catch {
      const localAlert: EmergencyAlert = {
        id: `LOCAL-ALT-${Date.now()}`,
        ...newAlertPayload,
        broadcastTime: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        active: true,
      };
      setAlerts((prev) => [localAlert, ...prev]);
      showToastMessage(`Local tactical broadcast queued for ${incident.location.name} (offline queue).`);
    }
  };

  const activeAlerts = alerts.filter((a) => a.active !== false);
  const topCriticalIncident = incidents.find((inc) => inc.severity === 'critical') || incidents[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col min-h-screen bg-[#070b14] text-slate-100 font-sans">
        {/* Top Header */}
        <Header stats={stats} onRefresh={handleRefresh} isRefreshing={isRefreshing} />

        {/* Sync Notification Toast */}
        <AnimatePresence>
          {syncToast && (
            <motion.div
              variants={toastVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed top-14 right-4 z-[1100] flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-950/95 border border-emerald-700/80 text-emerald-200 text-xs font-mono shadow-2xl"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{syncToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Command Center Body */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Navigation Sidebar */}
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            activeDisastersCount={incidents.length}
            criticalAlertsCount={activeAlerts.filter((a) => a.severity === 'critical').length}
          />

          {/* Dynamic Center Work Area */}
          <main className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-4">
            {/* Active Emergency Broadcast Ticker */}
            <EmergencyAlertBanner alerts={activeAlerts} />

            <AnimatePresence mode="wait">
              {/* Tab 1: Tactical Operations (Default Overview) */}
              {activeTab === 'operations' && (
                <motion.div
                  key="operations"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-4"
                >
                  {/* High-Priority Threat Flash Banner */}
                  <ThreatLevelBanner
                    topIncident={topCriticalIncident}
                    onFocus={(inc) => {
                      setSelectedIncident(inc);
                      setModalIncident(inc);
                    }}
                  />

                  {/* Phase 3 External Telemetry Feed Strip */}
                  <TelemetryFeedStrip
                    telemetry={telemetryStatus}
                    isLiveBackend={apiSource !== 'Offline Mock Mode'}
                    isSyncing={isLiveSyncing}
                    onForceLiveSync={handleForceLiveSync}
                  />

                  {/* Main Map & Incident Stream Grid */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 min-h-[500px]">
                    {/* Tactical Radar Map (8 cols on XL) */}
                    <div className="xl:col-span-8 h-[480px] sm:h-[540px]">
                      <DisasterMap
                        incidents={incidents}
                        resources={resources}
                        selectedIncident={selectedIncident}
                        onSelectIncident={(inc) => {
                          setSelectedIncident(inc);
                          setModalIncident(inc);
                        }}
                        showRadiusZones={showRadiusZones}
                        onToggleRadiusZones={() => setShowRadiusZones(!showRadiusZones)}
                        showResources={showResources}
                        onToggleResources={() => setShowResources(!showResources)}
                      />
                    </div>

                    {/* Live Incident Stream (4 cols on XL) */}
                    <div className="xl:col-span-4 h-[480px] sm:h-[540px]">
                      <IncidentFeed
                        incidents={incidents}
                        selectedIncident={selectedIncident}
                        onSelectIncident={setSelectedIncident}
                        onOpenModal={setModalIncident}
                      />
                    </div>
                  </div>

                  {/* Tactical KPIs & Analytics Section */}
                  <div className="space-y-3 pt-1">
                    <StatCards stats={stats} />
                    <AnalyticsCharts incidents={incidents} />
                  </div>
                </motion.div>
              )}

              {/* Tab 2: Incident Feed Dedicated View */}
              {activeTab === 'incidents' && (
                <motion.div
                  key="incidents"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-4"
                >
                  <div className="p-4 rounded-xl bg-[#0b101c] border border-slate-800 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-white">All Active Incident Reports</h2>
                      <p className="text-xs text-slate-400">
                        Comprehensive catalog of active emergencies, verification states, and impact telemetry.
                      </p>
                    </div>
                    <div className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 tabular-nums">
                      {incidents.length} TOTAL REPORTS
                    </div>
                  </div>

                  <div className="h-[680px]">
                    <IncidentFeed
                      incidents={incidents}
                      selectedIncident={selectedIncident}
                      onSelectIncident={setSelectedIncident}
                      onOpenModal={setModalIncident}
                    />
                  </div>
                </motion.div>
              )}

              {/* Tab 3: Risk & Hazard Matrix */}
              {activeTab === 'risk' && (
                <motion.div
                  key="risk"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <RiskMatrixView risks={risks} />
                </motion.div>
              )}

              {/* Tab 4: Emergency Broadcasts */}
              {activeTab === 'alerts' && (
                <motion.div
                  key="alerts"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-4"
                >
                  <div className="p-4 rounded-xl bg-[#0b101c] border border-slate-800 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-white">Emergency Broadcasts & Bulletins</h2>
                      <p className="text-xs text-slate-400">
                        Direct warnings issued to citizens, local responders, and coastal authorities.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-mono text-xs font-bold tabular-nums">
                      {activeAlerts.length} ACTIVE DISPATCHES
                    </span>
                  </div>

                  <motion.div
                    variants={tacticalGridVariants}
                    initial="initial"
                    animate="animate"
                    className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
                  >
                    {activeAlerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        variants={tacticalItemVariants}
                        className={`p-4 rounded-xl border transition-colors ${
                          alert.severity === 'critical'
                            ? 'bg-[#120e1a] border-rose-800/80 hover:border-rose-700'
                            : 'bg-[#121118] border-amber-800/80 hover:border-amber-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs text-slate-400">{alert.id}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                              alert.severity === 'critical'
                                ? 'bg-rose-500 text-white'
                                : 'bg-amber-500 text-slate-950'
                            }`}
                          >
                            {alert.severity}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-white mb-2">{alert.headline}</h3>
                        
                        <p className="text-xs text-slate-300 mb-3 font-mono">
                          Target Area: <strong className="text-white">{alert.targetArea}</strong>
                        </p>

                        <div className="mb-3 p-2.5 rounded bg-slate-900/80 border border-slate-800 text-xs">
                          <span className="text-[10px] font-mono text-slate-500 block mb-1">
                            INSTRUCTIONS:
                          </span>
                          <ul className="space-y-1 text-slate-300">
                            {alert.instructions.map((inst, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-rose-400">•</span>
                                <span>{inst}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between tabular-nums">
                          <span>Authority: {alert.issuedBy}</span>
                          <span>Expires: {new Date(alert.expiresAt).toLocaleTimeString()}</span>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Tab 5: Resource Locator */}
              {activeTab === 'resources' && (
                <motion.div
                  key="resources"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <ResourceDirectory resources={resources} onNotify={showToastMessage} />
                </motion.div>
              )}

              {/* Tab 6: AI Preparedness Hub */}
              {activeTab === 'ai_hub' && (
                <motion.div
                  key="ai_hub"
                  variants={viewTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <AiIntelligencePreview />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>

        {/* Persistent Bottom Status Bar */}
        <StatusBar lastSync={stats.lastSync} apiSource={apiSource} />

        {/* Incident Detail Tactical Briefing Modal */}
        <AnimatePresence>
          {modalIncident && (
            <IncidentDetailModal
              incident={modalIncident}
              onClose={() => setModalIncident(null)}
              onDispatchBroadcast={handleDispatchBroadcast}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default App;
