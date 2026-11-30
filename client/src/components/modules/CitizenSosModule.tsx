import React, { useMemo, useState } from 'react';
import { AlertOctagon, CheckCircle2, MapPin, Plus, Send, ShieldAlert } from 'lucide-react';
import { CitizenSosReport, DisasterType } from '../../types/disaster';
import { formatTimeAgo } from '../../utils/disasterUtils';

interface CitizenSosModuleProps {
  reports: CitizenSosReport[];
  isLiveBackend: boolean;
  onCreateSos: (payload: {
    title: string;
    incidentType: DisasterType | 'other';
    description: string;
    location: {
      name: string;
      address?: string;
      coordinates: [number, number];
    };
    urgency: CitizenSosReport['urgency'];
    reporterName?: string;
    reporterContact?: string;
  }) => Promise<void>;
  onUpdateStatus: (id: string, status: CitizenSosReport['status']) => Promise<void>;
}

const PRAYAGRAJ_SECTORS: { name: string; coords: [number, number] }[] = [
  { name: 'Daraganj & Nagvasuki Ghat', coords: [25.4418, 81.8832] },
  { name: 'Sangam Confluence Lower Camp', coords: [25.4312, 81.8842] },
  { name: 'Chota Baghada / Salori', coords: [25.4622, 81.8738] },
  { name: 'Phaphamau Bridge Approach', coords: [25.5028, 81.8618] },
  { name: 'Kareli / Gaughat Basin', coords: [25.4242, 81.8105] },
  { name: 'Naini Central / Arail Ghat', coords: [25.4058, 81.8794] },
];

