import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import {
  ActivityFeedItem,
  AegisSettings,
  CitizenSosReport,
  DamageRecord,
  DashboardModule,
  DashboardStats,
  DisasterIncident,
  DisasterType,
  EmergencyAlert,
  EmergencyResource,
  RegionalRiskMetric,
  RescueTeam,
  TelemetryStatusPayload,
  TheaterMode,
} from './types/disaster';
import {
  MOCK_ALERTS,
  MOCK_INCIDENTS,
  MOCK_REGIONAL_RISKS,
  MOCK_RESOURCES,
  MOCK_STATS,
} from './data/mockData';
import {
  DEFAULT_AEGIS_SETTINGS,
  PRAYAGRAJ_BLOCKED_ROADS,
  PRAYAGRAJ_DAMAGE_RECORDS,
  PRAYAGRAJ_DEMO_ALERTS,
  PRAYAGRAJ_DEMO_INCIDENTS,
  PRAYAGRAJ_DEMO_RESOURCES,
  PRAYAGRAJ_DEMO_RISKS,
  PRAYAGRAJ_DEMO_SOS_REPORTS,
  PRAYAGRAJ_EVACUATION_ROUTES,
  PRAYAGRAJ_FLOOD_ZONES,
  PRAYAGRAJ_INITIAL_ACTIVITY,
  PRAYAGRAJ_RESCUE_TEAMS,
  PRAYAGRAJ_WATER_GAUGES,
} from './data/prayagrajData';
import {
  createCitizenReport,
  createEmergencyBroadcast,
  dismissEmergencyAlert,
  fetchCommandCenterData,
  syncLiveTelemetry,
  updateCitizenReportStatus,
} from './services/api';
import { LandingPage } from './components/landing/LandingPage';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { StatusBar } from './components/layout/StatusBar';
import { OverviewModule } from './components/dashboard/OverviewModule';
import { IncidentDetailModal } from './components/incidents/IncidentDetailModal';
import { AiIntelligencePreview } from './components/ai/AiIntelligencePreview';
import { SkeletonBlock } from './components/common/SkeletonBlock';
import { toastVariants, viewTransitionVariants } from './utils/motionTokens';

// Lazy-load secondary command modules so initial load stays ultra-fast on ordinary laptops
const LiveMapModule = lazy(() =>
  import('./components/map/LiveMapModule').then((m) => ({ default: m.LiveMapModule }))
);
const RiskMatrixView = lazy(() =>
  import('./components/risk/RiskMatrixView').then((m) => ({ default: m.RiskMatrixView }))
);
const DigitalTwinModule = lazy(() =>
  import('./components/modules/DigitalTwinModule').then((m) => ({ default: m.DigitalTwinModule }))
);
const EvacuationModule = lazy(() =>
  import('./components/modules/EvacuationModule').then((m) => ({ default: m.EvacuationModule }))
);
const RescueOperationsModule = lazy(() =>
  import('./components/modules/RescueOperationsModule').then((m) => ({
    default: m.RescueOperationsModule,
  }))
);
const CitizenSosModule = lazy(() =>
  import('./components/modules/CitizenSosModule').then((m) => ({ default: m.CitizenSosModule }))
);
const DamageAssessmentModule = lazy(() =>
  import('./components/modules/DamageAssessmentModule').then((m) => ({
    default: m.DamageAssessmentModule,
  }))
);
const AnalyticsModule = lazy(() =>
  import('./components/modules/AnalyticsModule').then((m) => ({ default: m.AnalyticsModule }))
);
const SettingsModule = lazy(() =>
  import('./components/modules/SettingsModule').then((m) => ({ default: m.SettingsModule }))
);

const SETTINGS_STORAGE_KEY = 'aegis-settings-v1';

const VALID_MODULES: DashboardModule[] = [
  'overview',
  'live_map',
  'risk',
  'digital_twin',
  'evacuation',
  'rescue',
  'sos',
  'damage',
  'analytics',
  'settings',
];

