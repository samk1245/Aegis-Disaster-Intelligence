import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertOctagon,
  CheckCircle2,
  Crosshair,
  MapPin,
  Plus,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { CitizenSosReport, DisasterType } from '../../types/disaster';
import { formatTimeAgo } from '../../utils/disasterUtils';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisTabs } from '../common/AegisTabs';
import { AegisSelect } from '../common/AegisSelect';
import { AegisEmptyState } from '../common/AegisEmptyState';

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
  onLocateOnMap?: () => void;
  showDemoBadges?: boolean;
}

const PRAYAGRAJ_SECTORS: { name: string; coords: [number, number] }[] = [
  { name: 'Daraganj & Nagvasuki Ghat', coords: [25.4418, 81.8832] },
  { name: 'Sangam Confluence Lower Camp', coords: [25.4312, 81.8842] },
  { name: 'Chota Baghada / Salori', coords: [25.4622, 81.8738] },
  { name: 'Phaphamau Bridge Approach', coords: [25.5028, 81.8618] },
  { name: 'Kareli / Gaughat Basin', coords: [25.4242, 81.8105] },
  { name: 'Naini Central / Arail Ghat', coords: [25.4058, 81.8794] },
];

const EMERGENCY_CATEGORIES: { id: DisasterType | 'other'; label: string }[] = [
  { id: 'flood', label: 'Flood Rescue' },
  { id: 'severe_weather', label: 'Power / Storm' },
  { id: 'landslide', label: 'Embankment Risk' },
  { id: 'other', label: 'Medical / Other' },
];

