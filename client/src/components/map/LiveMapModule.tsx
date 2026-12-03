import React, { useMemo, useState } from 'react';
import { Filter, Globe2, Map as MapIcon, MapPin, Search } from 'lucide-react';
import {
  CitizenSosReport,
  DisasterIncident,
  DisasterType,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
  RescueTeam,
  SeverityLevel,
  TheaterMode,
} from '../../types/disaster';
import { DisasterMap } from './DisasterMap';
import { PageHeader } from '../common/PageHeader';
import { ScrollReveal } from '../common/ScrollReveal';
import { AegisTabs } from '../common/AegisTabs';
import { AegisSelect } from '../common/AegisSelect';
import { AegisButton } from '../common/AegisButton';
import { AegisCard } from '../common/AegisCard';
import { RiskTierBadge } from '../common/AegisBadge';
import { DisasterTypeIcon } from '../common/DisasterIcon';

interface LiveMapModuleProps {
  theater: TheaterMode;
  onTheaterChange: (theater: TheaterMode) => void;
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (inc: DisasterIncident) => void;
  onOpenIncidentModal: (inc: DisasterIncident) => void;
  floodZones: FloodRiskZone[];
  evacuationRoutes: EvacuationRoute[];
  rescueTeams: RescueTeam[];
  sosReports: CitizenSosReport[];
}

