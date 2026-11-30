import React, { useMemo, useState } from 'react';
import { LifeBuoy, MapPin, Search, Shield, Users } from 'lucide-react';
import { RescueTeam } from '../../types/disaster';

interface RescueOperationsModuleProps {
  teams: RescueTeam[];
  onUpdateTeam: (teamId: string, status: RescueTeam['status'], assignedSector: string) => void;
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
  onUpdateTeam,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | RescueTeam['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<RescueTeam['status']>('deployed');
  const [draftSector, setDraftSector] = useState<string>(SECTORS[0]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return teams.filter((t) => {
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchQ =
        !q ||
        t.callsign.toLowerCase().includes(q) ||
        t.agency.toLowerCase().includes(q) ||
        t.assignedSector.toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [teams, statusFilter, searchQuery]);

  const startAssign = (team: RescueTeam) => {
    setEditingTeamId(team.id);
    setDraftStatus(team.status);
    setDraftSector(team.assignedSector);
  };

  const commitAssign = (teamId: string) => {
    onUpdateTeam(teamId, draftStatus, draftSector);
    setEditingTeamId(null);
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <LifeBuoy className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              FIELD COORDINATION &amp; DISPATCH
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Rescue Teams &amp; Operational Coordination
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Track NDRF, SDRF, medical, and UAV reconnaissance squads across active flood sectors and reassign missions in real time.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs bg-[#070B0A] px-3.5 py-2 rounded-lg border border-white/10">
          <span>
            DEPLOYED:{' '}
            <strong className="text-[#5ED29C]">
              {teams.filter((t) => t.status === 'deployed').length}
            </strong>
          </span>
          <span className="text-white/25">|</span>
          <span>
            PERSONNEL:{' '}
            <strong className="text-[#F4F7F5]">
              {teams.reduce((s, t) => s + t.personnelCount, 0)}
            </strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0D1412] border border-white/10">
          {(['all', 'deployed', 'en_route', 'standby', 'resupply'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-jakarta uppercase tracking-wider transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#5ED29C] text-[#070B0A] font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search callsign, agency, sector..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0D1412] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60"
          />
        </div>
      </div>

      {/* Team Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredTeams.map((team) => {
          const isEditing = editingTeamId === team.id;
          return (
            <div
              key={team.id}
              className="p-4 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/35 transition-colors flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#5ED29C]">
                    <Shield className="w-3.5 h-3.5" />
                    {team.callsign}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      team.status === 'deployed'
                        ? 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/30'
                        : team.status === 'en_route'
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {team.status.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#F4F7F5] mb-1">{team.specialty}</h3>
                <p className="text-xs text-white/60 mb-3">{team.assets}</p>

                <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.08] space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-white/80">
                    <MapPin className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                    <span>{team.assignedSector}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {team.personnelCount} personnel
                    </span>
                    <span>Check-in: {team.lastCheckIn}</span>
                  </div>
                </div>
              </div>

              {isEditing ? (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <select
                    aria-label="Assign sector"
                    value={draftSector}
                    onChange={(e) => setDraftSector(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#070B0A] border border-white/15 text-xs text-[#F4F7F5]"
                  >
                    {SECTORS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Update status"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as RescueTeam['status'])}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#070B0A] border border-white/15 text-xs text-[#F4F7F5]"
                  >
                    <option value="deployed">Deployed</option>
                    <option value="en_route">En Route</option>
                    <option value="standby">Standby</option>
                    <option value="resupply">Resupply</option>
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => commitAssign(team.id)}
                      className="flex-1 py-1.5 rounded-lg bg-[#5ED29C] text-[#070B0A] font-jakarta text-xs font-bold cursor-pointer"
                    >
                      Save Assignment
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTeamId(null)}
                      className="px-3 py-1.5 rounded-lg bg-[#121C18] text-white/70 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-white/45">{team.agency} UNIT</span>
                  <button
                    type="button"
                    onClick={() => startAssign(team)}
                    className="px-3 py-1 rounded-lg bg-[#121C18] hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/10 hover:border-[#5ED29C] text-xs font-jakarta font-semibold transition-colors cursor-pointer"
                  >
                    Assign Mission
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