function parseHashRoute(): { view: 'landing' | 'dashboard'; module: DashboardModule } {
  if (typeof window === 'undefined') return { view: 'landing', module: 'overview' };
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('dashboard')) {
    const seg = raw.split('/')[1] as DashboardModule | undefined;
    const mod = seg && VALID_MODULES.includes(seg) ? seg : 'overview';
    return { view: 'dashboard', module: mod };
  }
  return { view: 'landing', module: 'overview' };
}

function loadSettings(): AegisSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_AEGIS_SETTINGS;
    return { ...DEFAULT_AEGIS_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_AEGIS_SETTINGS;
  }
}

function playAlertChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  } catch {
    // Ignore browser audio autoplay blocks
  }
}

const ModuleLoadingFallback: React.FC = () => (
  <div className="space-y-4">
    <SkeletonBlock className="h-24 w-full rounded-2xl" />
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      <SkeletonBlock className="h-28 rounded-2xl" />
      <SkeletonBlock className="h-28 rounded-2xl" />
      <SkeletonBlock className="h-28 rounded-2xl" />
      <SkeletonBlock className="h-28 rounded-2xl" />
    </div>
    <SkeletonBlock className="h-[460px] w-full rounded-2xl" />
  </div>
);

export const App: React.FC = () => {
  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [settings, setSettings] = useState<AegisSettings>(() => loadSettings());

  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>(initialRoute.view);
  const [activeModule, setActiveModule] = useState<DashboardModule>(initialRoute.module);
  const [theater, setTheater] = useState<TheaterMode>(settings.defaultTheater);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // Global Backend API State (preserved intact)
  const [globalIncidents, setGlobalIncidents] = useState<DisasterIncident[]>(MOCK_INCIDENTS);
  const [globalResources, setGlobalResources] = useState<EmergencyResource[]>(MOCK_RESOURCES);
  const [globalAlerts, setGlobalAlerts] = useState<EmergencyAlert[]>(MOCK_ALERTS);
  const [globalRisks, setGlobalRisks] = useState<RegionalRiskMetric[]>(MOCK_REGIONAL_RISKS);
  const [globalStats, setGlobalStats] = useState<DashboardStats>(MOCK_STATS);
  const [telemetryStatus, setTelemetryStatus] = useState<TelemetryStatusPayload | undefined>(
    undefined
  );
  const [apiSource, setApiSource] = useState<string>('Connecting to API...');
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Prayagraj Operational State
  const [prayagrajAlerts, setPrayagrajAlerts] = useState<EmergencyAlert[]>(PRAYAGRAJ_DEMO_ALERTS);
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>(PRAYAGRAJ_RESCUE_TEAMS);
  const [sosReports, setSosReports] = useState<CitizenSosReport[]>(PRAYAGRAJ_DEMO_SOS_REPORTS);
  const [damageRecords, setDamageRecords] = useState<DamageRecord[]>(PRAYAGRAJ_DAMAGE_RECORDS);
  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>(PRAYAGRAJ_INITIAL_ACTIVITY);

  const [selectedIncident, setSelectedIncident] = useState<DisasterIncident | null>(
    PRAYAGRAJ_DEMO_INCIDENTS[0]
  );
  const [modalIncident, setModalIncident] = useState<DisasterIncident | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isLiveBackend =
    apiSource !== 'Offline Demo Mode' &&
    apiSource !== 'Offline Mock Mode' &&
    apiSource !== 'Connecting to API...';

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  const appendActivity = useCallback(
    (
      message: string,
      sector: string,
      category: ActivityFeedItem['category'] = 'telemetry',
      origin: ActivityFeedItem['origin'] = 'demo-scenario'
    ) => {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setActivityFeed((prev) => [
        {
          id: `ACT-${Date.now()}`,
          timestamp: now,
          category,
          message,
          sector,
          origin,
        },
        ...prev.slice(0, 24),
      ]);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setViewMode(parsed.view);
      setActiveModule(parsed.module);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToDashboard = useCallback((mod: DashboardModule = 'overview') => {
    setViewMode('dashboard');
    setActiveModule(mod);
    window.location.hash = `#/dashboard/${mod}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToLanding = useCallback(() => {
    setViewMode('landing');
    window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectModule = useCallback((mod: DashboardModule) => {
    setActiveModule(mod);
    window.location.hash = `#/dashboard/${mod}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Backend Synchronization
  const syncWithBackend = useCallback(
    async (notifyUser: boolean, forceExternalSync = false) => {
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
            // Continue to command data fetch
          }
        }

        const payload = await fetchCommandCenterData();
        if (payload.incidents.length > 0) setGlobalIncidents(payload.incidents);
        if (payload.resources.length > 0) setGlobalResources(payload.resources);
        if (payload.alerts.length > 0) setGlobalAlerts(payload.alerts);
        if (payload.risks.length > 0) setGlobalRisks(payload.risks);
        if (payload.stats) setGlobalStats(payload.stats);
        if (payload.reports.length > 0) {
          setSosReports((prev) => {
            const existingDemo = prev.filter((r) => r.isDemoScenario);
            const apiIds = new Set(payload.reports.map((r) => r.id));
            return [...payload.reports, ...existingDemo.filter((d) => !apiIds.has(d.id))];
          });
        }
        setTelemetryStatus(payload.telemetry);
        setApiSource(`API LIVE (${payload.dbEngine})`);

        if (notifyUser) {
          showToast(`Synchronized with AEGIS Backend (${payload.dbEngine}).${syncNote}`);
          appendActivity(
            `Synchronized backend telemetry (${payload.dbEngine}).`,
            'System Mesh',
            'telemetry',
            'live-api'
          );
        }
      } catch {
        setApiSource('Offline Demo Mode');
        setTelemetryStatus(undefined);
        setGlobalStats((prev) => ({
          ...prev,
          lastSync: new Date().toISOString(),
        }));
        if (notifyUser) {
          showToast('Backend API offline — displaying local Prayagraj & mock datasets.');
        }
      } finally {
        setIsRefreshing(false);
        setIsLiveSyncing(false);
        setIsInitialLoading(false);
      }
    },
    [showToast, appendActivity]
  );

  useEffect(() => {
    syncWithBackend(false);
  }, [syncWithBackend]);

  // Auto-refresh interval from user settings
  useEffect(() => {
    if (!settings.autoRefreshSeconds || viewMode !== 'dashboard') return;
    const timer = setInterval(() => {
      syncWithBackend(false);
    }, settings.autoRefreshSeconds * 1000);
    return () => clearInterval(timer);
  }, [settings.autoRefreshSeconds, viewMode, syncWithBackend]);

  // Active Theater Merged View
  const activeIncidents = useMemo(() => {
    if (theater === 'prayagraj') {
      const indiaLive = globalIncidents.filter(
        (i) => i.location?.country?.toLowerCase() === 'india' && !i.isDemoScenario
      );
      return [...PRAYAGRAJ_DEMO_INCIDENTS, ...indiaLive];
    }
    return globalIncidents;
  }, [theater, globalIncidents]);

  const activeResources = useMemo(
    () => (theater === 'prayagraj' ? PRAYAGRAJ_DEMO_RESOURCES : globalResources),
    [theater, globalResources]
  );

  const activeAlerts = useMemo(() => {
    if (theater === 'prayagraj') {
      const seenIds = new Set(prayagrajAlerts.map((a) => a.id));
      const extraGlobal = globalAlerts.find((a) => a.active !== false && !seenIds.has(a.id));
      return extraGlobal ? [...prayagrajAlerts, extraGlobal] : prayagrajAlerts;
    }
    return globalAlerts;
  }, [theater, prayagrajAlerts, globalAlerts]);

  const activeRisks = useMemo(
    () => (theater === 'prayagraj' ? [...PRAYAGRAJ_DEMO_RISKS, ...globalRisks] : globalRisks),
    [theater, globalRisks]
  );

  const activeStats = useMemo<DashboardStats>(() => {
    if (theater === 'prayagraj') {
      return {
        activeDisasters: activeIncidents.length,
        criticalZones: activeIncidents.filter((i) => i.severity === 'critical').length,
        atRiskPopulation: activeIncidents.reduce(
          (sum, i) => sum + (i.impact?.affectedPopulation || 0),
          0
        ),
        evacuatedCount: activeIncidents.reduce(
          (sum, i) => sum + (i.impact?.displacedCount || 0),
          0
        ),
        sheltersOpen: activeResources.filter((r) => r.status !== 'full').length,
        emergencyUnitsDeployed: rescueTeams.reduce((sum, t) => sum + t.personnelCount, 0),
        systemReadinessPercent: 94.6,
        lastSync: globalStats.lastSync,
      };
    }
    return globalStats;
  }, [theater, activeIncidents, activeResources, rescueTeams, globalStats]);

  // Keep selectedIncident aligned when theater swaps
  useEffect(() => {
    if (activeIncidents.length === 0) return;
    setSelectedIncident((prev) =>
      prev && activeIncidents.some((i) => i.id === prev.id) ? prev : activeIncidents[0]
    );
  }, [theater, activeIncidents]);

  const handleDispatchBroadcast = async (
    payload:
      | DisasterIncident
      | {
          headline: string;
          severity: EmergencyAlert['severity'];
          targetArea: string;
          disasterType: DisasterType;
          instructions: string[];
          issuedBy: string;
        }
  ) => {
    const alertPayload =
      'id' in payload
        ? {
            headline: `URGENT EOC DISPATCH: ${payload.title}`,
            severity: (payload.severity === 'critical'
              ? 'critical'
              : 'warning') as EmergencyAlert['severity'],
            targetArea: `${payload.location.name}, ${payload.location.country}`,
            disasterType: payload.type,
            instructions:
              (payload.recommendations || []).length > 0
                ? payload.recommendations.slice(0, 3)
                : ['Follow local civil defense directives and proceed to nearest safe shelter.'],
            issuedBy: settings.commandUnit,
          }
        : payload;

    if (settings.alertSoundEnabled) {
      playAlertChime();
    }

    try {
      const created = await createEmergencyBroadcast(alertPayload);
      setGlobalAlerts((prev) => [created, ...prev]);
      setPrayagrajAlerts((prev) => [created, ...prev]);
      showToast(`Emergency broadcast transmitted for ${alertPayload.targetArea}.`);
      appendActivity(
        `Broadcast issued: ${alertPayload.headline}`,
        alertPayload.targetArea,
        'alert',
        'live-api'
      );
    } catch {
      const localAlert: EmergencyAlert = {
        id: `LOCAL-ALT-${Date.now()}`,
        ...alertPayload,
        broadcastTime: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        active: true,
        isDemoScenario: true,
      };
      setPrayagrajAlerts((prev) => [localAlert, ...prev]);
      setGlobalAlerts((prev) => [localAlert, ...prev]);
      showToast(`Local broadcast queued for ${alertPayload.targetArea} (offline queue).`);
      appendActivity(
        `Local broadcast queued: ${alertPayload.headline}`,
        alertPayload.targetArea,
        'alert',
        'demo-scenario'
      );
    }
  };

  const handleDismissAlert = async (id: string) => {
    const target = [...prayagrajAlerts, ...globalAlerts].find((a) => a.id === id);
    setPrayagrajAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: false } : a)));
    setGlobalAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: false } : a)));
    if (target && !target.isDemoScenario && !id.startsWith('LOCAL-ALT-')) {
      try {
        await dismissEmergencyAlert(id);
      } catch {
        // Local state already dismissed cleanly
      }
    }
    showToast('Alert bulletin dismissed.');
  };

  const handleUpdateRescueTeam = (
    teamId: string,
    status: RescueTeam['status'],
    assignedSector: string,
    assignedIncidentId?: string,
    responseProgress?: number
  ) => {
    const matchedIncident = assignedIncidentId
      ? activeIncidents.find((i) => i.id === assignedIncidentId)
      : undefined;

    setRescueTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              status,
              assignedSector,
              assignedIncidentId: assignedIncidentId ?? t.assignedIncidentId,
              assignedIncidentTitle: matchedIncident?.title ?? t.assignedIncidentTitle,
              responseProgress:
                typeof responseProgress === 'number' ? responseProgress : t.responseProgress,
              lastCheckIn: 'Just now',
            }
          : t
      )
    );
    const team = rescueTeams.find((t) => t.id === teamId);
    showToast(
      `Updated ${team?.callsign || teamId} -> ${status.toUpperCase()} (${assignedSector}).`
    );
    appendActivity(
      `${team?.callsign || teamId} reassigned to ${assignedSector} [${status.replace('_', ' ')}].`,
      assignedSector,
      'rescue',
      'demo-scenario'
    );
  };

  const handleCreateSos = async (payload: {
    title: string;
    incidentType: DisasterType | 'other';
    description: string;
    location: {
      name: string;
      address?: string;
      coordinates: [number, number];
    };
    urgency: CitizenSosReport['urgency'];
    reporterName?: string;
    reporterContact?: string;
  }) => {
    if (settings.alertSoundEnabled && payload.urgency === 'critical') {
      playAlertChime();
    }

    try {
      const created = await createCitizenReport(payload);
      setSosReports((prev) => [created, ...prev]);
      showToast(`Citizen SOS submitted to /api/reports (${created.location.name}).`);
      appendActivity(
        `New SOS logged: ${created.title}`,
        created.location.name,
        'sos',
        'live-api'
      );
    } catch {
      const localSos: CitizenSosReport = {
        id: `LOCAL-SOS-${Date.now()}`,
        ...payload,
        status: 'unverified',
        reportedAt: new Date().toISOString(),
        isDemoScenario: true,
      };
      setSosReports((prev) => [localSos, ...prev]);
      showToast(`Citizen SOS queued locally for ${payload.location.name}.`);
      appendActivity(
        `Local SOS queued: ${payload.title}`,
        payload.location.name,
        'sos',
        'demo-scenario'
      );
    }
  };

  const handleUpdateSosStatus = async (id: string, status: CitizenSosReport['status']) => {
    const target = sosReports.find((r) => r.id === id);
    setSosReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (target?.isDemoScenario || id.startsWith('LOCAL-SOS-')) {
      showToast(`Demo SOS ${id} marked ${status.toUpperCase()}.`);
      appendActivity(`SOS ${id} status updated to ${status}.`, 'Triage Desk', 'sos', 'demo-scenario');
      return;
    }
    try {
      await updateCitizenReportStatus(id, status, settings.operatorName);
      showToast(`SOS ${id} marked ${status.toUpperCase()} via API.`);
      appendActivity(`SOS ${id} status updated to ${status}.`, 'Triage Desk', 'sos', 'live-api');
    } catch {
      showToast(`SOS ${id} marked ${status.toUpperCase()} locally.`);
      appendActivity(`SOS ${id} status updated to ${status}.`, 'Triage Desk', 'sos', 'demo-scenario');
    }
  };

  const handleUpdateDamageStatus = (
    id: string,
    inspectionStatus: DamageRecord['inspectionStatus']
  ) => {
    const asset = damageRecords.find((d) => d.id === id);
    setDamageRecords((prev) =>
      prev.map((d) => (d.id === id ? { ...d, inspectionStatus } : d))
    );
    const label = inspectionStatus.replace('_', ' ');
    showToast(`Infrastructure asset ${id} marked ${label}.`);
    appendActivity(
      `${asset?.assetName || id} status updated to ${label}.`,
      asset?.sector || 'Infrastructure Triage',
      'telemetry',
      'demo-scenario'
    );
  };

  const handleSaveSettings = (next: AegisSettings) => {
    setSettings(next);
    setTheater(next.defaultTheater);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    showToast('AEGIS settings saved.');
  };

  return (
    <MotionConfig reducedMotion="user">
      {viewMode === 'landing' ? (
        <LandingPage onOpenDashboard={navigateToDashboard} />
      ) : (
        <div className="flex min-h-screen bg-[#070B0A] text-[#F5F8F6] font-sans overflow-x-hidden">
          <Sidebar
            activeModule={activeModule}
            onSelectModule={handleSelectModule}
            collapsed={sidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onReturnToLanding={navigateToLanding}
            onOpenAiAssistant={() => setAiModalOpen(true)}
            activeIncidentsCount={activeIncidents.length}
            pendingSosCount={sosReports.filter((s) => s.status === 'unverified').length}
            activeAlertsCount={activeAlerts.filter((a) => a.active !== false).length}
            theater={theater}
            onTheaterChange={setTheater}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <Header
              activeModule={activeModule}
              theater={theater}
              onTheaterChange={setTheater}
              sidebarCollapsed={sidebarCollapsed}
              onToggleSidebarCollapse={() => setSidebarCollapsed((c) => !c)}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onRefresh={() => syncWithBackend(true, false)}
              isRefreshing={isRefreshing}
              isLiveBackend={isLiveBackend}
              soundEnabled={settings.alertSoundEnabled}
              onToggleSound={() =>
                handleSaveSettings({
                  ...settings,
                  alertSoundEnabled: !settings.alertSoundEnabled,
                })
              }
              onOpenAiAssistant={() => setAiModalOpen(true)}
              alerts={activeAlerts}
              risks={activeRisks}
              sosReports={sosReports}
              activityFeed={activityFeed}
              incidents={activeIncidents}
              resources={activeResources}
              readNotificationIds={readNotificationIds}
              onMarkNotificationRead={(id) =>
                setReadNotificationIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
              }
              onMarkAllNotificationsRead={(ids) =>
                setReadNotificationIds((prev) => Array.from(new Set([...prev, ...ids])))
              }
              onSelectIncidentFromSearch={(inc) => {
                setSelectedIncident(inc);
                setModalIncident(inc);
                handleSelectModule('overview');
              }}
              onNavigateModule={handleSelectModule}
            />

            {/* Sliding Toast Notification */}
            <AnimatePresence>
              {toastMessage && (
                <motion.div
                  variants={toastVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  role="status"
                  className="fixed top-20 right-4 z-[1250] overflow-hidden flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#10251D]/95 backdrop-blur-md border border-[#5ED29C]/45 text-[#F5F8F6] text-xs font-mono shadow-[0_18px_40px_-14px_rgba(83,217,208,0.35)] max-w-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#53D9D0] shrink-0" />
                  <span className="flex-1">{toastMessage}</span>
                  <button
                    type="button"
                    onClick={() => setToastMessage(null)}
                    aria-label="Dismiss notification"
                    className="text-[#9AA9A2] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]" />
                </motion.div>
              )}
            </AnimatePresence>

            <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1640px] w-full mx-auto">
              {isInitialLoading ? (
                <ModuleLoadingFallback />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModule}
                    variants={viewTransitionVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <Suspense fallback={<ModuleLoadingFallback />}>
                      {activeModule === 'overview' && (
                        <OverviewModule
                          theater={theater}
                          incidents={activeIncidents}
                          resources={activeResources}
                          alerts={activeAlerts}
                          risks={activeRisks}
                          stats={activeStats}
                          telemetry={telemetryStatus}
                          isLiveBackend={isLiveBackend}
                          isLiveSyncing={isLiveSyncing}
                          onForceLiveSync={() => syncWithBackend(true, true)}
                          selectedIncident={selectedIncident}
                          onSelectIncident={setSelectedIncident}
                          onOpenIncidentModal={setModalIncident}
                          onDismissAlert={handleDismissAlert}
                          floodZones={PRAYAGRAJ_FLOOD_ZONES}
                          evacuationRoutes={PRAYAGRAJ_EVACUATION_ROUTES}
                          rescueTeams={rescueTeams}
                          sosReports={sosReports}
                          activityFeed={activityFeed}
                          onNavigateModule={handleSelectModule}
                          onOpenAiAssistant={() => setAiModalOpen(true)}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'live_map' && (
                        <LiveMapModule
                          theater={theater}
                          onTheaterChange={setTheater}
                          incidents={activeIncidents}
                          resources={activeResources}
                          selectedIncident={selectedIncident}
                          onSelectIncident={setSelectedIncident}
                          onOpenIncidentModal={setModalIncident}
                          floodZones={PRAYAGRAJ_FLOOD_ZONES}
                          evacuationRoutes={PRAYAGRAJ_EVACUATION_ROUTES}
                          rescueTeams={rescueTeams}
                          sosReports={sosReports}
                        />
                      )}

                      {activeModule === 'risk' && (
                        <RiskMatrixView
                          risks={activeRisks}
                          waterGauges={PRAYAGRAJ_WATER_GAUGES}
                          alerts={activeAlerts}
                          onCreateBroadcast={handleDispatchBroadcast}
                          onDismissAlert={handleDismissAlert}
                          units={settings.units}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'digital_twin' && (
                        <DigitalTwinModule
                          incidents={PRAYAGRAJ_DEMO_INCIDENTS}
                          resources={PRAYAGRAJ_DEMO_RESOURCES}
                          floodZones={PRAYAGRAJ_FLOOD_ZONES}
                          evacuationRoutes={PRAYAGRAJ_EVACUATION_ROUTES}
                          onLogActivity={(msg, sec) =>
                            appendActivity(msg, sec, 'simulation', 'simulation')
                          }
                          units={settings.units}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'evacuation' && (
                        <EvacuationModule
                          incidents={activeIncidents}
                          resources={activeResources}
                          routes={PRAYAGRAJ_EVACUATION_ROUTES}
                          blockedRoads={PRAYAGRAJ_BLOCKED_ROADS}
                          onNotify={showToast}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'rescue' && (
                        <RescueOperationsModule
                          teams={rescueTeams}
                          incidents={activeIncidents}
                          onUpdateTeam={handleUpdateRescueTeam}
                          onViewMap={() => handleSelectModule('live_map')}
                        />
                      )}

                      {activeModule === 'sos' && (
                        <CitizenSosModule
                          reports={sosReports}
                          isLiveBackend={isLiveBackend}
                          onCreateSos={handleCreateSos}
                          onUpdateStatus={handleUpdateSosStatus}
                          onLocateOnMap={() => handleSelectModule('live_map')}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'damage' && (
                        <DamageAssessmentModule
                          records={damageRecords}
                          onUpdateStatus={handleUpdateDamageStatus}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'analytics' && (
                        <AnalyticsModule
                          incidents={activeIncidents}
                          resources={activeResources}
                          waterGauges={PRAYAGRAJ_WATER_GAUGES}
                          stats={activeStats}
                          onNotify={showToast}
                          showDemoBadges={settings.showDemoBadges}
                        />
                      )}

                      {activeModule === 'settings' && (
                        <SettingsModule settings={settings} onSaveSettings={handleSaveSettings} />
                      )}
                    </Suspense>
                  </motion.div>
                </AnimatePresence>
              )}
            </main>

            <StatusBar
              lastSync={activeStats.lastSync}
              apiSource={apiSource}
              theater={theater}
            />
          </div>

          <AnimatePresence>
            {modalIncident && (
              <IncidentDetailModal
                incident={modalIncident}
                onClose={() => setModalIncident(null)}
                onDispatchBroadcast={handleDispatchBroadcast}
                units={settings.units}
                showDemoBadges={settings.showDemoBadges}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {aiModalOpen && <AiIntelligencePreview onClose={() => setAiModalOpen(false)} />}
          </AnimatePresence>
        </div>
      )}
    </MotionConfig>
  );
};

export default App;
