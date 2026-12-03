import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LifeBuoy, MapPin, Search, Shield, ShieldAlert, Users } from 'lucide-react';
import { DisasterIncident, RescueTeam } from '../../types/disaster';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AegisTabs } from '../common/AegisTabs';
import { AegisSelect } from '../common/AegisSelect';
import { AegisBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisEmptyState } from '../common/AegisEmptyState';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface RescueOperationsModuleProps {
  teams: RescueTeam[];
  incidents?: DisasterIncident[];
  onUpdateTeam: (
    teamId: string,
    status: RescueTeam['status'],
    assignedSector: string,
    assignedIncidentId?: string,
    responseProgress?: number
  ) => void;
  onViewMap?: () => void;
}

const SECTORS = [
  'Daraganj & Sangam Lower Ward',
  'Chota Baghada & Salori',
  'Phaphamau Embankment Corridor',
  'Kareli–Gaughat Basin',
  'KP Ground Relief Camp',
  'Naini Elevated Staging Base',
];

export const RescueOperationsModule: React.FC<RescueOperationsModuleProps> = ({
  teams,
  incidents = [],
  onUpdateTeam,
  onViewMap,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | RescueTeam['status']>('all');
  const [agencyFilter, setAgencyFilter] = useState<'all' | RescueTeam['agency']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<RescueTeam['status']>('deployed');
  const [draftSector, setDraftSector] = useState<string>(SECTORS[0]);
  const [draftIncidentId, setDraftIncidentId] = useState<string>('');
  const [draftProgress, setDraftProgress] = useState<number>(50);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return teams.filter((t) => {
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchAgency = agencyFilter === 'all' || t.agency === agencyFilter;
      const matchQ =
        !q ||
        t.callsign.toLowerCase().includes(q) ||
        t.agency.toLowerCase().includes(q) ||
        t.assignedSector.toLowerCase().includes(q) ||
        (t.assignedIncidentTitle || '').toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q);
      return matchStatus && matchAgency && matchQ;
    });
  }, [teams, statusFilter, agencyFilter, searchQuery]);

  const deployedCount = teams.filter((t) => t.status === 'deployed').length;
  const enRouteCount = teams.filter((t) => t.status === 'en_route').length;
  const standbyCount = teams.filter((t) => t.status === 'standby').length;
  const totalPersonnel = teams.reduce((s, t) => s + t.personnelCount, 0);

  const startAssign = (team: RescueTeam) => {
    setEditingTeamId(team.id);
    setDraftStatus(team.status);
    setDraftSector(team.assignedSector);
    setDraftIncidentId(team.assignedIncidentId || incidents[0]?.id || '');
    setDraftProgress(team.responseProgress ?? 50);
  };

  const commitAssign = (teamId: string) => {
    onUpdateTeam(teamId, draftStatus, draftSector, draftIncidentId || undefined, draftProgress);
    setEditingTeamId(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        icon={<LifeBuoy className="w-3.5 h-3.5" />}
        eyebrow="Rescue Management & Dispatch"
        title="Rescue Teams, Assignments & Progress"
        description="Monitor team availability, assign squads to active incidents, and track live field response progress."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="aegis-well flex items-center gap-4 px-5 py-3 font-mono tabular-nums">
              <div>
                <span className="eyebrow-label text-[#9AA9A2] block">DEPLOYED</span>
                <span className="metric-number-compact text-[#5ED29C]">
                  <AnimatedCounter value={deployedCount} />
                </span>
              </div>
              <div className="h-9 w-px bg-white/10" />
              <div>
                <span className="eyebrow-label text-[#9AA9A2] block">STANDBY</span>
                <span className="metric-number-compact text-[#53D9D0]">
                  <AnimatedCounter value={standbyCount + enRouteCount} />
                </span>
              </div>
              <div className="h-9 w-px bg-white/10" />
              <div>
                <span className="eyebrow-label text-[#9AA9A2] block">PERSONNEL</span>
                <span className="metric-number-compact text-[#F5F8F6]">
                  <AnimatedCounter value={totalPersonnel} />
                </span>
              </div>
            </div>
            {onViewMap && (
              <AegisButton variant="secondary" size="sm" onClick={onViewMap}>
                View Units on Map
              </AegisButton>
            )}
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <AegisTabs
          size="xs"
          ariaLabel="Filter team status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { id: 'all', label: 'All', count: teams.length },
            { id: 'deployed', label: 'Deployed', count: deployedCount },
            { id: 'en_route', label: 'En Route', count: enRouteCount },
            { id: 'standby', label: 'Standby', count: standbyCount },
            {
              id: 'resupply',
              label: 'Resupply',
              count: teams.filter((t) => t.status === 'resupply').length,
            },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <AegisSelect
            ariaLabel="Filter by agency"
            value={agencyFilter}
            onChange={setAgencyFilter}
            className="w-40"
            options={[
              { value: 'all', label: 'All Agencies' },
              { value: 'NDRF', label: 'NDRF' },
              { value: 'SDRF', label: 'SDRF' },
              { value: 'Medical', label: 'Medical' },
              { value: 'Drone Recon', label: 'Drone Recon' },
              { value: 'Civil Defense', label: 'Civil Defense' },
            ]}
          />

          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search callsign, incident, sector..."
              aria-label="Search rescue teams"
              className="aegis-input w-full pl-9 pr-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* Team Cards */}
      {filteredTeams.length === 0 ? (
        <AegisEmptyState
          title="No matching rescue squads"
          description="Adjust status, agency, or search terms to view active units."
          actionLabel="Reset filters"
          onAction={() => {
            setStatusFilter('all');
            setAgencyFilter('all');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeams.map((team, idx) => {
            const isEditing = editingTeamId === team.id;
            const progress = team.responseProgress ?? 50;
            return (
              <AegisCard
                key={team.id}
                variant={team.status === 'deployed' ? 'featured' : 'default'}
                interactive
                reveal
                revealDelayMs={idx * 55}
                className="p-5 flex flex-col justify-between space-y-4 h-full"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#5ED29C]">
                      <Shield className="w-4 h-4" />
                      {team.callsign}
                    </span>
                    <AegisBadge
                      dot
                      tone={
                        team.status === 'deployed'
                          ? 'safe'
                          : team.status === 'en_route'
                          ? 'low'
                          : 'high'
                      }
                    >
                      {team.status.replace('_', ' ')}
                    </AegisBadge>
                  </div>

                  <h3 className="card-heading text-[#F5F8F6] mb-1.5">{team.specialty}</h3>
                  <p className="secondary-copy mb-3.5">{team.assets}</p>

                  <div className="aegis-well p-3 space-y-2 text-xs mb-3">
                    <div className="flex items-center gap-2 text-[#F5F8F6]/90 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                      <span>{team.assignedSector}</span>
                    </div>
                    {team.assignedIncidentTitle && (
                      <div className="flex items-start gap-2 text-[11px] text-[#53D9D0]">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{team.assignedIncidentTitle}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#9AA9A2] tabular-nums">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {team.personnelCount} personnel
                      </span>
                      <span>Check-in: {team.lastCheckIn}</span>
                    </div>
                  </div>

                  {/* Response Progress */}
                  <div className="space-y-1.5 font-mono text-[11px] tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="eyebrow-label text-[#9AA9A2]">Response Progress</span>
                      <span className="text-[#9AF0C5] font-bold">{progress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#10251D] overflow-hidden">
                      <div
                        style={{ width: `${progress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#5ED29C] to-[#53D9D0] transition-[width] duration-300 ease-aegis"
                      />
                    </div>
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {isEditing ? (
                    <motion.div
                      key="editing"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
                      className="pt-3 border-t border-white/10 space-y-2.5"
                    >
                      <div>
                        <label className="eyebrow-label text-[#9AA9A2] block mb-1">
                          Assign Sector
                        </label>
                        <AegisSelect
                          ariaLabel="Assign sector"
                          value={draftSector}
                          onChange={setDraftSector}
                          options={SECTORS.map((sec) => ({ value: sec, label: sec }))}
                        />
                      </div>

                      {incidents.length > 0 && (
                        <div>
                          <label className="eyebrow-label text-[#9AA9A2] block mb-1">
                            Assigned Incident
                          </label>
                          <AegisSelect
                            ariaLabel="Assign incident"
                            value={draftIncidentId}
                            onChange={setDraftIncidentId}
                            options={incidents.map((inc) => ({
                              value: inc.id,
                              label: inc.title,
                            }))}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="eyebrow-label text-[#9AA9A2] block mb-1">Status</label>
                          <AegisSelect
                            ariaLabel="Update status"
                            value={draftStatus}
                            onChange={setDraftStatus}
                            options={[
                              { value: 'deployed', label: 'Deployed' },
                              { value: 'en_route', label: 'En Route' },
                              { value: 'standby', label: 'Standby' },
                              { value: 'resupply', label: 'Resupply' },
                            ]}
                          />
                        </div>
                        <div>
                          <label className="eyebrow-label text-[#9AA9A2] block mb-1">
                            Progress ({draftProgress}%)
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={draftProgress}
                            onChange={(e) => setDraftProgress(Number(e.target.value))}
                            className="aegis-slider w-full mt-2.5 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <AegisButton
                          variant="primary"
                          size="xs"
                          onClick={() => commitAssign(team.id)}
                          className="flex-1"
                        >
                          Save Assignment
                        </AegisButton>
                        <AegisButton
                          variant="secondary"
                          size="xs"
                          onClick={() => setEditingTeamId(null)}
                        >
                          Cancel
                        </AegisButton>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-[#9AA9A2]">
                        {team.agency} UNIT
                      </span>
                      <AegisButton
                        variant="secondary"
                        size="xs"
                        onClick={() => startAssign(team)}
                      >
                        Assign Mission
                      </AegisButton>
                    </div>
                  )}
                </AnimatePresence>
              </AegisCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
