import React from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  AlertTriangle,
  Radio,
  Building2,
  BrainCircuit,
  Activity,
  ChevronRight,
} from 'lucide-react';
import { MOTION_SPRINGS, MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

export type ActiveTab = 'operations' | 'incidents' | 'risk' | 'alerts' | 'resources' | 'ai_hub';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  activeDisastersCount: number;
  criticalAlertsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  activeDisastersCount,
  criticalAlertsCount,
}) => {
  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
  }[] = [
    {
      id: 'operations',
      label: 'Tactical Overview',
      icon: <Compass className="w-4 h-4 text-cyan-400" />,
    },
    {
      id: 'incidents',
      label: 'Incident Intelligence',
      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
      badge: activeDisastersCount,
      badgeColor: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
    },
    {
      id: 'risk',
      label: 'Risk & Hazard Matrix',
      icon: <Activity className="w-4 h-4 text-purple-400" />,
    },
    {
      id: 'alerts',
      label: 'Emergency Broadcasts',
      icon: <Radio className="w-4 h-4 text-rose-400" />,
      badge: criticalAlertsCount,
      badgeColor: 'bg-rose-600 text-white border border-rose-400/30',
    },
    {
      id: 'resources',
      label: 'Resource Locator',
      icon: <Building2 className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: 'ai_hub',
      label: 'AI Preparedness Hub',
      icon: <BrainCircuit className="w-4 h-4 text-indigo-400" />,
      badge: 'CORE',
      badgeColor: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30',
    },
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#090e18] border-r border-slate-800/80 flex flex-col justify-between shrink-0">
      <div className="p-3">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 px-3 py-2">
          Command Modules
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                whileTap={{ scale: 0.99 }}
                className={`relative flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded-lg bg-[#121a2d] border border-slate-700/80 shadow-sm pointer-events-none"
                  >
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-cyan-400" />
                  </motion.span>
                )}
                <div className="relative z-10 flex items-center gap-3">
                  <span className="p-1 rounded bg-[#0e1627] border border-slate-800">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                <div className="relative z-10 flex items-center gap-1.5">
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                        item.badgeColor || 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.tactical }}
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                    </motion.span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Operations Center Status Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-[#070b13]/60">
        <div className="p-2.5 rounded-lg bg-[#0d1424] border border-slate-800/80 text-[11px]">
          <div className="flex items-center justify-between text-slate-400 mb-1 font-mono text-[10px]">
            <span>HQ STATUS</span>
            <span className="text-emerald-400 font-bold">NOMINAL</span>
          </div>
          <div className="text-slate-200 font-semibold truncate">
            National EOC Cluster Alpha
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono tabular-nums">
            IP: 10.244.18.92 • SECURE
          </div>
        </div>
      </div>
    </aside>
  );
};
