import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import {
  getDisasterMeta,
  getResourceCategoryMeta,
  getRiskTierMeta,
  formatCompactNumber,
} from '../../utils/disasterUtils';
import {
  Layers,
  Crosshair,
  Search,
  MapPin,
  ChevronDown,
  X,
  Plus,
  Minus,
  Map as MapIcon,
  Maximize2,
} from 'lucide-react';
import { hudSwapVariants, MOTION_SPRINGS } from '../../utils/motionTokens';
import { PRAYAGRAJ_CENTER } from '../../data/prayagrajData';

type MapBasemap = 'dark' | 'satellite' | 'osm';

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
  showRadiusZones?: boolean;
  onToggleRadiusZones?: () => void;
  showResources?: boolean;
  onToggleResources?: () => void;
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
  showRadiusZones: showRadiusZonesProp = true,
  onToggleRadiusZones,
  showResources: showResourcesProp = true,
  onToggleResources,
  theater = 'prayagraj',
  floodZones = [],
  showFloodZones: showFloodZonesProp = true,
  onToggleFloodZones,
  floodSurgeOffsetMeters = 0,
  isFloodSimulation = false,
  evacuationRoutes = [],
  showEvacuationRoutes: showEvacuationRoutesProp = false,
  onToggleEvacuationRoutes,
  highlightedRouteId = null,
  rescueTeams = [],
  showRescueTeams: showRescueTeamsProp = false,
  onToggleRescueTeams,
  sosReports = [],
  showSosReports: showSosReportsProp = false,
  onToggleSosReports,
  compactHud = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const resourcesLayerRef = useRef<L.LayerGroup | null>(null);
  const floodZonesLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const rescueLayerRef = useRef<L.LayerGroup | null>(null);
  const sosLayerRef = useRef<L.LayerGroup | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Local fallback toggles when a parent does not pass an explicit toggle handler
  const [localRadius, setLocalRadius] = useState(showRadiusZonesProp);
  const [localResources, setLocalResources] = useState(showResourcesProp);
  const [localFloodZones, setLocalFloodZones] = useState(showFloodZonesProp);
  const [localRoutes, setLocalRoutes] = useState(showEvacuationRoutesProp);
  const [localRescue, setLocalRescue] = useState(showRescueTeamsProp);
  const [localSos, setLocalSos] = useState(showSosReportsProp);

  const showRadiusZones = onToggleRadiusZones ? showRadiusZonesProp : localRadius;
  const showResources = onToggleResources ? showResourcesProp : localResources;
  const showFloodZones = onToggleFloodZones ? showFloodZonesProp : localFloodZones;
  const showEvacuationRoutes = onToggleEvacuationRoutes ? showEvacuationRoutesProp : localRoutes;
  const showRescueTeams = onToggleRescueTeams ? showRescueTeamsProp : localRescue;
  const showSosReports = onToggleSosReports ? showSosReportsProp : localSos;

  const toggleRadiusZones = onToggleRadiusZones || (() => setLocalRadius((v) => !v));
  const toggleResources = onToggleResources || (() => setLocalResources((v) => !v));
  const toggleFloodZones = onToggleFloodZones || (() => setLocalFloodZones((v) => !v));
  const toggleEvacuationRoutes =
    onToggleEvacuationRoutes || (() => setLocalRoutes((v) => !v));
  const toggleRescueTeams = onToggleRescueTeams || (() => setLocalRescue((v) => !v));
  const toggleSosReports = onToggleSosReports || (() => setLocalSos((v) => !v));

  const [basemap, setBasemap] = useState<MapBasemap>('dark');
  const [mapSearch, setMapSearch] = useState('');
  const [mapSearchOpen, setMapSearchOpen] = useState(false);
  const [layersExpanded, setLayersExpanded] = useState(false);
  const [legendExpanded, setLegendExpanded] = useState(true);
  const [focusedLocationLabel, setFocusedLocationLabel] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(theater === 'prayagraj' ? 12 : 3);

  const searchableLocations = useMemo(() => {
    const items: {
      id: string;
      label: string;
      kind: string;
      coords: [number, number];
      zoom: number;
    }[] = [];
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
    return items
      .filter(
        (item) => item.label.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [incidents, floodZones, resources, rescueTeams, mapSearch]);

  const handleFlyToLocation = useCallback(
    (coords: [number, number], label: string, zoom = 14) => {
      mapInstanceRef.current?.flyTo(coords, zoom, { duration: 0.85 });
      setFocusedLocationLabel(label);
      setMapSearchOpen(false);
      setMapSearch('');
    },
    []
  );

  // Close search dropdown on outside click
  useEffect(() => {
    if (!mapSearchOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setMapSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [mapSearchOpen]);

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
      zoomSnap: 0.5,
      wheelDebounceTime: 40,
    });

    const darkLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        subdomains: 'abcd',
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19,
      }
    ).addTo(map);
    tileLayerRef.current = darkLayer;

    floodZonesLayerRef.current = L.layerGroup().addTo(map);
    zonesLayerRef.current = L.layerGroup().addTo(map);
    routesLayerRef.current = L.layerGroup().addTo(map);
    resourcesLayerRef.current = L.layerGroup().addTo(map);
    rescueLayerRef.current = L.layerGroup().addTo(map);
    sosLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    const onZoom = () => setZoomLevel(Math.round(map.getZoom() * 10) / 10);
    map.on('zoomend', onZoom);

    mapInstanceRef.current = map;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      map.off('zoomend', onZoom);
      resizeObserver?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Swap Basemap cleanly
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    let url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    let options: L.TileLayerOptions = {
      subdomains: 'abcd',
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    };

    if (basemap === 'satellite') {
      url =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      options = {
        attribution: '&copy; Esri World Imagery',
        maxZoom: 18,
      };
    } else if (basemap === 'osm') {
      url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      options = {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      };
    }

    tileLayerRef.current = L.tileLayer(url, options).addTo(map);
    tileLayerRef.current.bringToBack();
  }, [basemap]);

  // Recenter when theater changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    setFocusedLocationLabel(null);
    if (theater === 'prayagraj') {
      map.flyTo(PRAYAGRAJ_CENTER, 12, { duration: 0.9 });
    } else {
      map.flyTo([25.0, 45.0], 3, { duration: 0.9 });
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
      const tier =
        effectiveDepth >= 2.3 || (!isFloodSimulation && zone.riskLevel === 'critical')
          ? 'critical'
          : effectiveDepth >= 1.4 || (!isFloodSimulation && zone.riskLevel === 'high')
          ? 'high'
          : effectiveDepth >= 0.7 || (!isFloodSimulation && zone.riskLevel === 'moderate')
          ? 'moderate'
          : 'low';
      const tierMeta = getRiskTierMeta(tier);

      const circle = L.circle(zone.center, {
        radius: Math.round(zone.baseRadiusMeters * surgeMultiplier),
        color: tierMeta.hex,
        weight: tier === 'critical' ? 2 : 1.5,
        opacity: 0.82,
        fillColor: tierMeta.hex,
        fillOpacity: tier === 'critical' ? 0.22 : tier === 'high' ? 0.16 : 0.12,
        dashArray: tier === 'critical' ? undefined : '5, 5',
      });

      circle.bindPopup(`
        <div class="p-3.5 text-xs font-sans text-[#F5F8F6] min-w-[220px]">
          <div class="font-mono text-[10px] uppercase tracking-wider font-semibold mb-1" style="color:${tierMeta.hex}">
            ${escapeHtml(tierMeta.label)} FLOOD ZONE • ${escapeHtml(zone.ward)}
          </div>
          <div class="font-semibold text-sm mb-2">${escapeHtml(zone.name)}</div>
          <div class="grid grid-cols-2 gap-2 p-2 rounded-lg bg-[#070B0A] border border-white/10 font-mono text-[10px]">
            <div><span class="text-[#9AA9A2] block">WATER DEPTH</span><span class="font-bold text-[#F5F8F6]">${effectiveDepth.toFixed(1)} m</span></div>
            <div><span class="text-[#9AA9A2] block">EXPOSED</span><span class="font-bold text-[#53D9D0]">${formatCompactNumber(zone.populationEstimate)}</span></div>
          </div>
        </div>
      `);

      layer.addLayer(circle);
    });
  }, [floodZones, showFloodZones, floodSurgeOffsetMeters, isFloodSimulation]);

  // Update Hazard Markers & Impact Zones with crisp SVG icons
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !markersLayerRef.current || !zonesLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    zonesLayerRef.current.clearLayers();

    incidents.forEach((incident) => {
      const coords = incident.location?.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2) return;
      const meta = getDisasterMeta(incident.type);
      const tierMeta = getRiskTierMeta(incident.severity);
      const isCritical = incident.severity === 'critical';
      const isHigh = incident.severity === 'high';
      const isSelected = selectedIncident?.id === incident.id;

      if (showRadiusZones) {
        const radiusMeters = (incident.location.radiusKm || 4) * 1000;
        const circle = L.circle(coords, {
          radius: radiusMeters,
          color: tierMeta.hex,
          weight: isSelected ? 2 : 1,
          opacity: isSelected ? 0.85 : 0.55,
          fillColor: tierMeta.hex,
          fillOpacity: isCritical ? 0.14 : 0.08,
          dashArray: isCritical ? undefined : '5, 5',
        });
        zonesLayerRef.current?.addLayer(circle);
      }

      const pulseClass = isCritical ? 'pulse-ring-critical' : isHigh ? 'pulse-ring-high' : '';
      const markerHtml = `
        <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
          ${
            isCritical || isHigh
              ? `<div class="absolute -inset-2.5 rounded-full border ${pulseClass} pointer-events-none" style="border-color: ${tierMeta.hex}; background-color: ${tierMeta.hex}18;"></div>`
              : ''
          }
          <div class="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#070B0A] border-2 shadow-xl transition-transform duration-200 group-hover:scale-110 ${
            isSelected ? 'ring-2 ring-[#9AF0C5] border-white' : ''
          }" style="border-color: ${tierMeta.hex}; box-shadow: 0 0 18px -4px ${tierMeta.hex}66;">
            <svg viewBox="0 0 24 24" fill="none" stroke="${meta.colorHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
              ${meta.svgPath}
            </svg>
            <span class="absolute -top-1.5 -right-2 px-1.5 text-[9px] font-mono font-bold tabular-nums rounded-full bg-[#0D1412] border text-[#F5F8F6]" style="border-color: ${tierMeta.hex}66;">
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
      popupContent.className = 'p-3.5 max-w-[290px] text-[#F5F8F6] text-xs font-sans select-text';
      popupContent.innerHTML = `
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
          <div class="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-wider" style="color: ${meta.colorHex}">
            <svg viewBox="0 0 24 24" fill="none" stroke="${meta.colorHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13">${meta.svgPath}</svg>
            <span>${escapeHtml(meta.label)}</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border" style="color:${tierMeta.hex}; border-color:${tierMeta.hex}55; background:${tierMeta.hex}1a;">
            ${escapeHtml(tierMeta.label)}
          </span>
        </div>
        <h4 class="font-semibold text-sm text-[#F5F8F6] mb-1 leading-snug">${escapeHtml(incident.title)}</h4>
        <p class="text-[#9AA9A2] text-[11px] mb-2.5">${escapeHtml(incident.location.name)}, ${escapeHtml(incident.location.country)}</p>
        <div class="grid grid-cols-2 gap-2 p-2 mb-2.5 rounded-lg bg-[#070B0A] border border-white/10 font-mono text-[10px] tabular-nums">
          <div><span class="text-[#9AA9A2] block">EXPOSED</span><span class="text-rose-300 font-bold">${formatCompactNumber(incident.impact?.affectedPopulation)}</span></div>
          <div><span class="text-[#9AA9A2] block">RISK SCORE</span><span class="text-[#5ED29C] font-bold">${incident.threatScore}/100</span></div>
        </div>
        <button type="button" data-inspect-btn="true" class="w-full py-2 px-3 rounded-lg bg-[#5ED29C] hover:bg-[#9AF0C5] text-[#070B0A] font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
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

  // Update Shelters & Resources with crisp SVG icons
  useEffect(() => {
    const layer = resourcesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showResources) return;

    resources.forEach((res) => {
      const catMeta = getResourceCategoryMeta(res.category);
      const statusHex =
        res.status === 'full'
          ? '#F43F5E'
          : res.status === 'near_capacity'
          ? '#F97316'
          : '#5ED29C';

      const resIcon = L.divIcon({
        html: `
          <div class="flex items-center justify-center w-7 h-7 rounded-lg bg-[#070B0A]/95 border shadow-md cursor-pointer hover:scale-110 transition-transform" style="border-color: ${statusHex}99;">
            <svg viewBox="0 0 24 24" fill="none" stroke="${statusHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
              ${catMeta.svgPath}
            </svg>
          </div>
        `,
        className: 'custom-resource-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(res.location.coordinates, { icon: resIcon });
      marker.bindPopup(`
        <div class="p-3.5 text-[#F5F8F6] text-xs min-w-[210px]">
          <div class="font-mono text-[10px] uppercase font-semibold mb-1" style="color:${statusHex}">${escapeHtml(catMeta.label)}</div>
          <h5 class="font-semibold text-sm mb-1">${escapeHtml(res.name)}</h5>
          <p class="text-[#9AA9A2] text-[11px] mb-2.5">${escapeHtml(res.location.address)}</p>
          <div class="flex justify-between text-[11px] p-2 rounded-lg bg-[#070B0A] border border-white/10 font-mono">
            <span class="text-[#9AA9A2]">Occupancy</span>
            <span class="font-bold" style="color:${statusHex}">${res.capacity.current}/${res.capacity.max}</span>
          </div>
        </div>
      `);
      layer.addLayer(marker);
    });
  }, [resources, showResources]);

  // Update Evacuation Routes with luminous halo + corridor line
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
          ? '#F97316'
          : '#F43F5E';

      if (isHighlighted) {
        const halo = L.polyline(route.waypoints, {
          color,
          weight: 10,
          opacity: 0.22,
        });
        layer.addLayer(halo);
      }

      const line = L.polyline(route.waypoints, {
        color,
        weight: isHighlighted ? 4.5 : 3,
        opacity: isHighlighted ? 0.98 : 0.78,
        dashArray: route.status === 'blocked' ? '6, 6' : route.status === 'congested' ? '8, 4' : undefined,
      });

      line.bindPopup(`
        <div class="p-3.5 text-xs text-[#F5F8F6] min-w-[200px]">
          <div class="font-mono text-[10px] uppercase font-bold mb-1" style="color:${color}">${escapeHtml(route.status)} • ${escapeHtml(route.transportMode)}</div>
          <div class="font-semibold text-sm mb-1">${escapeHtml(route.name)}</div>
          <div class="text-[11px] font-mono text-[#9AA9A2]">${route.distanceKm} km • ~${route.estimatedMinutes} min</div>
        </div>
      `);
      layer.addLayer(line);
      if (isHighlighted) {
        line.bringToFront();
      }
    });
  }, [evacuationRoutes, showEvacuationRoutes, highlightedRouteId]);

  // Fit map bounds when user highlights an evacuation corridor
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
          ? '#53D9D0'
          : '#F97316';
      const icon = L.divIcon({
        html: `
          <div class="flex items-center gap-1 px-2 h-6 rounded-full bg-[#070B0A]/95 border text-[9px] font-mono font-bold shadow-lg cursor-pointer" style="border-color:${color};color:${color};white-space:nowrap;">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:${color};"></span>
            <span>${escapeHtml(team.agency)}</span>
          </div>
        `,
        className: 'custom-rescue-marker',
        iconSize: [64, 24],
        iconAnchor: [32, 12],
      });
      const marker = L.marker(team.coordinates, { icon });
      marker.bindPopup(`
        <div class="p-3.5 text-xs text-[#F5F8F6] min-w-[200px]">
          <div class="font-mono text-[10px] uppercase font-bold mb-1" style="color:${color}">${escapeHtml(team.callsign)} • ${escapeHtml(team.status.replace('_', ' '))}</div>
          <div class="font-semibold text-sm mb-1">${escapeHtml(team.specialty)}</div>
          <div class="text-[11px] text-[#9AA9A2]">${escapeHtml(team.assignedSector)} (${team.personnelCount} personnel)</div>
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
      const color = isCrit ? '#F43F5E' : '#F97316';
      const icon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            ${
              rep.status !== 'resolved'
                ? `<div class="absolute -inset-1.5 rounded-full border ${isCrit ? 'pulse-ring-critical' : 'pulse-ring-high'}" style="border-color:${color};"></div>`
                : ''
            }
            <div class="relative flex items-center justify-center px-1.5 h-5 rounded-full text-[#070B0A] text-[9px] font-mono font-extrabold border border-white/80 shadow" style="background-color:${color};">
              SOS
            </div>
          </div>
        `,
        className: 'custom-sos-marker',
        iconSize: [30, 20],
        iconAnchor: [15, 10],
      });
      const marker = L.marker(rep.location.coordinates, { icon });
      marker.bindPopup(`
        <div class="p-3.5 text-xs text-[#F5F8F6] max-w-[225px]">
          <div class="font-mono text-[10px] uppercase font-bold mb-1" style="color:${color}">CITIZEN SOS • ${escapeHtml(rep.urgency)}</div>
          <div class="font-semibold text-sm mb-1">${escapeHtml(rep.title)}</div>
          <div class="text-[11px] text-[#9AA9A2]">${escapeHtml(rep.location.name)}</div>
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
      duration: 1.0,
      easeLinearity: 0.25,
    });
  }, [selectedIncident, theater]);

  const handleResetView = () => {
    setFocusedLocationLabel(null);
    if (theater === 'prayagraj') {
      mapInstanceRef.current?.flyTo(PRAYAGRAJ_CENTER, 12, { duration: 0.9 });
    } else {
      mapInstanceRef.current?.flyTo([25.0, 45.0], 3, { duration: 0.9 });
    }
  };

  const handleFitIncidents = () => {
    const valid = incidents
      .map((i) => i.location?.coordinates)
      .filter((c): c is [number, number] => Array.isArray(c) && c.length === 2);
    if (valid.length > 0 && mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(L.latLngBounds(valid), {
        padding: [48, 48],
        maxZoom: 13,
        animate: true,
      });
    }
  };

  const mapFilterClass =
    basemap === 'satellite'
      ? 'aegis-map-satellite'
      : basemap === 'osm'
      ? 'aegis-map-osm-fallback'
      : 'aegis-map-dark';

  return (
    <div
      className={`relative isolate z-0 w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-[#5ED29C]/20 bg-[#070B0A] shadow-[0_18px_42px_-22px_rgba(0,0,0,0.92)] ${mapFilterClass}`}
    >
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top Left HUD: Status + Search + Focus */}
      <div className="absolute top-3 left-3 right-28 z-[400] flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070B0A]/92 backdrop-blur-md border border-white/15 text-xs shadow-lg">
          <span className="w-2 h-2 rounded-full bg-[#53D9D0]" />
          <span className="font-sans text-[#F5F8F6] text-[11px] font-semibold tracking-wide">
            {theater === 'prayagraj' ? 'PRAYAGRAJ BASIN' : 'GLOBAL MESH'}
          </span>
          <span className="text-white/20">|</span>
          <span className="font-mono text-[#5ED29C] font-semibold text-[11px] tabular-nums">
            {incidents.length} HAZARDS
          </span>
        </div>

        {!compactHud && (
          <div ref={searchBoxRef} className="pointer-events-auto relative">
            <div className="flex items-center bg-[#0D1412]/92 backdrop-blur-md border border-white/15 focus-within:border-[#53D9D0]/60 rounded-xl px-2.5 py-1.5 text-xs shadow-lg">
              <Search className="w-3.5 h-3.5 text-[#53D9D0] shrink-0 mr-1.5" />
              <input
                type="text"
                value={mapSearch}
                onFocus={() => setMapSearchOpen(true)}
                onChange={(e) => {
                  setMapSearch(e.target.value);
                  setMapSearchOpen(true);
                }}
                placeholder="Jump to sector, shelter, unit..."
                aria-label="Search map locations"
                className="bg-transparent text-[#F5F8F6] placeholder-[#9AA9A2]/70 focus:outline-none text-[11px] w-36 sm:w-44"
              />
              {(mapSearch || mapSearchOpen) && (
                <button
                  type="button"
                  onClick={() => {
                    setMapSearch('');
                    setMapSearchOpen(false);
                  }}
                  aria-label="Close location search"
                  className="text-[#9AA9A2] hover:text-white ml-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {mapSearchOpen && searchableLocations.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 2 }}
                  className="absolute left-0 mt-1.5 w-72 max-w-[82vw] rounded-xl bg-[#0D1412]/98 backdrop-blur-md border border-[#5ED29C]/30 shadow-2xl overflow-hidden z-[450]"
                >
                  <div className="max-h-56 overflow-y-auto divide-y divide-white/[0.06]">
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
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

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
              className="pointer-events-auto hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#0D1412]/90 backdrop-blur-md border border-[#5ED29C]/30 text-[10px] font-mono text-[#F5F8F6]/85 tabular-nums shadow-lg"
            >
              <span className="text-[#53D9D0] font-bold">FOCUS:</span>
              <span className="text-[#F5F8F6] font-semibold max-w-[160px] truncate">
                {focusedLocationLabel || selectedIncident?.location.name}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top Right HUD: Basemap Switcher + Custom Zoom / Fit Controls */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-2">
        {/* Basemap Theme Switcher */}
        <div
          role="group"
          aria-label="Map theme"
          className="flex items-center p-0.5 rounded-xl bg-[#070B0A]/92 backdrop-blur-md border border-white/15 shadow-lg text-[10px] font-mono"
        >
          {(
            [
              { id: 'dark', label: 'Dark' },
              { id: 'satellite', label: 'Sat' },
              { id: 'osm', label: 'Grid' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setBasemap(mode.id)}
              className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                basemap === mode.id
                  ? 'bg-[#10251D] text-[#9AF0C5] border border-[#5ED29C]/40 font-semibold'
                  : 'text-[#9AA9A2] hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Custom Zoom & Recenter Control Stack */}
        <div className="flex flex-col rounded-xl bg-[#070B0A]/92 backdrop-blur-md border border-white/15 overflow-hidden shadow-lg">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomIn()}
            aria-label="Zoom in"
            title="Zoom in"
            className="w-8 h-8 flex items-center justify-center text-[#F5F8F6] hover:bg-[#10251D] hover:text-[#5ED29C] border-b border-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomOut()}
            aria-label="Zoom out"
            title="Zoom out"
            className="w-8 h-8 flex items-center justify-center text-[#F5F8F6] hover:bg-[#10251D] hover:text-[#5ED29C] border-b border-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFitIncidents}
            aria-label="Fit all incidents"
            title="Fit all active incidents"
            className="w-8 h-8 flex items-center justify-center text-[#9AA9A2] hover:bg-[#10251D] hover:text-[#53D9D0] border-b border-white/10 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset view"
            title="Reset theater view"
            className="w-8 h-8 flex items-center justify-center text-[#5ED29C] hover:bg-[#10251D] transition-colors cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="px-2 py-0.5 rounded-md bg-[#070B0A]/85 border border-white/10 font-mono text-[9px] text-[#9AA9A2] tabular-nums">
          Z{zoomLevel}
        </span>
      </div>

      {/* Bottom-Left Functional Layer Controls */}
      {!compactHud && (
        <div className="absolute bottom-3 left-3 z-[400] flex flex-col gap-1 p-2.5 rounded-xl bg-[#070B0A]/94 backdrop-blur-md border border-[#5ED29C]/20 text-xs max-w-[235px] shadow-xl">
          <button
            type="button"
            onClick={() => setLayersExpanded((v) => !v)}
            className="text-[10px] font-sans font-semibold text-[#9AA9A2] hover:text-[#F5F8F6] uppercase tracking-[0.12em] px-1 py-0.5 flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#53D9D0]" />
              <span>Map Layers</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                layersExpanded ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {layersExpanded && (
            <div className="pt-1.5 mt-1 border-t border-white/10 space-y-0.5">
              <LayerToggle
                label="Hazard Impact Radii"
                colorClass="bg-rose-400"
                checked={showRadiusZones}
                onChange={toggleRadiusZones}
              />
              <LayerToggle
                label="Shelters & Hospitals"
                colorClass="bg-[#5ED29C]"
                checked={showResources}
                onChange={toggleResources}
              />
              {floodZones.length > 0 && (
                <LayerToggle
                  label="Flood-Risk Zones"
                  colorClass="bg-orange-400"
                  checked={showFloodZones}
                  onChange={toggleFloodZones}
                />
              )}
              {evacuationRoutes.length > 0 && (
                <LayerToggle
                  label="Evacuation Routes"
                  colorClass="bg-[#53D9D0]"
                  checked={showEvacuationRoutes}
                  onChange={toggleEvacuationRoutes}
                />
              )}
              {rescueTeams.length > 0 && (
                <LayerToggle
                  label="Rescue Units"
                  colorClass="bg-sky-400"
                  checked={showRescueTeams}
                  onChange={toggleRescueTeams}
                />
              )}
              {sosReports.length > 0 && (
                <LayerToggle
                  label="Citizen SOS Pins"
                  colorClass="bg-rose-500"
                  checked={showSosReports}
                  onChange={toggleSosReports}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Right 5-Tier Risk & Layer Legend */}
      <div className="absolute bottom-6 right-3 z-[400] hidden md:flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={() => setLegendExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#070B0A]/92 backdrop-blur-md border border-white/15 text-[10px] font-mono text-[#9AA9A2] hover:text-white cursor-pointer shadow"
        >
          <MapIcon className="w-3 h-3 text-[#5ED29C]" />
          <span>{legendExpanded ? 'Hide Legend' : 'Map Legend'}</span>
        </button>

        {legendExpanded && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded-xl bg-[#070B0A]/94 backdrop-blur-md border border-white/15 text-[10px] font-mono shadow-xl max-w-[430px]">
            <span className="flex items-center gap-1 text-rose-300">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Critical
            </span>
            <span className="flex items-center gap-1 text-orange-300">
              <span className="w-2 h-2 rounded-full bg-orange-400" />
              High
            </span>
            <span className="flex items-center gap-1 text-yellow-200">
              <span className="w-2 h-2 rounded-full bg-yellow-400" />
              Moderate
            </span>
            <span className="flex items-center gap-1 text-[#53D9D0]">
              <span className="w-2 h-2 rounded-full bg-[#53D9D0]" />
              Low
            </span>
            <span className="flex items-center gap-1 text-[#9AF0C5]">
              <span className="w-2 h-2 rounded-full bg-[#5ED29C]" />
              Safe
            </span>
          </div>
        )}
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
  <label className="flex items-center justify-between gap-3 px-1.5 py-1 rounded-lg hover:bg-white/[0.05] cursor-pointer select-none">
    <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
    <span className="text-[#F5F8F6]/85 text-[11px] flex items-center gap-1.5">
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
