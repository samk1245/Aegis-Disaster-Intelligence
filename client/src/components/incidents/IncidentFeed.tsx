import React, { useState, useMemo, useId } from 'react';
import { AnimatePresence } from 'motion/react';
import { DisasterIncident } from '../../types/disaster';
import { IncidentCard } from './IncidentCard';
import { Search, ShieldAlert, ArrowUpDown } from 'lucide-react';
import { AegisTabs } from '../common/AegisTabs';
import { AegisSelect } from '../common/AegisSelect';
import { AegisEmptyState } from '../common/AegisEmptyState';

interface IncidentFeedProps {
  incidents: DisasterIncident[];
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (incident: DisasterIncident) => void;
  onOpenModal: (incident: DisasterIncident) => void;
  showDemoBadges?: boolean;
}

export const IncidentFeed: React.FC<IncidentFeedProps> = ({
  incidents,
  selectedIncident,
  onSelectIncident,
  onOpenModal,
  showDemoBadges = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<
    'all' | 'critical' | 'high' | 'moderate'
  >('all');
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
    <div className="aegis-card flex flex-col h-full p-4">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
            <ShieldAlert className="w-4 h-4 text-[#5ED29C]" />
          </span>
          <h3 className="card-heading text-[#F5F8F6]">Active Incidents</h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-[#10201A] border border-white/10 text-[11px] font-mono font-semibold text-[#9AF0C5] tabular-nums">
          {filteredIncidents.length} / {incidents.length}
        </span>
      </div>

      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
        <input
          type="text"
          placeholder="Filter by sector, hazard, or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Filter incidents"
          className="aegis-input w-full pl-9 pr-3 py-2"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <AegisTabs
          size="xs"
          ariaLabel="Filter severity"
          value={selectedSeverity}
          onChange={setSelectedSeverity}
          options={[
            { id: 'all', label: 'All' },
            { id: 'critical', label: 'Crit' },
            { id: 'high', label: 'High' },
            { id: 'moderate', label: 'Mod' },
          ]}
        />

        <AegisSelect
          ariaLabel="Sort incidents"
          icon={<ArrowUpDown className="w-3 h-3" />}
          value={sortBy}
          onChange={(v) => setSortBy(v)}
          menuAlign="right"
          className="w-32"
          options={[
            { value: 'threat', label: 'Risk Score' },
            { value: 'recent', label: 'Most Recent' },
          ]}
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredIncidents.length === 0 ? (
            <AegisEmptyState
              key="empty"
              title="No matching incidents"
              description="Adjust severity or search terms to view active events."
              actionLabel={searchQuery || selectedSeverity !== 'all' ? 'Reset filters' : undefined}
              onAction={() => {
                setSearchQuery('');
                setSelectedSeverity('all');
              }}
            />
          ) : (
            filteredIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident?.id === incident.id}
                railLayoutId={`incident-rail-${instanceId}`}
                onSelect={onSelectIncident}
                onOpenModal={onOpenModal}
                showDemoBadges={showDemoBadges}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
