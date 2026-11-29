import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { DisasterIncident, EmergencyResource } from '../../types/disaster';
import { getDisasterMeta, formatCompactNumber } from '../../utils/disasterUtils';
import { Layers, Crosshair } from 'lucide-react';
import { hudSwapVariants, MOTION_SPRINGS } from '../../utils/motionTokens';

interface DisasterMapProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  selectedIncident: DisasterIncident | null;
  onSelectIncident: (incident: DisasterIncident) => void;
  showRadiusZones: boolean;
  onToggleRadiusZones: () => void;
  showResources: boolean;
  onToggleResources: () => void;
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
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const resourcesLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [25.0, 45.0],
      zoom: 3,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
    });

    // OpenStreetMap base layer styled into dark tactical mode via .leaflet-tile filter
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Zoom control in top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    zonesLayerRef.current = L.layerGroup().addTo(map);
    resourcesLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Hazard Markers and Impact Zones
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

      // Hazard Impact Radius Zone
      if (showRadiusZones) {
        const radiusMeters = (incident.location.radiusKm || 30) * 1000;
        const circle = L.circle(coords, {
          radius: radiusMeters,
          color: meta.colorHex,
          weight: isSelected ? 2 : 1,
          opacity: 0.7,
          fillColor: meta.colorHex,
          fillOpacity: isCritical ? 0.22 : 0.12,
          dashArray: isCritical ? undefined : '5, 5',
        });
        zonesLayerRef.current?.addLayer(circle);
      }

      // Custom pulsing HTML marker icon (compositor-only scale + opacity)
      const pulseClass = isCritical ? 'pulse-ring-critical' : isHigh ? 'pulse-ring-high' : '';
      const markerHtml = `
        <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
          ${(isCritical || isHigh) ? `
            <div class="absolute -inset-2.5 rounded-full border ${pulseClass} pointer-events-none" style="border-color: ${meta.colorHex}; background-color: ${meta.colorHex}20;"></div>
          ` : ''}
          <div class="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#0a0f1d] border-2 shadow-2xl transition-transform duration-200 group-hover:scale-110 ${isSelected ? 'ring-4 ring-cyan-400 border-white' : ''}" style="border-color: ${meta.colorHex};">
            <span class="text-base select-none">${meta.iconSymbol}</span>
            <span class="absolute -top-1.5 -right-2 px-1.5 py-0.2 text-[9px] font-mono font-bold tabular-nums rounded-full bg-[#0d1527] border text-slate-200 border-slate-700 shadow">
              ${incident.threatScore}
            </span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-hazard-marker',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -20],
      });

      const marker = L.marker(incident.location.coordinates, { icon: customIcon });

      // Rich Command Popup
      const popupContent = document.createElement('div');
      popupContent.className = 'p-3.5 max-w-[300px] text-slate-100 text-xs font-sans select-text';
      popupContent.innerHTML = `
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
          <div class="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-wider" style="color: ${meta.colorHex}">
            <span>${meta.iconSymbol}</span>
            <span>${meta.label}</span>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
            incident.severity === 'critical' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
            incident.severity === 'high' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
            'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'
          }">
            ${incident.severity}
          </span>
        </div>

        <h4 class="font-bold text-sm text-white mb-1.5 leading-snug">${incident.title}</h4>
        <p class="text-slate-400 text-[11px] mb-2 leading-relaxed">${incident.location.name}, ${incident.location.country}</p>

        <div class="grid grid-cols-2 gap-2 p-2 mb-2.5 rounded bg-slate-900/80 border border-slate-800/80 font-mono text-[10px] tabular-nums">
          <div>
            <span class="text-slate-500 block">POPULATION:</span>
            <span class="text-rose-400 font-bold">${formatCompactNumber(incident.impact?.affectedPopulation)}</span>
          </div>
          <div>
            <span class="text-slate-500 block">EVACUATED:</span>
            <span class="text-amber-400 font-bold">${formatCompactNumber(incident.impact?.displacedCount)}</span>
          </div>
          <div>
            <span class="text-slate-500 block">THREAT SCORE:</span>
            <span class="text-cyan-400 font-bold">${incident.threatScore}/100</span>
          </div>
          <div>
            <span class="text-slate-500 block">IMPACT ZONE:</span>
            <span class="text-slate-300 font-bold">~${incident.location?.radiusKm || 25} km</span>
          </div>
        </div>

        <div class="mb-3 p-2 rounded bg-cyan-950/20 border border-cyan-800/30 text-[11px] text-cyan-200">
          <span class="text-cyan-400 font-mono text-[10px] uppercase tracking-wider font-semibold block mb-0.5">
            AI Assessment
          </span>
          <p class="line-clamp-2 text-slate-300">${incident.aiSummary}</p>
        </div>

        <button id="inspect-btn-${incident.id}" class="w-full py-1.5 px-3 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-rose-900/30">
          <span>Open Tactical Briefing</span>
          <span>&rarr;</span>
        </button>
      `;

      // Attach event listener to popup button
      marker.bindPopup(popupContent, { maxWidth: 320 });
      marker.on('popupopen', () => {
        const btn = document.getElementById(`inspect-btn-${incident.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectIncident(incident);
          };
        }
      });

      marker.on('click', () => {
        onSelectIncident(incident);
      });

      markersLayerRef.current?.addLayer(marker);
    });
  }, [incidents, selectedIncident, showRadiusZones, onSelectIncident]);

  // Update Resources Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !resourcesLayerRef.current) return;

    resourcesLayerRef.current.clearLayers();

    if (!showResources) return;

    resources.forEach((res) => {
      const isHospital = res.category === 'hospital';
      const isShelter = res.category === 'shelter';
      const iconSymbol = isHospital ? '🏥' : isShelter ? '🛡️' : '🚒';

      const resHtml = `
        <div class="flex items-center justify-center w-7 h-7 rounded-full bg-[#080d1a] border border-slate-700 shadow-md cursor-pointer hover:scale-110 transition-transform">
          <span class="text-xs">${iconSymbol}</span>
        </div>
      `;

      const resIcon = L.divIcon({
        html: resHtml,
        className: 'custom-resource-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(res.location.coordinates, { icon: resIcon });

      const content = `
        <div class="p-3 text-slate-100 text-xs">
          <div class="flex items-center gap-1 font-mono text-[10px] text-emerald-400 uppercase font-semibold mb-1">
            <span>${iconSymbol}</span>
            <span>${res.category}</span>
          </div>
          <h5 class="font-bold text-white mb-1">${res.name}</h5>
          <p class="text-slate-400 text-[10px] mb-2">${res.location.address}</p>
          <div class="flex items-center justify-between text-[10px] p-1.5 rounded bg-slate-900 border border-slate-800 font-mono tabular-nums mb-2">
            <span>Occupancy:</span>
            <span class="font-bold ${res.capacity.current >= res.capacity.max ? 'text-rose-400' : 'text-emerald-400'}">
              ${res.capacity.current} / ${res.capacity.max}
            </span>
          </div>
          <div class="text-[10px] text-slate-400">
            Emergency Hotline: <span class="text-cyan-300 font-mono font-bold">${res.contact.emergencyHotline}</span>
          </div>
        </div>
      `;

      marker.bindPopup(content, { maxWidth: 260 });
      resourcesLayerRef.current?.addLayer(marker);
    });
  }, [resources, showResources]);

  // Smoothly Fly to Selected Incident Coordinates
  useEffect(() => {
    const coords = selectedIncident?.location?.coordinates;
    if (!mapInstanceRef.current || !Array.isArray(coords) || coords.length !== 2) return;
    mapInstanceRef.current.flyTo(coords, 8, {
      duration: 1.4,
      easeLinearity: 0.25,
    });
  }, [selectedIncident]);

  const handleResetView = () => {
    mapInstanceRef.current?.flyTo([25.0, 45.0], 3, { duration: 1.1 });
  };

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[460px] rounded-xl overflow-hidden border border-slate-800/80 bg-[#070b14] shadow-2xl">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top Map HUD Overlay */}
      <div className="absolute top-3 left-3 right-14 z-[400] flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#070b14]/95 backdrop-blur-md border border-slate-700/80 text-xs shadow-xl">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span className="font-mono text-slate-300 text-[11px] font-semibold tracking-wide">
            TACTICAL RADAR ONLINE
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-mono text-rose-400 font-bold text-[11px] tabular-nums">
            {incidents.length} HAZARDS TRACKED
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleResetView}
          title="Reset Global View"
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0b101d]/92 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 text-xs transition-colors shadow-lg cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px] font-medium hidden sm:inline">Reset View</span>
        </motion.button>

        {/* Active Target Lock Readout */}
        <AnimatePresence mode="wait" initial={false}>
          {selectedIncident && Array.isArray(selectedIncident.location?.coordinates) && selectedIncident.location.coordinates.length === 2 && (
            <motion.div
              key={selectedIncident.id}
              variants={hudSwapVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="pointer-events-auto hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0b101d]/92 backdrop-blur-md border border-cyan-800/50 text-[10px] font-mono text-slate-300 shadow-lg tabular-nums"
            >
              <span className="text-cyan-400 font-bold">LOCK:</span>
              <span className="text-white font-semibold max-w-[140px] truncate">
                {selectedIncident.location?.name || selectedIncident.id}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">
                {selectedIncident.location.coordinates[0].toFixed(2)}°,{' '}
                {selectedIncident.location.coordinates[1].toFixed(2)}°
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Layer Controls HUD (Bottom Left) */}
      <div className="absolute bottom-4 left-3 z-[400] flex flex-col gap-1.5 p-2 rounded-xl bg-[#0a0f1d]/92 backdrop-blur-md border border-slate-800 text-xs shadow-2xl">
        <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider px-1 pb-1 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <span className="flex items-center gap-1">
            <Layers className="w-3 h-3 text-cyan-400" />
            Tactical Overlays
          </span>
        </div>

        <label className="flex items-center justify-between gap-3 px-1.5 py-1 rounded hover:bg-slate-800/50 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showRadiusZones}
            onChange={onToggleRadiusZones}
            className="sr-only"
          />
          <span className="text-slate-300 text-[11px] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500/80" />
            Hazard Radius Zones
          </span>
          <span
            className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
              showRadiusZones ? 'bg-rose-600 justify-end' : 'bg-slate-800 justify-start'
            }`}
          >
            <motion.span
              layout
              transition={MOTION_SPRINGS.toggle}
              className="w-3 h-3 rounded-full bg-white shadow-sm"
            />
          </span>
        </label>

        <label className="flex items-center justify-between gap-3 px-1.5 py-1 rounded hover:bg-slate-800/50 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showResources}
            onChange={onToggleResources}
            className="sr-only"
          />
          <span className="text-slate-300 text-[11px] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Safe Shelters & Hospitals
          </span>
          <span
            className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
              showResources ? 'bg-emerald-600 justify-end' : 'bg-slate-800 justify-start'
            }`}
          >
            <motion.span
              layout
              transition={MOTION_SPRINGS.toggle}
              className="w-3 h-3 rounded-full bg-white shadow-sm"
            />
          </span>
        </label>
      </div>

      {/* Map Legend (Bottom Right) */}
      <div className="absolute bottom-4 right-3 z-[400] hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#0a0f1d]/92 backdrop-blur-md border border-slate-800 text-[10px] font-mono shadow-2xl">
        <span className="text-slate-400 uppercase font-semibold">Severity:</span>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span className="text-rose-400">Critical</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-amber-400">High</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="text-yellow-400">Moderate</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-400">Low</span>
        </div>
      </div>
    </div>
  );
};