const PRIORITY_OPTIONS: {
  id: CitizenSosReport['urgency'];
  label: string;
  activeClass: string;
}[] = [
  { id: 'critical', label: 'Critical', activeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/55' },
  { id: 'high', label: 'High', activeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/55' },
  { id: 'medium', label: 'Medium', activeClass: 'bg-[#53D9D0]/20 text-[#53D9D0] border-[#53D9D0]/55' },
  { id: 'low', label: 'Low', activeClass: 'bg-[#5ED29C]/20 text-[#9AF0C5] border-[#5ED29C]/55' },
];

export const CitizenSosModule: React.FC<CitizenSosModuleProps> = ({
  reports,
  isLiveBackend,
  onCreateSos,
  onUpdateStatus,
  onLocateOnMap,
  showDemoBadges = true,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | CitizenSosReport['status']>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | CitizenSosReport['urgency']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Submission Form
  const [title, setTitle] = useState('');
  const [incidentType, setIncidentType] = useState<DisasterType | 'other'>('flood');
  const [urgency, setUrgency] = useState<CitizenSosReport['urgency']>('high');
  const [sectorIndex, setSectorIndex] = useState(0);
  const [customLocation, setCustomLocation] = useState(PRAYAGRAJ_SECTORS[0].name);
  const [coords, setCoords] = useState<[number, number]>(PRAYAGRAJ_SECTORS[0].coords);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const counts = useMemo(
    () => ({
      total: reports.length,
      unverified: reports.filter((r) => r.status === 'unverified').length,
      verified: reports.filter((r) => r.status === 'verified').length,
      resolved: reports.filter((r) => r.status === 'resolved').length,
    }),
    [reports]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchUrgency = urgencyFilter === 'all' || r.urgency === urgencyFilter;
      const matchQ =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.location.name.toLowerCase().includes(q) ||
        (r.reporterName || '').toLowerCase().includes(q);
      return matchStatus && matchUrgency && matchQ;
    });
  }, [reports, statusFilter, urgencyFilter, searchQuery]);

  const handleSectorChange = (idx: number) => {
    setSectorIndex(idx);
    const sec = PRAYAGRAJ_SECTORS[idx] || PRAYAGRAJ_SECTORS[0];
    setCustomLocation(sec.name);
    setCoords(sec.coords);
    setGpsStatus(null);
  };

  const handleDetectGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('Geolocation unavailable in this browser.');
      return;
    }
    setGpsStatus('Detecting GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([
          Number(pos.coords.latitude.toFixed(4)),
          Number(pos.coords.longitude.toFixed(4)),
        ]);
        setGpsStatus('GPS coordinates captured');
      },
      () => {
        setGpsStatus('GPS permission declined — using selected sector coordinates.');
      },
      { timeout: 5000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !customLocation.trim()) return;
    setSubmitting(true);
    try {
      await onCreateSos({
        title: title.trim(),
        incidentType,
        description: description.trim(),
        location: {
          name: customLocation.trim(),
          address: address.trim() || `${customLocation.trim()}, Prayagraj`,
          coordinates: coords,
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
      setGpsStatus(null);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const mapUrgencyTier = (u: CitizenSosReport['urgency']) =>
    u === 'medium' ? ('moderate' as const) : u;

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        icon={<AlertOctagon className="w-3.5 h-3.5 text-rose-400" />}
        eyebrow="Emergency SOS & Triage Queue"
        title="Emergency SOS Requests & Dispatch"
        description="Log location-tagged SOS requests, choose priority and hazard category, and verify requests for field rescue."
        badges={
          <AegisBadge tone={isLiveBackend ? 'accent' : 'warning'}>
            {isLiveBackend ? 'Synced with /api/reports' : 'Local Demo Queue'}
          </AegisBadge>
        }
        actions={
          <AegisButton
            variant="primary"
            size="sm"
            pill
            onClick={() => setShowForm((v) => !v)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {showForm ? 'Close SOS Form' : 'New SOS Request'}
          </AegisButton>
        }
      />

      {/* SOS Queue Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Requests', val: counts.total, color: 'text-[#F5F8F6]' },
          { label: 'Pending Triage', val: counts.unverified, color: 'text-orange-300' },
          { label: 'Verified Active', val: counts.verified, color: 'text-[#53D9D0]' },
          { label: 'Resolved', val: counts.resolved, color: 'text-[#5ED29C]' },
        ].map((item, idx) => (
          <AegisCard
            key={item.label}
            reveal
            revealDelayMs={idx * 50}
            className="p-4 flex items-center justify-between"
          >
            <span className="eyebrow-label text-[#9AA9A2]">{item.label}</span>
            <span className={`metric-number-compact ${item.color}`}>
              <AnimatedCounter value={item.val} />
            </span>
          </AegisCard>
        ))}
      </div>

      {/* New SOS Submission Drawer */}
      <AnimatePresence initial={false}>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASE.tactical }}
            onSubmit={handleSubmit}
            className="aegis-card aegis-card-featured p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#53D9D0]" />
                <span className="card-heading text-[#F5F8F6]">Submit Emergency SOS Request</span>
              </div>
              <span className="font-mono text-[11px] text-[#5ED29C] tabular-nums">
                {coords[0].toFixed(4)}°N, {coords[1].toFixed(4)}°E
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="eyebrow-label text-[#9AA9A2] block mb-2">
                  Emergency Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {EMERGENCY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setIncidentType(cat.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        incidentType === cat.id
                          ? 'bg-[#10251D] text-[#9AF0C5] border-[#5ED29C]/60 font-semibold'
                          : 'bg-[#080D0B] text-[#9AA9A2] border-white/10 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="eyebrow-label text-[#9AA9A2] block mb-2">
                  Priority Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITY_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setUrgency(p.id)}
                      className={`px-2 py-2 rounded-xl border text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                        urgency === p.id
                          ? p.activeClass
                          : 'bg-[#080D0B] text-[#9AA9A2] border-white/10 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="sos-title" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Emergency Summary
                </label>
                <input
                  id="sos-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Family trapped on roof near Daraganj"
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>

              <div>
                <label htmlFor="sos-sector" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Sector Preset
                </label>
                <AegisSelect
                  id="sos-sector"
                  ariaLabel="Prayagraj sector"
                  value={sectorIndex}
                  onChange={(val) => handleSectorChange(Number(val))}
                  options={PRAYAGRAJ_SECTORS.map((sec, idx) => ({
                    value: idx,
                    label: sec.name,
                  }))}
                />
              </div>

              <div>
                <label htmlFor="sos-location" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Location Input
                </label>
                <div className="flex gap-2">
                  <input
                    id="sos-location"
                    type="text"
                    required
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="Enter street, ghat, or ward"
                    className="aegis-input w-full px-3.5 py-2.5"
                  />
                  <AegisButton
                    variant="secondary"
                    size="sm"
                    onClick={handleDetectGps}
                    title="Detect GPS coordinates"
                    className="shrink-0"
                    leftIcon={<Crosshair className="w-3.5 h-3.5 text-[#53D9D0]" />}
                  />
                </div>
                {gpsStatus && (
                  <span className="text-[10px] font-mono text-[#53D9D0] mt-1 block">
                    {gpsStatus}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="md:col-span-2">
                <label htmlFor="sos-desc" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Situation Details
                </label>
                <textarea
                  id="sos-desc"
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe water depth, stranded people count, medical needs..."
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="sos-address" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Landmark (Optional)
                </label>
                <input
                  id="sos-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nearest landmark"
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
              <div>
                <label htmlFor="sos-name" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Reporter Name (Optional)
                </label>
                <input
                  id="sos-name"
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Reporter name"
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="sos-phone" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
                  Contact Phone (Optional)
                </label>
                <input
                  id="sos-phone"
                  type="text"
                  value={reporterContact}
                  onChange={(e) => setReporterContact(e.target.value)}
                  placeholder="Contact phone"
                  className="aegis-input w-full px-3.5 py-2.5"
                />
              </div>
              <AegisButton
                type="submit"
                variant="primary"
                size="md"
                loading={submitting}
                disabled={submitting}
                leftIcon={<Send className="w-3.5 h-3.5" />}
                className="uppercase tracking-[0.06em]"
              >
                {submitting ? 'Sending...' : 'Dispatch SOS Request'}
              </AegisButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <AegisTabs
          size="xs"
          ariaLabel="Filter SOS status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { id: 'all', label: 'All', count: reports.length },
            { id: 'unverified', label: 'Unverified', count: counts.unverified },
            { id: 'verified', label: 'Verified', count: counts.verified },
            { id: 'resolved', label: 'Resolved', count: counts.resolved },
            {
              id: 'rejected',
              label: 'Rejected',
              count: reports.filter((r) => r.status === 'rejected').length,
            },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SOS or location..."
              aria-label="Search SOS requests"
              className="aegis-input w-full pl-9 pr-3 py-2"
            />
          </div>

          <AegisSelect
            ariaLabel="Filter SOS urgency"
            value={urgencyFilter}
            onChange={setUrgencyFilter}
            menuAlign="right"
            className="w-40"
            options={[
              { value: 'all', label: 'All Priorities' },
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />
        </div>
      </div>

      {/* SOS List */}
      {filtered.length === 0 ? (
        <AegisEmptyState
          title="No SOS requests match filters"
          description="Clear search or priority filters to view citizen distress reports."
          actionLabel="Reset filters"
          onAction={() => {
            setStatusFilter('all');
            setUrgencyFilter('all');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((rep, idx) => (
            <AegisCard
              key={rep.id}
              variant={rep.urgency === 'critical' ? 'featured' : 'default'}
              interactive
              reveal
              revealDelayMs={idx * 55}
              className="p-5 flex flex-col justify-between space-y-4 h-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskTierBadge tier={mapUrgencyTier(rep.urgency)} />
                    <span className="font-mono text-[11px] text-[#9AA9A2]">{rep.id}</span>
                    {showDemoBadges && rep.isDemoScenario && (
                      <AegisBadge tone="warning" pill={false}>
                        Demo
                      </AegisBadge>
                    )}
                  </div>

                  <AegisBadge
                    tone={
                      rep.status === 'resolved'
                        ? 'safe'
                        : rep.status === 'verified'
                        ? 'low'
                        : rep.status === 'rejected'
                        ? 'neutral'
                        : 'high'
                    }
                    pill={false}
                  >
                    {rep.status}
                  </AegisBadge>
                </div>

                <h3 className="card-heading text-[#F5F8F6] mb-1.5">{rep.title}</h3>
                <p className="secondary-copy mb-3.5">{rep.description}</p>

                <div className="aegis-well p-3 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 text-[#F5F8F6]/90 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                    <span>
                      {rep.location.name}
                      {rep.location.address ? ` — ${rep.location.address}` : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[#9AA9A2] tabular-nums">
                    <span>
                      Reporter: {rep.reporterName || 'Anonymous'} ({rep.reporterContact || 'N/A'})
                    </span>
                    <span>{formatTimeAgo(rep.reportedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#9AA9A2] tabular-nums">
                  {rep.location.coordinates[0].toFixed(4)}°N,{' '}
                  {rep.location.coordinates[1].toFixed(4)}°E
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {onLocateOnMap && (
                    <AegisButton variant="ghost" size="xs" onClick={onLocateOnMap}>
                      Map Pin
                    </AegisButton>
                  )}
                  {rep.status === 'unverified' && (
                    <>
                      <AegisButton
                        variant="primary"
                        size="xs"
                        onClick={() => onUpdateStatus(rep.id, 'verified')}
                      >
                        Verify &amp; Queue
                      </AegisButton>
                      <AegisButton
                        variant="danger"
                        size="xs"
                        onClick={() => onUpdateStatus(rep.id, 'rejected')}
                      >
                        Reject
                      </AegisButton>
                    </>
                  )}
                  {rep.status !== 'resolved' && rep.status !== 'rejected' && (
                    <AegisButton
                      variant="secondary"
                      size="xs"
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-[#5ED29C]" />}
                      onClick={() => onUpdateStatus(rep.id, 'resolved')}
                    >
                      Resolve
                    </AegisButton>
                  )}
                </div>
              </div>
            </AegisCard>
          ))}
        </div>
      )}
    </div>
  );
};
