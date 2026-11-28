import React from 'react';
import { motion } from 'framer-motion';
import { 
  Compass, 
  AlertTriangle, 
  Radio, 
  Building2, 
  BrainCircuit, 
  Activity,
  ChevronRight
} from 'lucide-react';
import { MOTION_SPRINGS } from '../../utils/motionTokens';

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
      badgeColor: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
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
      badgeColor: 'bg-rose-500 text-white animate-pulse',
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
      badge: 'AI',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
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
                whileTap={{ scale: 0.985 }}
                className={`relative flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={MOTION_SPRINGS.navIndicator}
                    className="absolute inset-0 rounded-lg bg-slate-800/90 border border-slate-700 shadow-md"
                  />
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
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.badgeColor || 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />}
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
          <div className="text-[10px] text-slate-500 mt-1 font-mono">
            IP: 10.244.18.92 • SECURE
          </div>
        </div>
      </div>
    </aside>
  );
};
