import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BrainCircuit,
  Clock,
  Globe2,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActivityFeedItem,
  DashboardModule,
  DisasterIncident,
  EmergencyAlert,
  EmergencyResource,
  TheaterMode,
} from '../../types/disaster';
import { MODULE_TITLES } from './Sidebar';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface HeaderProps {
  activeModule: DashboardModule;
  theater: TheaterMode;
  onTheaterChange: (theater: TheaterMode) => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isLiveBackend: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAiAssistant: () => void;
  alerts: EmergencyAlert[];
  activityFeed: ActivityFeedItem[];
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  onSelectIncidentFromSearch: (incident: DisasterIncident) => void;
  onNavigateModule: (mod: DashboardModule) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  theater,
  onTheaterChange,
  sidebarCollapsed,
  onToggleSidebarCollapse,
  onOpenMobileMenu,
  onRefresh,
  isRefreshing,
  isLiveBackend,
  soundEnabled,
  onToggleSound,
  onOpenAiAssistant,
  alerts,
  activityFeed,
  incidents,
  resources,
  onSelectIncidentFromSearch,
  onNavigateModule,
}) => {
  const [currentUtc, setCurrentUtc] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentUtc(now.toUTCString().slice(17, 25) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { incidents: [], resources: [] };
    return {
      incidents: incidents
        .filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.location.name.toLowerCase().includes(q) ||
            i.type.toLowerCase().includes(q)
        )
        .slice(0, 4),
      resources: resources
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.location.name.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, incidents, resources]);

  const activeAlerts = useMemo(() => alerts.filter((a) => a.active !== false), [alerts]);
  const activeAlertsCount = activeAlerts.length;

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#070B0A]/92 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Drawer, Sidebar Collapse & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open operations menu"
          className="lg:hidden p-2 rounded-xl bg-[#0D1412] border border-white/10 text-white/85 hover:text-[#5ED29C] hover:border-[#5ED29C]/40 transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebarCollapse}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex p-2 rounded-xl bg-[#0D1412] border border-white/10 text-white/75 hover:text-[#5ED29C] hover:border-[#5ED29C]/45 transition-colors cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline eyebrow-label text-white/55">
            AEGIS
          </span>
          <span className="hidden sm:inline text-white/25">/</span>
          <span className="text-sm sm:text-[15px] font-bold tracking-tight text-[#F4F7F5] truncate">
            {MODULE_TITLES[activeModule]}
          </span>
        </div>
      </div>

      {/* Center: Global Search + Theater Switcher */}
      <div className="flex items-center gap-2.5 flex-1 max-w-xl justify-end md:justify-center">
        {/* Global Search */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-xs hidden sm:block">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search sectors, incidents, shelters..."
            aria-label="Search command center"
            className="aegis-input w-full pl-9 pr-8 py-2"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <AnimatePresence>
            {searchOpen && searchQuery.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 3 }}
                transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
                className="aegis-card absolute top-full mt-2 inset-x-0 shadow-2xl overflow-hidden z-50"
              >
                {searchResults.incidents.length === 0 && searchResults.resources.length === 0 ? (
                  <div className="p-4 text-xs text-white/60 text-center">
                    No matching incidents or safe zones found.
                  </div>
                ) : (
                  <div className="p-1.5 space-y-1 max-h-72 overflow-y-auto">
                    {searchResults.incidents.map((inc) => (
                      <button
                        key={inc.id}
                        type="button"
                        onClick={() => {
                          onSelectIncidentFromSearch(inc);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#121C18] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F4F7F5] truncate">
                            {inc.title}
                          </div>
                          <div className="text-[11px] text-white/60 truncate">
                            {inc.location.name} • {inc.severity.toUpperCase()}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#5ED29C] shrink-0">
                          {inc.threatScore}/100
                        </span>
                      </button>
                    ))}
                    {searchResults.resources.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          onNavigateModule('evacuation');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#121C18] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F4F7F5] truncate">
                            {res.name}
                          </div>
                          <div className="text-[11px] text-white/60 truncate">
                            {res.category.replace('_', ' ')} • {res.location.name}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-white/70 shrink-0">
                          {res.capacity.current}/{res.capacity.max}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theater Switcher */}
        <div
          role="group"
          aria-label="Operational theater"
          className="hidden md:flex items-center p-1 rounded-xl bg-[#0D1412] border border-white/10 text-xs"
        >
          <button
            type="button"
            onClick={() => onTheaterChange('prayagraj')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-jakarta font-semibold transition-colors cursor-pointer ${
              theater === 'prayagraj'
                ? 'bg-[#121C18] text-[#5ED29C] border border-[#5ED29C]/35'
                : 'text-white/65 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Prayagraj</span>
          </button>
          <button
            type="button"
            onClick={() => onTheaterChange('global')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-jakarta font-semibold transition-colors cursor-pointer ${
              theater === 'global'
                ? 'bg-[#121C18] text-[#5ED29C] border border-[#5ED29C]/35'
                : 'text-white/65 hover:text-white'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>Global Feed</span>
          </button>
        </div>
      </div>

      {/* Right Controls: Status, Notifications, AI, Sync */}
      <div className="flex items-center gap-2">
        {/* Zulu Clock */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D1412] border border-white/10 font-mono text-[11px] text-white/80 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#5ED29C]" />
          <span>{currentUtc || '00:00:00 UTC'}</span>
        </div>

        {/* Backend Status Badge */}
        <div
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border font-mono text-[10px] font-bold tracking-wider ${
            isLiveBackend
              ? 'bg-[#121C18] border-[#5ED29C]/35 text-[#5ED29C]'
              : 'bg-amber-950/35 border-amber-500/35 text-amber-300'
          }`}
          title={
            isLiveBackend
              ? 'Connected to AEGIS Command Server API'
              : 'Backend offline — running local Prayagraj & mock datasets'
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isLiveBackend ? 'bg-[#5ED29C]' : 'bg-amber-400'
            }`}
          />
          <span>{isLiveBackend ? 'API CONNECTED' : 'DEMO / OFFLINE'}</span>
        </div>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute alert audio' : 'Enable alert audio'}
          aria-label="Toggle alert audio"
          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
            soundEnabled
              ? 'bg-[#121C18] border-[#5ED29C]/40 text-[#5ED29C]'
              : 'bg-[#0D1412] border-white/10 text-white/65 hover:text-white'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((v) => !v)}
            aria-label="Open notifications"
            className="relative p-2 rounded-xl bg-[#0D1412] border border-white/10 text-white/80 hover:text-[#5ED29C] hover:border-[#5ED29C]/45 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {activeAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                {activeAlertsCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 3 }}
                transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
                className="aegis-card absolute right-0 mt-2 w-80 max-w-[90vw] shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <span className="eyebrow-label text-[#F4F7F5]">
                    Alerts &amp; Activity ({activeAlertsCount})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      onNavigateModule('risk');
                    }}
                    className="text-[11px] font-jakarta font-semibold text-[#5ED29C] hover:text-[#80E8B5] cursor-pointer"
                  >
                    View Risk Intel
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.07]">
                  {activeAlerts.length === 0 && activityFeed.length === 0 ? (
                    <div className="p-4 text-xs text-white/60 text-center">
                      No active bulletins or recent events.
                    </div>
                  ) : (
                    <>
                      {activeAlerts.slice(0, 3).map((alt) => (
                        <div key={alt.id} className="p-3.5 hover:bg-[#121C18]/80 transition-colors">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span
                              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                                alt.severity === 'critical'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {alt.severity}
                            </span>
                            <span className="text-[10px] font-mono text-white/55">
                              {alt.isDemoScenario ? 'DEMO' : 'API'}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#F4F7F5] leading-snug">
                            {alt.headline}
                          </p>
                          <p className="text-[11px] text-white/60 mt-1">{alt.targetArea}</p>
                        </div>
                      ))}
                      {activityFeed.slice(0, 2).map((act) => (
                        <div key={act.id} className="p-3.5 bg-[#090F0D]">
                          <div className="text-[10px] font-mono text-[#5ED29C] mb-0.5">
                            {act.timestamp} • {act.sector}
                          </div>
                          <p className="text-xs text-white/80">{act.message}</p>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* AI Copilot Quick Button */}
        <button
          type="button"
          onClick={onOpenAiAssistant}
          title="Open AI Decision Copilot"
          className="aegis-btn-secondary hidden sm:inline-flex px-3 py-2 rounded-xl border-[#5ED29C]/30 text-[#5ED29C] text-xs cursor-pointer"
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span className="hidden xl:inline text-xs font-semibold">AI Copilot</span>
        </button>

        {/* Sync Feed Button */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="aegis-btn-primary px-3.5 py-2 rounded-xl text-[11px] cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isRefreshing ? 'Syncing' : 'Sync'}</span>
        </button>
      </div>
    </header>
  );
};
