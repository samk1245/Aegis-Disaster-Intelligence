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
    <div className="flex flex-col h-full bg-[#080d17] rounded-xl border border-slate-800/80 p-3.5 shadow-xl">
      {/* Header and Counters */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
            Incident Telemetry Feed
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
          <span className="px-2 py-0.5 rounded bg-[#0e1627] border border-slate-700 text-slate-300 font-bold">
            {filteredIncidents.length} of {incidents.length}
          </span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Filter by hazard, location, or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0c1220] border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/70 transition-colors"
        />
      </div>

      {/* Filter Chips with shared layoutId reticle */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0c1220] border border-slate-800/80">
          {['all', 'critical', 'high', 'moderate'].map((sev) => {
            const active = selectedSeverity === sev;
            return (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`relative px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`severity-pill-${instanceId}`}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded bg-rose-600 shadow-sm pointer-events-none"
                  />
                )}
                <span className="relative z-10">{sev}</span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-1 text-[10px] font-mono text-slate-400">
          <ArrowUpDown className="w-3 h-3 text-cyan-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'threat' | 'recent')}
            className="bg-slate-900 border border-slate-800 text-slate-300 rounded px-1.5 py-0.5 focus:outline-none text-[10px] cursor-pointer"
          >
            <option value="threat">Threat Level</option>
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
              className="flex flex-col items-center justify-center py-12 text-center text-slate-500"
            >
              <Filter className="w-8 h-8 mb-2 stroke-1" />
              <p className="text-xs font-mono">No incidents match current filter parameters</p>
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
