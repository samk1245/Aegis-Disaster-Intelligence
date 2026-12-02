import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import {
  CitizenSosReport,
  DisasterIncident,
  EmergencyResource,
  EvacuationRoute,
  FloodRiskZone,
  RescueTeam,
  TheaterMode,
} from '../../types/disaster';
import { getDisasterMeta, formatCompactNumber } from '../../utils/disasterUtils';
import { Layers, Crosshair, Search, MapPin, ChevronDown, X } from 'lucide-react';
import { hudSwapVariants, MOTION_SPRINGS } from '../../utils/motionTokens';
import { PRAYAGRAJ_CENTER } from '../../data/prayagrajData';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface DisasterMapProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (incident: DisasterIncident) => void;
  showRadiusZones: boolean;
  onToggleRadiusZones: () => void;
  showResources: boolean;
  onToggleResources: () => void;
  theater?: TheaterMode;
  floodZones?: FloodRiskZone[];
  showFloodZones?: boolean;
  onToggleFloodZones?: () => void;
  floodSurgeOffsetMeters?: number;
  isFloodSimulation?: boolean;
  evacuationRoutes?: EvacuationRoute[];
  showEvacuationRoutes?: boolean;
  onToggleEvacuationRoutes?: () => void;
  highlightedRouteId?: string | null;
  rescueTeams?: RescueTeam[];
  showRescueTeams?: boolean;
  onToggleRescueTeams?: () => void;
  sosReports?: CitizenSosReport[];
  showSosReports?: boolean;
  onToggleSosReports?: () => void;
  compactHud?: boolean;
}