export const LiveMapModule: React.FC<LiveMapModuleProps> = ({
  theater,
  onTheaterChange,
  incidents,
  resources,
  selectedIncident,
  onSelectIncident,
  onOpenIncidentModal,
  floodZones,
  evacuationRoutes,
  rescueTeams,
  sosReports,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<DisasterType | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [showRadiusZones, setShowRadiusZones] = useState(true);
  const [showResources, setShowResources] = useState(true);
  const [showFloodZones, setShowFloodZones] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRescue, setShowRescue] = useState(true);
  const [showSos, setShowSos] = useState(true);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents.filter((inc) => {
      const matchesType = typeFilter === 'all' || inc.type === typeFilter;
      const matchesSeverity = severityFilter === 'all' || inc.severity === severityFilter;
      const matchesQ =
        !q ||
        inc.title.toLowerCase().includes(q) ||
        inc.location.name.toLowerCase().includes(q) ||
        inc.location.country.toLowerCase().includes(q);
      return matchesType && matchesSeverity && matchesQ;
    });
  }, [incidents, searchQuery, typeFilter, severityFilter]);

  const hazardOptions = useMemo(
    () => [
      { value: 'all' as const, label: 'All Hazards' },
      { value: 'flood' as const, label: 'Flood' },
      { value: 'cyclone' as const, label: 'Cyclone' },
      { value: 'earthquake' as const, label: 'Earthquake' },
      { value: 'wildfire' as const, label: 'Wildfire' },
      { value: 'landslide' as const, label: 'Landslide' },
      { value: 'severe_weather' as const, label: 'Severe Weather' },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <PageHeader
        compact
        icon={<MapIcon className="w-3.5 h-3.5" />}
        eyebrow="Geospatial Situational Display"
        title="Live Interactive Operations Map"
        description="Inspect hazard perimeters, flood-risk contours, shelters, rescue squads, evacuation corridors, and Citizen SOS beacons."
        actions={
          <>
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter markers..."
                aria-label="Filter map markers"
                className="aegis-input w-full pl-9 pr-3 py-2"
              />
            </div>

            <AegisSelect
              ariaLabel="Filter hazard type"
              icon={<Filter className="w-3.5 h-3.5" />}
              options={hazardOptions}
              value={typeFilter}
              onChange={(v) => setTypeFilter(v)}
              className="w-40"
            />

            <AegisButton
              variant="secondary"
              size="sm"
              leftIcon={
                theater === 'prayagraj' ? (
                  <Globe2 className="w-3.5 h-3.5 text-[#53D9D0]" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-[#5ED29C]" />
                )
              }
              onClick={() => onTheaterChange(theater === 'prayagraj' ? 'global' : 'prayagraj')}
            >
              {theater === 'prayagraj' ? 'Global Feed' : 'Prayagraj Basin'}
            </AegisButton>
          </>
        }
      />

      {/* Severity Strip & Quick Marker Jump Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <AegisTabs
          size="xs"
          ariaLabel="Filter map severity"
          value={severityFilter}
          onChange={setSeverityFilter}
          options={[
            { id: 'all', label: 'All Tiers', count: incidents.length },
            {
              id: 'critical',
              label: 'Critical',
              count: incidents.filter((i) => i.severity === 'critical').length,
            },
            {
              id: 'high',
              label: 'High',
              count: incidents.filter((i) => i.severity === 'high').length,
            },
            {
              id: 'moderate',
              label: 'Moderate',
              count: incidents.filter((i) => i.severity === 'moderate').length,
            },
            {
              id: 'low',
              label: 'Low',
              count: incidents.filter((i) => i.severity === 'low').length,
            },
          ]}
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          {filteredIncidents.slice(0, 4).map((inc) => {
            const active = selectedIncident?.id === inc.id;
            return (
              <button
                key={inc.id}
                type="button"
                onClick={() => onSelectIncident(inc)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-colors shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#10251D] border-[#5ED29C]/50 text-[#F5F8F6]'
                    : 'bg-[#0D1412] border-white/10 text-[#9AA9A2] hover:text-[#F5F8F6] hover:border-white/20'
                }`}
              >
                <DisasterTypeIcon type={inc.type} className="w-3.5 h-3.5 text-[#53D9D0]" />
                <span className="truncate max-w-[140px] font-medium">{inc.location.name}</span>
                <RiskTierBadge tier={inc.severity} dot={false} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Map + Optional Selected Incident Quick Strip */}
      <ScrollReveal yOffset={16} durationMs={520}>
        <div className="h-[560px] sm:h-[650px]">
          <DisasterMap
            incidents={filteredIncidents}
            resources={resources}
            selectedIncident={selectedIncident}
            onSelectIncident={(inc) => {
              onSelectIncident(inc);
              onOpenIncidentModal(inc);
            }}
            showRadiusZones={showRadiusZones}
            onToggleRadiusZones={() => setShowRadiusZones((v) => !v)}
            showResources={showResources}
            onToggleResources={() => setShowResources((v) => !v)}
            theater={theater}
            floodZones={theater === 'prayagraj' ? floodZones : []}
            showFloodZones={showFloodZones}
            onToggleFloodZones={() => setShowFloodZones((v) => !v)}
            evacuationRoutes={theater === 'prayagraj' ? evacuationRoutes : []}
            showEvacuationRoutes={showRoutes}
            onToggleEvacuationRoutes={() => setShowRoutes((v) => !v)}
            rescueTeams={theater === 'prayagraj' ? rescueTeams : []}
            showRescueTeams={showRescue}
            onToggleRescueTeams={() => setShowRescue((v) => !v)}
            sosReports={sosReports}
            showSosReports={showSos}
            onToggleSosReports={() => setShowSos((v) => !v)}
          />
        </div>
      </ScrollReveal>

      {selectedIncident && (
        <AegisCard className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <RiskTierBadge tier={selectedIncident.severity} />
              <span className="font-mono text-[11px] text-[#53D9D0]">
                {selectedIncident.location.name}, {selectedIncident.location.country}
              </span>
            </div>
            <p className="card-heading text-[#F5F8F6] truncate">{selectedIncident.title}</p>
          </div>
          <AegisButton
            variant="primary"
            size="sm"
            onClick={() => onOpenIncidentModal(selectedIncident)}
            className="shrink-0"
          >
            Inspect Full Briefing
          </AegisButton>
        </AegisCard>
      )}
    </div>
  );
};
