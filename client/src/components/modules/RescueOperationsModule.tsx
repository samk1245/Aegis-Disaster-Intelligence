import React, { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { LifeBuoy, MapPin, Search, Shield, ShieldAlert, Users } from 'lucide-react';
import { DisasterIncident, RescueTeam } from '../../types/disaster';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { MOTION_DURATIONS, MOTION_EASE, MOTION_SPRINGS } from '../../utils/motionTokens';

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
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | RescueTeam['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<RescueTeam['status']>('deployed');
  const [draftSector, setDraftSector] = useState<string>(SECTORS[0]);
  const [draftIncidentId, setDraftIncidentId] = useState<string>('');
  const [draftProgress, setDraftProgress] = useState<number>(50);
  const instanceId = useId();

  const filteredTeams = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return teams.filter((t) => {
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchQ =
        !q ||
        t.callsign.toLowerCase().includes(q) ||
        t.agency.toLowerCase().includes(q) ||
        t.assignedSector.toLowerCase().includes(q) ||
        (t.assignedIncidentTitle || '').toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [teams, statusFilter, searchQuery]);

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
        icon={<LifeBuoy className="w-3.5 h-3.5" />}
        eyebrow="RESCUE MANAGEMENT & DISPATCH"
        title="Rescue Teams, Assignments & Progress"
        description="Monitor team availability, assign squads to active incidents, and track live field response progress."
        actions={
          <div className="aegis-well flex items-center gap-4 px-5 py-3 font-mono tabular-nums">
            <div>
              <span className="eyebrow-label text-[#A5B3AC] block">DEPLOYED</span>
              <span className="metric-number-compact text-[#5ED29C]">
                <AnimatedCounter value={deployedCount} />
              </span>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <span className="eyebrow-label text-[#A5B3AC] block">STANDBY</span>
              <span className="metric-number-compact text-[#53D9D0]">
                <AnimatedCounter value={standbyCount + enRouteCount} />
              </span>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <span className="eyebrow-label text-[#A5B3AC] block">PERSONNEL</span>
              <span className="metric-number-compact text-[#F5F8F6]">
                <AnimatedCounter value={totalPersonnel} />
              </span>
            </div>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0D1412] border border-white/10">
          {(['all', 'deployed', 'en_route', 'standby', 'resupply'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`relative px-3 py-1.5 rounded-lg text-[11px] font-jakarta uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-[#070B0A] font-bold' : 'text-[#A5B3AC] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`rescue-status-${instanceId}`}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded-lg bg-[#5ED29C] pointer-events-none"
                  />
                )}
                <span className="relative z-10">{st.replace('_', ' ')}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3AC] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search callsign, incident, sector..."
            className="aegis-input w-full pl-9 pr-3 py-2"
          />
        </div>
      </div>

      {/* Team Cards */}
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
              revealDelayMs={idx * 60}
              className="p-5 flex flex-col justify-between space-y-4 h-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#5ED29C]">
                    <Shield className="w-4 h-4" />
                    {team.callsign}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                      team.status === 'deployed'
                        ? 'bg-[#5ED29C]/15 text-[#9AF0C5] border border-[#5ED29C]/35'
                        : team.status === 'en_route'
                        ? 'bg-[#53D9D0]/15 text-[#53D9D0] border border-[#53D9D0]/35'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                    }`}
                  >
                    {team.status.replace('_', ' ')}
                  </span>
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
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#A5B3AC] tabular-nums">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {team.personnelCount} personnel
                    </span>
                    <span>Check-in: {team.lastCheckIn}</span>
                  </div>
                </div>

                {/* Response Progress */}
                <div className="space-y-1.5 font-mono text-[11px] tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow-label text-[#A5B3AC]">Response Progress</span>
                    <span className="text-[#9AF0C5] font-bold">{progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#10251D] overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: MOTION_DURATIONS.meter, ease: MOTION_EASE.tactical }}
                      style={{ width: `${progress}%` }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]"
                    />
                  </div>
                </div>
              </div>

              {isEditing ? (
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <div>
                    <label className="eyebrow-label text-[#A5B3AC] block mb-1">Assign Sector</label>
                    <select
                      aria-label="Assign sector"
                      value={draftSector}
                      onChange={(e) => setDraftSector(e.target.value)}
                      className="aegis-input w-full px-3 py-2"
                    >
                      {SECTORS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  {incidents.length > 0 && (
                    <div>
                      <label className="eyebrow-label text-[#A5B3AC] block mb-1">Assigned Incident</label>
                      <select
                        aria-label="Assign incident"
                        value={draftIncidentId}
                        onChange={(e) => setDraftIncidentId(e.target.value)}
                        className="aegis-input w-full px-3 py-2"
                      >
                        {incidents.map((inc) => (
                          <option key={inc.id} value={inc.id}>
                            {inc.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="eyebrow-label text-[#A5B3AC] block mb-1">Status</label>
                      <select
                        aria-label="Update status"
                        value={draftStatus}
                        onChange={(e) => setDraftStatus(e.target.value as RescueTeam['status'])}
                        className="aegis-input w-full px-3 py-2"
                      >
                        <option value="deployed">Deployed</option>
                        <option value="en_route">En Route</option>
                        <option value="standby">Standby</option>
                        <option value="resupply">Resupply</option>
                      </select>
                    </div>
                    <div>
                      <label className="eyebrow-label text-[#A5B3AC] block mb-1">
                        Progress ({draftProgress}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={draftProgress}
                        onChange={(e) => setDraftProgress(Number(e.target.value))}
                        className="w-full accent-[#5ED29C] mt-2 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => commitAssign(team.id)}
                      className="aegis-btn-primary flex-1 py-2 rounded-xl text-xs cursor-pointer"
                    >
                      Save Assignment
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTeamId(null)}
                      className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#A5B3AC]">{team.agency} UNIT</span>
                  <button
                    type="button"
                    onClick={() => startAssign(team)}
                    className="aegis-btn-secondary px-3.5 py-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    Assign Mission
                  </button>
                </div>
              )}
            </AegisCard>
          );
        })}
      </div>
    </div>
  );
};