export const DisasterMap: React.FC<DisasterMapProps> = ({
  incidents,
  resources,
  selectedIncident,
  onSelectIncident,
  showRadiusZones,
  onToggleRadiusZones,
  showResources,
  onToggleResources,
  theater = 'prayagraj',
  floodZones = [],
  showFloodZones = true,
  onToggleFloodZones,
  floodSurgeOffsetMeters = 0,
  isFloodSimulation = false,
  evacuationRoutes = [],
  showEvacuationRoutes = false,
  onToggleEvacuationRoutes,
  highlightedRouteId = null,
  rescueTeams = [],
  showRescueTeams = false,
  onToggleRescueTeams,
  sosReports = [],
  showSosReports = false,
  onToggleSosReports,
  compactHud = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const resourcesLayerRef = useRef<L.LayerGroup | null>(null);
  const floodZonesLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const rescueLayerRef = useRef<L.LayerGroup | null>(null);
  const sosLayerRef = useRef<L.LayerGroup | null>(null);
  const [mapSearch, setMapSearch] = useState('');
  const [mapSearchOpen, setMapSearchOpen] = useState(false);
  const [layersExpanded, setLayersExpanded] = useState(true);
  const [focusedLocationLabel, setFocusedLocationLabel] = useState<string | null>(null);

  const searchableLocations = useMemo(() => {
    const items: { id: string; label: string; kind: string; coords: [number, number]; zoom: number }[] = [];
    incidents.forEach((inc) => {
      if (Array.isArray(inc.location?.coordinates) && inc.location.coordinates.length === 2) {
        items.push({
          id: `inc-${inc.id}`,
          label: `${inc.location.name} — ${inc.title}`,
          kind: 'Incident',
          coords: inc.location.coordinates,
          zoom: 13,
        });
      }
    });
    floodZones.forEach((z) => {
      items.push({
        id: `fz-${z.id}`,
        label: `${z.name} (${z.ward})`,
        kind: 'Flood Zone',
        coords: z.center,
        zoom: 14,
      });
    });
    resources.forEach((r) => {
      items.push({
        id: `res-${r.id}`,
        label: r.name,
        kind: r.category === 'hospital' ? 'Hospital' : 'Shelter',
        coords: r.location.coordinates,
        zoom: 14,
      });
    });
    rescueTeams.forEach((t) => {
      items.push({
        id: `tm-${t.id}`,
        label: `${t.callsign} (${t.assignedSector})`,
        kind: 'Rescue',
        coords: t.coordinates,
        zoom: 14,
      });
    });
    const q = mapSearch.trim().toLowerCase();
    if (!q) return items.slice(0, 6);
    return items.filter((item) => item.label.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q)).slice(0, 7);
  }, [incidents, floodZones, resources, rescueTeams, mapSearch]);

  const handleFlyToLocation = (coords: [number, number], label: string, zoom = 14) => {
    mapInstanceRef.current?.flyTo(coords, zoom, { duration: 0.9 });
    setFocusedLocationLabel(label);
    setMapSearchOpen(false);
    setMapSearch('');
  };

  // Initialize Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter: [number, number] =
      theater === 'prayagraj' ? PRAYAGRAJ_CENTER : [25.0, 45.0];
    const initialZoom = theater === 'prayagraj' ? 12 : 3;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    floodZonesLayerRef.current = L.layerGroup().addTo(map);
    zonesLayerRef.current = L.layerGroup().addTo(map);
    routesLayerRef.current = L.layerGroup().addTo(map);
    resourcesLayerRef.current = L.layerGroup().addTo(map);
    rescueLayerRef.current = L.layerGroup().addTo(map);
    sosLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Recenter when theater changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (theater === 'prayagraj') {
      map.flyTo(PRAYAGRAJ_CENTER, 12, { duration: 1.0 });
    } else {
      map.flyTo([25.0, 45.0], 3, { duration: 1.0 });
    }
  }, [theater]);

  const prevHighlightedRouteIdRef = useRef<string | null>(highlightedRouteId);

  // Update Flood Risk Zones (Prayagraj + Digital Twin Surge Scaling)
  useEffect(() => {
    const layer = floodZonesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showFloodZones || floodZones.length === 0) return;

    const surgeMultiplier = 1 + Math.max(0, floodSurgeOffsetMeters) * 0.22;

    floodZones.forEach((zone) => {
      const effectiveDepth = isFloodSimulation
        ? zone.waterDepthMeters + floodSurgeOffsetMeters * 0.65
        : zone.waterDepthMeters + floodSurgeOffsetMeters;
      const escalatedCritical = isFloodSimulation
        ? effectiveDepth >= 2.3
        : effectiveDepth >= 2.2 || zone.riskLevel === 'critical';
      const escalatedHigh =
        !escalatedCritical &&
        (isFloodSimulation
          ? effectiveDepth >= 1.4
          : effectiveDepth >= 1.3 || zone.riskLevel === 'high');
      const color = escalatedCritical ? '#f43f5e' : escalatedHigh ? '#f59e0b' : '#5ED29C';

      const circle = L.circle(zone.center, {
        radius: Math.round(zone.baseRadiusMeters * surgeMultiplier),
        color,
        weight: 1.5,
        opacity: 0.75,
        fillColor: color,
        fillOpacity: escalatedCritical ? 0.22 : 0.14,
        dashArray: escalatedCritical ? undefined : '4, 4',
      });

      circle.bindPopup(`
        <div class="p-3 text-xs font-sans text-[#F4F7F5] min-w-[210px]">
          <div class="font-mono text-[10px] uppercase tracking-wider mb-1" style="color:${color}">
            FLOOD ZONE • ${escapeHtml(zone.ward)}
          </div>
          <div class="font-bold text-sm mb-1.5">${escapeHtml(zone.name)}</div>
          <div class="grid grid-cols-2 gap-1.5 p-2 rounded bg-[#070B0A] border border-white/10 font-mono text-[10px]">
            <div><span class="text-white/45 block">DEPTH</span><span class="font-bold">${effectiveDepth.toFixed(1)} m</span></div>
            <div><span class="text-white/45 block">POPULATION</span><span class="font-bold">${formatCompactNumber(zone.populationEstimate)}</span></div>
          </div>
        </div>
      `);

      layer.addLayer(circle);
    });
  }, [floodZones, showFloodZones, floodSurgeOffsetMeters, isFloodSimulation]);

  // Update Hazard Markers & Impact Zones
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !markersLayerRef.current || !zonesLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    zonesLayerRef.current.clearLayers();

    incidents.forEach((incident) => {
      const coords = incident.location?.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2) return;
      const meta = getDisasterMeta(incident.type);
      const isCritical = incident.severity === 'critical';
      const isHigh = incident.severity === 'high';
      const isSelected = selectedIncident?.id === incident.id;

      if (showRadiusZones) {
        const radiusMeters = (incident.location.radiusKm || 4) * 1000;
        const circle = L.circle(coords, {
          radius: radiusMeters,
          color: meta.colorHex,
          weight: isSelected ? 2 : 1,
          opacity: 0.65,
          fillColor: meta.colorHex,
          fillOpacity: isCritical ? 0.16 : 0.1,
          dashArray: isCritical ? undefined : '5, 5',
        });
        zonesLayerRef.current?.addLayer(circle);
      }

      const pulseClass = isCritical ? 'pulse-ring-critical' : isHigh ? 'pulse-ring-high' : '';
      const markerHtml = `
        <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
          ${
            isCritical || isHigh
              ? `<div class="absolute -inset-2 rounded-full border ${pulseClass} pointer-events-none" style="border-color: ${meta.colorHex}; background-color: ${meta.colorHex}20;"></div>`
              : ''
          }
          <div class="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#070B0A] border-2 shadow-xl transition-transform duration-200 group-hover:scale-110 ${
            isSelected ? 'ring-2 ring-[#5ED29C] border-white' : ''
          }" style="border-color: ${meta.colorHex};">
            <span class="text-sm select-none">${meta.iconSymbol}</span>
            <span class="absolute -top-1.5 -right-2 px-1.5 text-[9px] font-mono font-bold tabular-nums rounded-full bg-[#0D1412] border text-[#F4F7F5] border-white/20">
              ${incident.threatScore}
            </span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-hazard-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      const marker = L.marker(coords, { icon: customIcon });
      const popupContent = document.createElement('div');
      popupContent.className = 'p-3.5 max-w-[290px] text-[#F4F7F5] text-xs font-sans select-text';
      popupContent.innerHTML = `
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
          <div class="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-wider" style="color: ${meta.colorHex}">
            <span>${meta.iconSymbol}</span>
            <span>${escapeHtml(meta.label)}</span>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
            incident.severity === 'critical'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }">
            ${escapeHtml(incident.severity)}
          </span>
        </div>
        <h4 class="font-bold text-sm text-[#F4F7F5] mb-1 leading-snug">${escapeHtml(incident.title)}</h4>
        <p class="text-white/60 text-[11px] mb-2.5">${escapeHtml(incident.location.name)}, ${escapeHtml(incident.location.country)}</p>
        <div class="grid grid-cols-2 gap-2 p-2 mb-2.5 rounded bg-[#070B0A] border border-white/10 font-mono text-[10px] tabular-nums">
          <div><span class="text-white/45 block">EXPOSED</span><span class="text-rose-300 font-bold">${formatCompactNumber(incident.impact?.affectedPopulation)}</span></div>
          <div><span class="text-white/45 block">RISK SCORE</span><span class="text-[#5ED29C] font-bold">${incident.threatScore}/100</span></div>
        </div>
        <button type="button" data-inspect-btn="true" class="w-full py-1.5 px-3 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
          <span>Open Briefing</span>
          <span>&rarr;</span>
        </button>
      `;

      marker.bindPopup(popupContent, { maxWidth: 300 });
      marker.on('popupopen', () => {
        const btn = popupContent.querySelector<HTMLButtonElement>('[data-inspect-btn="true"]');
        if (btn) {
          btn.onclick = () => onSelectIncident(incident);
        }
      });
      marker.on('click', () => onSelectIncident(incident));

      markersLayerRef.current?.addLayer(marker);
    });
  }, [incidents, selectedIncident, showRadiusZones, onSelectIncident]);

  // Update Shelters & Resources
  useEffect(() => {
    const layer = resourcesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showResources) return;

    resources.forEach((res) => {
      const iconSymbol =
        res.category === 'hospital' ? '🏥' : res.category === 'shelter' ? '🛡️' : '🚤';

      const resIcon = L.divIcon({
        html: `<div class="flex items-center justify-center w-7 h-7 rounded-full bg-[#070B0A] border border-[#5ED29C]/60 shadow-md cursor-pointer hover:scale-110 transition-transform"><span class="text-xs">${iconSymbol}</span></div>`,
        className: 'custom-resource-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(res.location.coordinates, { icon: resIcon });
      marker.bindPopup(`
        <div class="p-3 text-[#F4F7F5] text-xs min-w-[200px]">
          <div class="font-mono text-[10px] text-[#5ED29C] uppercase font-semibold mb-1">${escapeHtml(res.category.replace('_', ' '))}</div>
          <h5 class="font-bold mb-1">${escapeHtml(res.name)}</h5>
          <p class="text-white/55 text-[10px] mb-2">${escapeHtml(res.location.address)}</p>
          <div class="flex justify-between text-[10px] p-1.5 rounded bg-[#070B0A] border border-white/10 font-mono">
            <span>Occupancy</span>
            <span class="font-bold text-[#5ED29C]">${res.capacity.current}/${res.capacity.max}</span>
          </div>
        </div>
      `);
      layer.addLayer(marker);
    });
  }, [resources, showResources]);

  // Update Evacuation Routes
  useEffect(() => {
    const layer = routesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showEvacuationRoutes || evacuationRoutes.length === 0) return;

    evacuationRoutes.forEach((route) => {
      const isHighlighted = highlightedRouteId === route.id;
      const color =
        route.status === 'clear'
          ? '#5ED29C'
          : route.status === 'congested'
          ? '#f59e0b'
          : '#f43f5e';

      const line = L.polyline(route.waypoints, {
        color,
        weight: isHighlighted ? 5 : 3,
        opacity: isHighlighted ? 0.95 : 0.72,
        dashArray: route.status === 'blocked' ? '6, 6' : undefined,
      });

      line.bindPopup(`
        <div class="p-3 text-xs text-[#F4F7F5]">
          <div class="font-mono text-[10px] uppercase mb-1" style="color:${color}">${escapeHtml(route.status)} • ${escapeHtml(route.transportMode)}</div>
          <div class="font-bold mb-1">${escapeHtml(route.name)}</div>
          <div class="text-[11px] text-white/60">${route.distanceKm} km • ~${route.estimatedMinutes} min</div>
        </div>
      `);
      layer.addLayer(line);
      if (isHighlighted) {
        line.bringToFront();
      }
    });
  }, [evacuationRoutes, showEvacuationRoutes, highlightedRouteId]);

  // Fit map bounds when user selects/highlights a new evacuation corridor
  useEffect(() => {
    if (highlightedRouteId && highlightedRouteId !== prevHighlightedRouteIdRef.current) {
      const route = evacuationRoutes.find((r) => r.id === highlightedRouteId);
      if (route && route.waypoints.length > 0 && mapInstanceRef.current) {
        mapInstanceRef.current.fitBounds(L.latLngBounds(route.waypoints), {
          padding: [56, 56],
          maxZoom: 14,
          animate: true,
        });
      }
    }
    prevHighlightedRouteIdRef.current = highlightedRouteId;
  }, [highlightedRouteId, evacuationRoutes]);

  // Update Rescue Teams
  useEffect(() => {
    const layer = rescueLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showRescueTeams || rescueTeams.length === 0) return;

    rescueTeams.forEach((team) => {
      const color =
        team.status === 'deployed'
          ? '#5ED29C'
          : team.status === 'en_route'
          ? '#38bdf8'
          : '#f59e0b';
      const icon = L.divIcon({
        html: `<div class="flex items-center justify-center px-1.5 h-6 rounded-full bg-[#070B0A] border text-[9px] font-mono font-bold shadow cursor-pointer" style="border-color:${color};color:${color};white-space:nowrap;">${escapeHtml(team.agency)}</div>`,
        className: 'custom-rescue-marker',
        iconSize: [52, 24],
        iconAnchor: [26, 12],
      });
      const marker = L.marker(team.coordinates, { icon });
      marker.bindPopup(`
        <div class="p-3 text-xs text-[#F4F7F5]">
          <div class="font-mono text-[10px] uppercase text-[#5ED29C] mb-1">${escapeHtml(team.callsign)} • ${escapeHtml(team.status)}</div>
          <div class="font-bold mb-1">${escapeHtml(team.specialty)}</div>
          <div class="text-[11px] text-white/65">${escapeHtml(team.assignedSector)} (${team.personnelCount} personnel)</div>
        </div>
      `);
      layer.addLayer(marker);
    });
  }, [rescueTeams, showRescueTeams]);

  // Update Citizen SOS Pins
  useEffect(() => {
    const layer = sosLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showSosReports || sosReports.length === 0) return;

    sosReports.forEach((rep) => {
      if (!rep.location?.coordinates) return;
      const isCrit = rep.urgency === 'critical';
      const icon = L.divIcon({
        html: `<div class="flex items-center justify-center w-6 h-6 rounded-full ${
          isCrit ? 'bg-rose-600' : 'bg-amber-500'
        } text-[#070B0A] text-[10px] font-mono font-extrabold border border-white shadow">SOS</div>`,
        className: 'custom-sos-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker(rep.location.coordinates, { icon });
      marker.bindPopup(`
        <div class="p-3 text-xs text-[#F4F7F5] max-w-[220px]">
          <div class="font-mono text-[10px] uppercase text-rose-300 mb-1">CITIZEN SOS • ${escapeHtml(rep.urgency)}</div>
          <div class="font-bold mb-1">${escapeHtml(rep.title)}</div>
          <div class="text-[11px] text-white/60">${escapeHtml(rep.location.name)}</div>
        </div>
      `);
      layer.addLayer(marker);
    });
  }, [sosReports, showSosReports]);

  // Fly to selected incident
  useEffect(() => {
    const coords = selectedIncident?.location?.coordinates;
    if (!mapInstanceRef.current || !Array.isArray(coords) || coords.length !== 2) return;
    const targetZoom = theater === 'prayagraj' && coords[0] > 24.5 && coords[0] < 26.2 ? 13 : 8;
    mapInstanceRef.current.flyTo(coords, targetZoom, {
      duration: 1.1,
      easeLinearity: 0.25,
    });
  }, [selectedIncident, theater]);

  const handleResetView = () => {
    setFocusedLocationLabel(null);
    if (theater === 'prayagraj') {
      mapInstanceRef.current?.flyTo(PRAYAGRAJ_CENTER, 12, { duration: 1.0 });
    } else {
      mapInstanceRef.current?.flyTo([25.0, 45.0], 3, { duration: 1.0 });
    }
  };

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-[#5ED29C]/20 bg-[#070B0A] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.9)]">
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top HUD */}
      <div className="absolute top-3 left-3 right-14 z-[400] flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#070B0A]/92 backdrop-blur-md border border-white/15 text-xs">
          <span className="w-2 h-2 rounded-full bg-[#53D9D0]" />
          <span className="font-jakarta text-[#F5F8F6] text-[11px] font-semibold tracking-wide">
            {theater === 'prayagraj' ? 'PRAYAGRAJ FLOOD MAP' : 'GLOBAL TELEMETRY MAP'}
          </span>
          <span className="text-white/25">|</span>
          <span className="font-mono text-[#5ED29C] font-semibold text-[11px] tabular-nums">
            {incidents.length} HAZARDS
          </span>
        </div>

        {/* Integrated Map Location Search */}
        {!compactHud && (
          <div className="pointer-events-auto relative">
            <div className="flex items-center bg-[#0D1412]/92 backdrop-blur-md border border-white/15 focus-within:border-[#53D9D0]/60 rounded-lg px-2.5 py-1 text-xs">
              <Search className="w-3.5 h-3.5 text-[#53D9D0] shrink-0 mr-1.5" />
              <input
                type="text"
                value={mapSearch}
                onFocus={() => setMapSearchOpen(true)}
                onChange={(e) => {
                  setMapSearch(e.target.value);
                  setMapSearchOpen(true);
                }}
                placeholder="Jump to sector, shelter, team..."
                aria-label="Search map locations"
                className="bg-transparent text-[#F5F8F6] placeholder-[#A5B3AC]/70 focus:outline-none text-[11px] w-40 sm:w-48"
              />
              {(mapSearch || mapSearchOpen) && (
                <button
                  type="button"
                  onClick={() => {
                    setMapSearch('');
                    setMapSearchOpen(false);
                  }}
                  aria-label="Close location search"
                  className="text-[#A5B3AC] hover:text-white ml-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {mapSearchOpen && searchableLocations.length > 0 && (
              <div className="absolute left-0 mt-1.5 w-72 max-w-[82vw] rounded-xl bg-[#0D1412]/98 backdrop-blur-md border border-[#5ED29C]/30 shadow-2xl overflow-hidden z-[450]">
                <div className="max-h-56 overflow-y-auto divide-y divide-white/[0.07]">
                  {searchableLocations.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleFlyToLocation(loc.coords, loc.label, loc.zoom)}
                      className="w-full text-left px-3 py-2 hover:bg-[#10251D] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />
                        <span className="text-[11px] font-medium text-[#F5F8F6] truncate">
                          {loc.label}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#070B0A] text-[#53D9D0] border border-white/10 shrink-0">
                        {loc.kind}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleResetView}
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1412]/90 hover:bg-[#10251D] text-[#F5F8F6]/85 hover:text-[#9AF0C5] border border-white/15 text-xs transition-colors cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5 text-[#5ED29C]" />
          <span className="text-[11px] font-medium hidden sm:inline">Reset View</span>
        </button>

        <AnimatePresence mode="wait" initial={false}>
          {(focusedLocationLabel ||
            (selectedIncident &&
              Array.isArray(selectedIncident.location?.coordinates) &&
              selectedIncident.location.coordinates.length === 2)) && (
            <motion.div
              key={focusedLocationLabel || selectedIncident?.id}
              variants={hudSwapVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="pointer-events-auto hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0D1412]/90 backdrop-blur-md border border-[#5ED29C]/35 text-[10px] font-mono text-[#F5F8F6]/85 tabular-nums"
            >
              <span className="text-[#53D9D0] font-bold">FOCUS:</span>
              <span className="text-[#F5F8F6] font-semibold max-w-[180px] truncate">
                {focusedLocationLabel || selectedIncident?.location.name}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom-Left Layer Controls */}
      {!compactHud && (
        <div className="absolute bottom-3 left-3 z-[400] flex flex-col gap-1 p-2.5 rounded-xl bg-[#070B0A]/94 backdrop-blur-md border border-[#5ED29C]/20 text-xs max-w-[235px]">
          <button
            type="button"
            onClick={() => setLayersExpanded((v) => !v)}
            className="text-[10px] font-jakarta font-bold text-[#A5B3AC] hover:text-[#F5F8F6] uppercase tracking-wider px-1 pb-1 flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-[#53D9D0]" />
              <span>Map Layers</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                layersExpanded ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {layersExpanded && (
            <div className="pt-1 border-t border-white/10 space-y-0.5">
              <LayerToggle
                label="Hazard Impact Radii"
                colorClass="bg-rose-400"
                checked={showRadiusZones}
                onChange={onToggleRadiusZones}
              />
              <LayerToggle
                label="Shelters & Hospitals"
                colorClass="bg-[#5ED29C]"
                checked={showResources}
                onChange={onToggleResources}
              />
              {onToggleFloodZones && (
                <LayerToggle
                  label="Flood-Risk Zones"
                  colorClass="bg-amber-400"
                  checked={showFloodZones}
                  onChange={onToggleFloodZones}
                />
              )}
              {onToggleEvacuationRoutes && (
                <LayerToggle
                  label="Evacuation Routes"
                  colorClass="bg-[#53D9D0]"
                  checked={showEvacuationRoutes}
                  onChange={onToggleEvacuationRoutes}
                />
              )}
              {onToggleRescueTeams && (
                <LayerToggle
                  label="Rescue Units"
                  colorClass="bg-sky-400"
                  checked={showRescueTeams}
                  onChange={onToggleRescueTeams}
                />
              )}
              {onToggleSosReports && (
                <LayerToggle
                  label="Citizen SOS Pins"
                  colorClass="bg-rose-500"
                  checked={showSosReports}
                  onChange={onToggleSosReports}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Right Severity Legend */}
      <div className="absolute bottom-3 right-3 z-[400] hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#070B0A]/92 backdrop-blur-md border border-white/15 text-[10px] font-mono">
        <span className="text-white/45 uppercase font-semibold">Severity:</span>
        <span className="flex items-center gap-1 text-rose-300">
          <span className="w-2 h-2 rounded-full bg-rose-400" />
          Critical
        </span>
        <span className="flex items-center gap-1 text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          High
        </span>
        <span className="flex items-center gap-1 text-[#5ED29C]">
          <span className="w-2 h-2 rounded-full bg-[#5ED29C]" />
          Monitored
        </span>
      </div>
    </div>
  );
};

interface LayerToggleProps {
  label: string;
  colorClass: string;
  checked: boolean;
  onChange: () => void;
}

const LayerToggle: React.FC<LayerToggleProps> = ({ label, colorClass, checked, onChange }) => (
  <label className="flex items-center justify-between gap-3 px-1.5 py-1 rounded hover:bg-white/[0.05] cursor-pointer select-none">
    <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
    <span className="text-white/80 text-[11px] flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-full ${colorClass}`} />
      <span>{label}</span>
    </span>
    <span
      className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
        checked ? 'bg-[#5ED29C] justify-end' : 'bg-[#121C18] border border-white/15 justify-start'
      }`}
    >
      <motion.span
        layout
        transition={MOTION_SPRINGS.toggle}
        className={`w-3 h-3 rounded-full shadow-sm ${checked ? 'bg-[#070B0A]' : 'bg-white/70'}`}
      />
    </span>
  </label>
);
