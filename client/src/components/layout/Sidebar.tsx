import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  BarChart3,
  BrainCircuit,
  Building2,
  Globe2,
  LayoutDashboard,
  LifeBuoy,
  Map as MapIcon,
  MapPin,
  Navigation,
  Settings,
  Waves,
  X,
} from 'lucide-react';
import { DashboardModule, TheaterMode } from '../../types/disaster';
import { AegisLogo } from '../common/AegisLogo';
import { MOTION_DURATIONS, MOTION_EASE, MOTION_SPRINGS } from '../../utils/motionTokens';

export interface SidebarProps {
  activeModule: DashboardModule;
  onSelectModule: (mod: DashboardModule) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onReturnToLanding: () => void;
  onOpenAiAssistant: () => void;
  activeIncidentsCount: number;
  pendingSosCount: number;
  activeAlertsCount: number;
  theater?: TheaterMode;
  onTheaterChange?: (theater: TheaterMode) => void;
}

interface NavItem {
  id: DashboardModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: 'critical' | 'warning' | 'accent';
}

export const MODULE_TITLES: Record<DashboardModule, string> = {
  overview: 'Overview',
  live_map: 'Live Map',
  risk: 'Risk Intelligence',
  digital_twin: 'Digital Twin',
  evacuation: 'Evacuation',
  rescue: 'Rescue Operations',
  sos: 'Citizen SOS',
  damage: 'Damage Assessment',
  analytics: 'Analytics',
  settings: 'Settings',
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onReturnToLanding,
  onOpenAiAssistant,
  activeIncidentsCount,
  pendingSosCount,
  activeAlertsCount,
  theater,
  onTheaterChange,
}) => {
  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'live_map',
      label: 'Live Map',
      icon: MapIcon,
      badge: activeIncidentsCount,
      badgeTone: 'accent',
    },
    {
      id: 'risk',
      label: 'Risk Intelligence',
      icon: Activity,
      badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
      badgeTone: 'warning',
    },
    { id: 'digital_twin', label: 'Digital Twin', icon: Waves },
    { id: 'evacuation', label: 'Evacuation', icon: Navigation },
    { id: 'rescue', label: 'Rescue Operations', icon: LifeBuoy },
    {
      id: 'sos',
      label: 'Citizen SOS',
      icon: AlertOctagon,
      badge: pendingSosCount > 0 ? pendingSosCount : undefined,
      badgeTone: 'critical',
    },
    { id: 'damage', label: 'Damage Assessment', icon: Building2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (mod: DashboardModule) => {
    onSelectModule(mod);
    onCloseMobile();
  };

  const renderBadgeClass = (tone?: NavItem['badgeTone']) => {
    if (tone === 'critical') return 'bg-rose-500/20 text-rose-300 border-rose-500/35';
    if (tone === 'warning') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35';
  };

  const renderNavList = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full justify-between">
      <div className="p-3 space-y-4 overflow-y-auto">
        {!isCollapsed && (
          <div className="px-2.5 pt-1 flex items-center justify-between">
            <span className="eyebrow-label text-white/50">
              Operations
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#5ED29C]">PRY-01</span>
          </div>
        )}

        <nav aria-label="Command Modules" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`relative w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-xl text-[13px] transition-colors cursor-pointer group ${
                  isActive
                    ? 'text-[#F4F7F5] font-semibold'
                    : 'text-white/70 font-medium hover:text-[#F4F7F5] hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={isCollapsed ? 'activeNavCollapsed' : 'activeNavExpanded'}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded-xl bg-[#10251D] border border-[#5ED29C]/30 pointer-events-none"
                  >
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-gradient-to-b from-[#5ED29C] to-[#53D9D0]" />
                  </motion.span>
                )}

                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-[#5ED29C]' : 'text-white/60 group-hover:text-[#80E8B5]'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!isCollapsed && item.badge !== undefined && (
                  <span
                    className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold border tabular-nums ${renderBadgeClass(
                      item.badgeTone
                    )}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utility Actions */}
      <div className="p-3 border-t border-white/10 space-y-2 bg-[#070B0A]/65">
        <button
          type="button"
          onClick={() => {
            onOpenAiAssistant();
            onCloseMobile();
          }}
          title={isCollapsed ? 'AI Decision Assistant' : undefined}
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
          } py-2.5 rounded-xl bg-[#121C18] hover:bg-[#17241F] border border-[#5ED29C]/30 hover:border-[#5ED29C]/60 text-[13px] text-[#F4F7F5] transition-colors cursor-pointer`}
        >
          <span className="flex items-center gap-2.5">
            <BrainCircuit className="w-4 h-4 text-[#5ED29C] shrink-0" />
            {!isCollapsed && <span className="font-semibold">AI Copilot</span>}
          </span>
          {!isCollapsed && (
            <span className="font-mono text-[10px] font-bold text-[#5ED29C] uppercase tracking-wider">
              ASSIST
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            onReturnToLanding();
            onCloseMobile();
          }}
          title={isCollapsed ? 'Back to Landing Hero' : undefined}
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
          } py-2 rounded-xl text-[13px] font-medium text-white/65 hover:text-[#F4F7F5] hover:bg-white/[0.04] transition-colors cursor-pointer`}
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          {!isCollapsed && <span>Return to Hero</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 lg:h-screen flex-col shrink-0 bg-[#0A100E] border-r border-white/10 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div
          className={`h-16 border-b border-white/10 flex items-center ${
            collapsed ? 'justify-center px-2' : 'px-4'
          }`}
        >
          <AegisLogo
            compact={collapsed}
            subtitle={collapsed ? undefined : 'Emergency Operations'}
            onClick={onReturnToLanding}
          />
        </div>
        <div className="flex-1 min-h-0">{renderNavList(collapsed)}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[1200] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASE.tactical }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-[#0A100E] border-r border-white/15 flex flex-col shadow-2xl"
            >
              <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
                <AegisLogo subtitle="Emergency Operations" onClick={onReturnToLanding} />
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close sidebar"
                  className="p-2 rounded-xl bg-[#121C18] border border-white/10 text-white/75 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {theater && onTheaterChange && (
                <div className="px-3 pt-3 md:hidden">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#070B0A] border border-white/10 text-xs">
                    <button
                      type="button"
                      onClick={() => onTheaterChange('prayagraj')}
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-jakarta font-semibold transition-colors cursor-pointer ${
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
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-jakarta font-semibold transition-colors cursor-pointer ${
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
              )}
              <div className="flex-1 min-h-0">{renderNavList(false)}</div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
