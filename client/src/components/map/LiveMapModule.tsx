import React, { useMemo, useState } from 'react';
import { Filter, Map as MapIcon, Search } from 'lucide-react';
import {
  CitizenSosReport,
  DisasterIncident,
  DisasterType,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
  RescueTeam,
  TheaterMode,
} from '../../types/disaster';
import { DisasterMap } from './DisasterMap';
import { PageHeader } from '../common/PageHeader';
import { ScrollReveal } from '../common/ScrollReveal';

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
  const [showRadiusZones, setShowRadiusZones] = useState(true);
  const [showResources, setShowResources] = useState(true);
  const [showFloodZones, setShowFloodZones] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRescue, setShowRescue] = useState(true);
  const [showSos, setShowSos] = useState(true);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return incidents.filter((inc) => {
      const matchesType = typeFilter === 'all' || inc.type === typeFilter;
      const matchesQ =
        !q ||
        inc.title.toLowerCase().includes(q) ||
        inc.location.name.toLowerCase().includes(q);
      return matchesType && matchesQ;
    });
  }, [incidents, searchQuery, typeFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<MapIcon className="w-3.5 h-3.5" />}
        eyebrow="GEOSPATIAL SITUATIONAL DISPLAY"
        title="Live Interactive Operations Map"
        description="Inspect active disaster perimeters, flood-risk contours, shelters, rescue units, evacuation corridors, and Citizen SOS pins."
        actions={
          <>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter markers..."
                className="aegis-input pl-9 pr-3 py-2"
              />
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#070B0A] border border-white/12 text-xs">
              <Filter className="w-3.5 h-3.5 text-[#5ED29C]" />
              <select
                aria-label="Filter hazard type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as DisasterType | 'all')}
                className="bg-transparent text-[#F4F7F5] focus:outline-none text-xs cursor-pointer"
              >
                <option value="all" className="bg-[#0D1412]">All Hazards</option>
                <option value="flood" className="bg-[#0D1412]">Flood</option>
                <option value="cyclone" className="bg-[#0D1412]">Cyclone</option>
                <option value="earthquake" className="bg-[#0D1412]">Earthquake</option>
                <option value="wildfire" className="bg-[#0D1412]">Wildfire</option>
                <option value="landslide" className="bg-[#0D1412]">Landslide</option>
                <option value="severe_weather" className="bg-[#0D1412]">Severe Weather</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => onTheaterChange(theater === 'prayagraj' ? 'global' : 'prayagraj')}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl border-[#5ED29C]/35 text-[#5ED29C] text-xs cursor-pointer"
            >
              {theater === 'prayagraj' ? 'Switch to Global' : 'Focus Prayagraj'}
            </button>
          </>
        }
      />

      <ScrollReveal yOffset={20} durationMs={600}>
        <div className="h-[580px] sm:h-[680px]">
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
            floodZones={floodZones}
            showFloodZones={showFloodZones}
            onToggleFloodZones={() => setShowFloodZones((v) => !v)}
            evacuationRoutes={evacuationRoutes}
            showEvacuationRoutes={showRoutes}
            onToggleEvacuationRoutes={() => setShowRoutes((v) => !v)}
            rescueTeams={rescueTeams}
            showRescueTeams={showRescue}
            onToggleRescueTeams={() => setShowRescue((v) => !v)}
            sosReports={sosReports}
            showSosReports={showSos}
            onToggleSosReports={() => setShowSos((v) => !v)}
          />
        </div>
      </ScrollReveal>
    </div>
  );
};
