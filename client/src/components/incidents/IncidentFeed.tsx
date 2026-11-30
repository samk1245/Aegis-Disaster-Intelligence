import React, { useState, useMemo, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DisasterIncident } from '../../types/disaster';
import { IncidentCard } from './IncidentCard';
import { Search, Filter, ShieldAlert, ArrowUpDown } from 'lucide-react';
import { MOTION_SPRINGS, MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface IncidentFeedProps {
  incidents: DisasterIncident[];
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (incident: DisasterIncident) => void;
  onOpenModal: (incident: DisasterIncident) => void;
}

export const IncidentFeed: React.FC<IncidentFeedProps> = ({
  incidents,
  selectedIncident,
  onSelectIncident,
  onOpenModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'threat' | 'recent'>('threat');
  const instanceId = useId();

  const filteredIncidents = useMemo(() => {
    return incidents
      .filter((inc) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          (inc.title || '').toLowerCase().includes(q) ||
          (inc.location?.name || '').toLowerCase().includes(q) ||
          (inc.location?.country || '').toLowerCase().includes(q) ||
          (inc.type || '').toLowerCase().includes(q);

        const matchesSeverity =
          selectedSeverity === 'all' || inc.severity === selectedSeverity;

        return matchesSearch && matchesSeverity;
      })
      .sort((a, b) => {
        if (sortBy === 'threat') {
          return b.threatScore - a.threatScore;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [incidents, searchQuery, selectedSeverity, sortBy]);

  return (
    <div className="flex flex-col h-full bg-[#0D1412] rounded-xl border border-white/10 p-3.5">
      {/* Header and Counters */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#5ED29C]" />
          <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
            Active Incident List
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#121C18] border border-white/10 text-[11px] font-mono text-white/75 tabular-nums">
          {filteredIncidents.length} / {incidents.length}
        </span>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="text"
          placeholder="Filter by sector, hazard, or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60 transition-colors"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#070B0A] border border-white/10">
          {['all', 'critical', 'high', 'moderate'].map((sev) => {
            const active = selectedSeverity === sev;
            return (
              <button
                key={sev}
                type="button"
                onClick={() => setSelectedSeverity(sev)}
                className={`relative px-2 py-0.5 rounded text-[10px] font-jakarta uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-[#070B0A] font-bold' : 'text-white/60 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`severity-pill-${instanceId}`}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded bg-[#5ED29C] pointer-events-none"
                  />
                )}
                <span className="relative z-10">{sev}</span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-1 text-[10px] font-mono text-white/60">
          <ArrowUpDown className="w-3 h-3 text-[#5ED29C]" />
          <select
            aria-label="Sort incidents"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'threat' | 'recent')}
            className="bg-[#070B0A] border border-white/10 text-[#F4F7F5] rounded px-1.5 py-0.5 focus:outline-none text-[10px] cursor-pointer"
          >
            <option value="threat">Risk Score</option>
            <option value="recent">Most Recent</option>
          </select>
        </div>
      </div>

      {/* Incidents Card Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredIncidents.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
              className="flex flex-col items-center justify-center py-12 text-center text-white/45"
            >
              <Filter className="w-8 h-8 mb-2 stroke-1" />
              <p className="text-xs font-mono">No incidents match current filters</p>
            </motion.div>
          ) : (
            filteredIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident?.id === incident.id}
                railLayoutId={`incident-rail-${instanceId}`}
                onSelect={onSelectIncident}
                onOpenModal={onOpenModal}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