export const CitizenSosModule: React.FC<CitizenSosModuleProps> = ({
  reports,
  isLiveBackend,
  onCreateSos,
  onUpdateStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | CitizenSosReport['status']>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | CitizenSosReport['urgency']>('all');
  const [showForm, setShowForm] = useState(false);

  // Submission Form
  const [title, setTitle] = useState('');
  const [incidentType, setIncidentType] = useState<DisasterType | 'other'>('flood');
  const [urgency, setUrgency] = useState<CitizenSosReport['urgency']>('high');
  const [sectorIndex, setSectorIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchUrgency = urgencyFilter === 'all' || r.urgency === urgencyFilter;
      return matchStatus && matchUrgency;
    });
  }, [reports, statusFilter, urgencyFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const sec = PRAYAGRAJ_SECTORS[sectorIndex] || PRAYAGRAJ_SECTORS[0];
    setSubmitting(true);
    try {
      await onCreateSos({
        title: title.trim(),
        incidentType,
        description: description.trim(),
        location: {
          name: sec.name,
          address: address.trim() || `${sec.name}, Prayagraj`,
          coordinates: sec.coords,
        },
        urgency,
        reporterName: reporterName.trim() || 'Citizen Reporter',
        reporterContact: reporterContact.trim() || 'N/A',
      });
      setTitle('');
      setAddress('');
      setDescription('');
      setReporterName('');
      setReporterContact('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <AlertOctagon className="w-4 h-4 text-rose-400" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              CITIZEN SOS &amp; TRIAGE QUEUE
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[9px] text-white/70 uppercase">
              {isLiveBackend ? 'Synced with /api/reports' : 'Local Demo Queue'}
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Citizen Emergency Requests &amp; Verification
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Receive georeferenced SOS distress calls, prioritize urgent extractions, and track verification &amp; field resolution.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : 'Submit Citizen SOS'}</span>
        </button>
      </div>

      {/* New SOS Submission Drawer */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-[#0D1412] border border-[#5ED29C]/35 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-jakarta font-bold uppercase tracking-wider text-[#5ED29C]">
            <ShieldAlert className="w-4 h-4" />
            <span>Log Emergency Request</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Emergency summary (e.g. Family trapped on roof)"
              className="md:col-span-2 px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60"
            />
            <select
              aria-label="Urgency"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as CitizenSosReport['urgency'])}
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              <option value="critical">Critical Urgency</option>
              <option value="high">High Urgency</option>
              <option value="medium">Medium Urgency</option>
              <option value="low">Low Urgency</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              aria-label="Prayagraj sector"
              value={sectorIndex}
              onChange={(e) => setSectorIndex(Number(e.target.value))}
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              {PRAYAGRAJ_SECTORS.map((sec, idx) => (
                <option key={sec.name} value={idx}>
                  {sec.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Hazard type"
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value as DisasterType | 'other')}
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              <option value="flood">Flood / Inundation</option>
              <option value="severe_weather">Power / Storm Hazard</option>
              <option value="landslide">Embankment Collapse</option>
              <option value="other">Medical / Other</option>
            </select>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Landmark / street address"
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40"
            />
          </div>

          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe water depth, number of stranded people, medical needs..."
            className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <input
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="Reporter name (optional)"
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40"
            />
            <input
              type="text"
              value={reporterContact}
              onChange={(e) => setReporterContact(e.target.value)}
              placeholder="Contact phone (optional)"
              className="px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Sending...' : 'Dispatch SOS Request'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0D1412] border border-white/10">
          {(['all', 'unverified', 'verified', 'resolved', 'rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-[11px] font-jakarta uppercase tracking-wider cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#5ED29C] text-[#070B0A] font-bold'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter SOS urgency"
          value={urgencyFilter}
          onChange={(e) => setUrgencyFilter(e.target.value as 'all' | CitizenSosReport['urgency'])}
          className="px-3 py-1.5 rounded-lg bg-[#0D1412] border border-white/10 text-xs text-[#F4F7F5]"
        >
          <option value="all">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* SOS List */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1412] border border-white/10 text-center text-xs text-white/50">
          No SOS requests match the selected status or priority filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filtered.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        rep.urgency === 'critical'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : rep.urgency === 'high'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/30'
                      }`}
                    >
                      {rep.urgency}
                    </span>
                    <span className="font-mono text-[10px] text-white/45">{rep.id}</span>
                    {rep.isDemoScenario && (
                      <span className="px-1.5 py-0.5 rounded bg-white/[0.05] font-mono text-[9px] text-amber-300 uppercase">
                        Demo
                      </span>
                    )}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                      rep.status === 'resolved'
                        ? 'bg-[#5ED29C]/15 text-[#5ED29C]'
                        : rep.status === 'verified'
                        ? 'bg-sky-500/15 text-sky-300'
                        : rep.status === 'rejected'
                        ? 'bg-white/10 text-white/45'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#F4F7F5] mb-1">{rep.title}</h3>
                <p className="text-xs text-white/65 leading-relaxed mb-2.5">{rep.description}</p>

                <div className="p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.08] text-[11px] space-y-1">
                  <div className="flex items-center gap-1.5 text-white/80">
                    <MapPin className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                    <span>
                      {rep.location.name}
                      {rep.location.address ? ` — ${rep.location.address}` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-white/50">
                    <span>
                      Reporter: {rep.reporterName || 'Anonymous'} ({rep.reporterContact || 'N/A'})
                    </span>
                    <span>{formatTimeAgo(rep.reportedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-white/45">
                  Coords: {rep.location.coordinates[0].toFixed(4)}, {rep.location.coordinates[1].toFixed(4)}
                </span>
                <div className="flex items-center gap-1.5">
                  {rep.status === 'unverified' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rep.id, 'verified')}
                        className="px-2.5 py-1 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-[11px] font-bold cursor-pointer"
                      >
                        Verify &amp; Queue
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rep.id, 'rejected')}
                        className="px-2.5 py-1 rounded-lg bg-[#121C18] hover:bg-rose-950/50 border border-white/10 hover:border-rose-500/35 text-[11px] text-white/65 hover:text-rose-300 font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {rep.status !== 'resolved' && rep.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(rep.id, 'resolved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#121C18] hover:bg-white/10 border border-white/10 text-[11px] text-[#5ED29C] font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
