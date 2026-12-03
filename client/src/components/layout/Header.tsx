import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertOctagon,
  Bell,
  BrainCircuit,
  CheckCheck,
  Clock,
  Globe2,
  LifeBuoy,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  RefreshCw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActivityFeedItem,
  AegisNotification,
  CitizenSosReport,
  DashboardModule,
  DisasterIncident,
  EmergencyAlert,
  EmergencyResource,
  RegionalRiskMetric,
  TheaterMode,
} from '../../types/disaster';
import { MODULE_TITLES } from './Sidebar';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { AegisBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisTabs } from '../common/AegisTabs';
import { AegisTooltip } from '../common/AegisTooltip';
import { AegisEmptyState } from '../common/AegisEmptyState';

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
  risks?: RegionalRiskMetric[];
  sosReports?: CitizenSosReport[];
  activityFeed: ActivityFeedItem[];
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  readNotificationIds: string[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: (ids: string[]) => void;
  onSelectIncidentFromSearch: (incident: DisasterIncident) => void;
  onNavigateModule: (mod: DashboardModule) => void;
}

type NotificationFilter = 'all' | 'alert' | 'risk' | 'sos' | 'rescue';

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
  risks = [],
  sosReports = [],
  activityFeed,
  incidents,
  resources,
  readNotificationIds,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onSelectIncidentFromSearch,
  onNavigateModule,
}) => {
  const [currentUtc, setCurrentUtc] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<NotificationFilter>('all');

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
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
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

  const notifications = useMemo<AegisNotification[]>(() => {
    const list: AegisNotification[] = [];

    alerts
      .filter((a) => a.active !== false)
      .slice(0, 4)
      .forEach((alt) => {
        list.push({
          id: `notif-alert-${alt.id}`,
          category: 'alert',
          title: alt.headline,
          detail: alt.targetArea,
          timestamp: new Date(alt.broadcastTime).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          severity: alt.severity === 'critical' ? 'critical' : 'warning',
          targetModule: 'risk',
          originLabel: alt.isDemoScenario ? 'DEMO' : 'LIVE API',
        });
      });

    sosReports
      .filter((s) => s.status === 'unverified' || s.urgency === 'critical')
      .slice(0, 3)
      .forEach((sos) => {
        list.push({
          id: `notif-sos-${sos.id}`,
          category: 'sos',
          title: `SOS: ${sos.title}`,
          detail: `${sos.location.name} • ${sos.status.toUpperCase()}`,
          timestamp: new Date(sos.reportedAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          severity: sos.urgency === 'critical' ? 'critical' : 'warning',
          targetModule: 'sos',
          originLabel: sos.isDemoScenario ? 'DEMO' : 'API',
        });
      });

    risks
      .filter((r) => r.compositeRiskScore >= 80 || r.trend === 'increasing')
      .slice(0, 2)
      .forEach((r) => {
        list.push({
          id: `notif-risk-${r.id}`,
          category: 'risk',
          title: `Risk Index ${r.compositeRiskScore}/100: ${r.region}`,
          detail: `${r.category} • Trend ${r.trend}`,
          timestamp: 'LIVE',
          severity: r.compositeRiskScore >= 85 ? 'critical' : 'warning',
          targetModule: 'risk',
          originLabel: 'RISK',
        });
      });

    activityFeed
      .filter((act) => act.category === 'rescue' || act.category === 'evacuation')
      .slice(0, 3)
      .forEach((act) => {
        list.push({
          id: `notif-rescue-${act.id}`,
          category: 'rescue',
          title: act.message,
          detail: act.sector,
          timestamp: act.timestamp,
          severity: 'info',
          targetModule: 'rescue',
          originLabel: 'OPS',
        });
      });

    return list;
  }, [alerts, sosReports, risks, activityFeed]);

  const readSet = useMemo(() => new Set(readNotificationIds), [readNotificationIds]);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !readSet.has(n.id)).length,
    [notifications, readSet]
  );

  const filteredNotifications = useMemo(() => {
    if (notifFilter === 'all') return notifications;
    return notifications.filter((n) => n.category === notifFilter);
  }, [notifications, notifFilter]);

  const categoryIcon = (cat: AegisNotification['category']) => {
    switch (cat) {
      case 'alert':
        return <Radio className="w-3.5 h-3.5 text-rose-300" />;
      case 'sos':
        return <AlertOctagon className="w-3.5 h-3.5 text-orange-300" />;
      case 'risk':
        return <Activity className="w-3.5 h-3.5 text-[#53D9D0]" />;
      case 'rescue':
        return <LifeBuoy className="w-3.5 h-3.5 text-[#5ED29C]" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#070B0A]/92 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Drawer, Sidebar Collapse & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open operations menu"
          className="lg:hidden p-2 rounded-xl bg-[#0D1412] border border-white/10 text-[#F5F8F6]/85 hover:text-[#5ED29C] hover:border-[#5ED29C]/40 transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <AegisTooltip content={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}>
          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex p-2 rounded-xl bg-[#0D1412] border border-white/10 text-[#9AA9A2] hover:text-[#5ED29C] hover:border-[#5ED29C]/45 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </AegisTooltip>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline eyebrow-label text-[#9AA9A2]">AEGIS</span>
          <span className="hidden sm:inline text-white/20">/</span>
          <span className="font-display text-sm sm:text-[15px] font-semibold tracking-tight text-[#F5F8F6] truncate">
            {MODULE_TITLES[activeModule]}
          </span>
        </div>
      </div>

      {/* Center: Global Search + Theater Switcher */}
      <div className="flex items-center gap-2.5 flex-1 max-w-xl justify-end md:justify-center">
        <div ref={searchBoxRef} className="relative flex-1 max-w-xs hidden sm:block">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9AA9A2] hover:text-white cursor-pointer"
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
                  <div className="p-4 text-xs text-[#9AA9A2] text-center">
                    No matching incidents or shelters found.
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
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#10251D] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F5F8F6] truncate">
                            {inc.title}
                          </div>
                          <div className="text-[11px] text-[#9AA9A2] truncate">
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
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#10251D] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F5F8F6] truncate">
                            {res.name}
                          </div>
                          <div className="text-[11px] text-[#9AA9A2] truncate">
                            {res.category.replace('_', ' ')} • {res.location.name}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-[#9AF0C5] shrink-0">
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
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-sans font-medium transition-colors cursor-pointer ${
              theater === 'prayagraj'
                ? 'bg-[#10251D] text-[#9AF0C5] border border-[#5ED29C]/40 font-semibold'
                : 'text-[#9AA9A2] hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Prayagraj</span>
          </button>
          <button
            type="button"
            onClick={() => onTheaterChange('global')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-sans font-medium transition-colors cursor-pointer ${
              theater === 'global'
                ? 'bg-[#10251D] text-[#53D9D0] border border-[#53D9D0]/40 font-semibold'
                : 'text-[#9AA9A2] hover:text-white'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>Global Feed</span>
          </button>
        </div>
      </div>

      {/* Right Controls: UTC Clock, Status, Audio, Notifications, AI, Sync */}
      <div className="flex items-center gap-2">
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D1412] border border-white/10 font-mono text-[11px] text-[#F5F8F6]/85 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#53D9D0]" />
          <span>{currentUtc || '00:00:00 UTC'}</span>
        </div>

        <AegisBadge
          tone={isLiveBackend ? 'accent' : 'warning'}
          dot
          className="hidden md:inline-flex"
        >
          {isLiveBackend ? 'API Live' : 'Demo Mode'}
        </AegisBadge>

        <AegisTooltip content={soundEnabled ? 'Mute alert audio' : 'Enable alert audio'}>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle alert audio"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-[#10251D] border-[#5ED29C]/40 text-[#5ED29C]'
                : 'bg-[#0D1412] border-white/10 text-[#9AA9A2] hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </AegisTooltip>

        {/* Interactive Notification Center */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((v) => !v)}
            aria-label="Open notification center"
            aria-expanded={notificationsOpen}
            className={`relative p-2 rounded-xl border transition-colors cursor-pointer ${
              notificationsOpen
                ? 'bg-[#10251D] border-[#53D9D0]/50 text-[#53D9D0]'
                : 'bg-[#0D1412] border-white/10 text-[#F5F8F6]/85 hover:text-[#5ED29C] hover:border-[#5ED29C]/45'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums shadow">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
                className="aegis-card aegis-card-featured absolute right-0 mt-2 w-[340px] sm:w-[390px] max-w-[92vw] shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#080D0B]">
                  <div className="flex items-center gap-2">
                    <span className="eyebrow-label text-[#F5F8F6]">Notifications</span>
                    <AegisBadge tone="accent" pill={false}>
                      {unreadCount} NEW
                    </AegisBadge>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onMarkAllNotificationsRead(notifications.map((n) => n.id))}
                      className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-[#53D9D0] hover:text-[#9AF0C5] cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="px-3 py-2 border-b border-white/10 bg-[#0A110E] overflow-x-auto">
                  <AegisTabs
                    size="xs"
                    ariaLabel="Filter notifications"
                    value={notifFilter}
                    onChange={setNotifFilter}
                    options={[
                      { id: 'all', label: 'All' },
                      { id: 'alert', label: 'Alerts' },
                      { id: 'risk', label: 'Risk' },
                      { id: 'sos', label: 'SOS' },
                      { id: 'rescue', label: 'Rescue' },
                    ]}
                  />
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
                  {filteredNotifications.length === 0 ? (
                    <div className="p-4">
                      <AegisEmptyState
                        title="No notifications"
                        description="No bulletins or alerts in this category."
                      />
                    </div>
                  ) : (
                    filteredNotifications.map((item) => {
                      const isUnread = !readSet.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead(item.id);
                            setNotificationsOpen(false);
                            onNavigateModule(item.targetModule);
                          }}
                          className={`w-full text-left p-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                            isUnread
                              ? 'bg-[#10251D]/35 hover:bg-[#10251D]/60'
                              : 'hover:bg-[#101B17]/75 opacity-80'
                          }`}
                        >
                          <div className="p-1.5 rounded-lg bg-[#080D0B] border border-white/10 shrink-0 mt-0.5">
                            {categoryIcon(item.category)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-1.5">
                                {isUnread && (
                                  <span
                                    aria-label="Unread"
                                    className="w-1.5 h-1.5 rounded-full bg-[#53D9D0]"
                                  />
                                )}
                                <AegisBadge
                                  tone={
                                    item.severity === 'critical'
                                      ? 'critical'
                                      : item.severity === 'warning'
                                      ? 'high'
                                      : 'safe'
                                  }
                                  pill={false}
                                >
                                  {item.category}
                                </AegisBadge>
                              </div>
                              <span className="text-[10px] font-mono text-[#9AA9A2] tabular-nums">
                                {item.timestamp} • {item.originLabel}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#F5F8F6] leading-snug line-clamp-2">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#9AA9A2] mt-1 truncate">{item.detail}</p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AegisButton
          variant="secondary"
          size="sm"
          onClick={onOpenAiAssistant}
          title="Open AI Decision Copilot"
          className="hidden sm:inline-flex border-[#5ED29C]/35 text-[#9AF0C5]"
          leftIcon={<BrainCircuit className="w-3.5 h-3.5 text-[#53D9D0]" />}
        >
          <span className="hidden xl:inline">AI Copilot</span>
        </AegisButton>

        <AegisButton
          variant="primary"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="uppercase tracking-[0.06em]"
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
        >
          <span className="hidden sm:inline">{isRefreshing ? 'Syncing' : 'Sync'}</span>
        </AegisButton>
      </div>
    </header>
  );
};
