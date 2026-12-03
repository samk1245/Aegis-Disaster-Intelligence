import { DisasterType, SeverityLevel, IncidentStatus, ResourceCategory } from '../types/disaster';

export type RiskTier = SeverityLevel | 'safe';

export function getRiskTierMeta(tier: RiskTier): {
  label: string;
  hex: string;
  dotClass: string;
  badgeClass: string;
  textClass: string;
} {
  switch (tier) {
    case 'critical':
      return {
        label: 'Critical',
        hex: '#F43F5E',
        dotClass: 'bg-rose-400',
        badgeClass: 'bg-rose-500/15 text-rose-300 border border-rose-500/35',
        textClass: 'text-rose-300',
      };
    case 'high':
      return {
        label: 'High Risk',
        hex: '#F97316',
        dotClass: 'bg-orange-400',
        badgeClass: 'bg-orange-500/15 text-orange-300 border border-orange-500/35',
        textClass: 'text-orange-300',
      };
    case 'moderate':
      return {
        label: 'Moderate',
        hex: '#EAB308',
        dotClass: 'bg-yellow-400',
        badgeClass: 'bg-yellow-500/15 text-yellow-200 border border-yellow-500/30',
        textClass: 'text-yellow-200',
      };
    case 'low':
      return {
        label: 'Low Risk',
        hex: '#53D9D0',
        dotClass: 'bg-[#53D9D0]',
        badgeClass: 'bg-[#53D9D0]/15 text-[#53D9D0] border border-[#53D9D0]/35',
        textClass: 'text-[#53D9D0]',
      };
    case 'safe':
    default:
      return {
        label: 'Safe',
        hex: '#5ED29C',
        dotClass: 'bg-[#5ED29C]',
        badgeClass: 'bg-[#5ED29C]/15 text-[#9AF0C5] border border-[#5ED29C]/35',
        textClass: 'text-[#9AF0C5]',
      };
  }
}

export function getSeverityColor(severity: SeverityLevel): string {
  return getRiskTierMeta(severity).textClass;
}

export function getSeverityBadgeClass(severity: SeverityLevel): string {
  return getRiskTierMeta(severity).badgeClass;
}

export function getStatusBadgeClass(status: IncidentStatus): string {
  switch (status) {
    case 'evacuating':
      return 'bg-rose-950/65 text-rose-200 border border-rose-500/40';
    case 'active':
      return 'bg-orange-950/55 text-orange-200 border border-orange-500/35';
    case 'monitoring':
      return 'bg-[#10251D] text-[#9AF0C5] border border-[#5ED29C]/30';
    case 'contained':
      return 'bg-[#10251D] text-[#53D9D0] border border-[#53D9D0]/35';
    case 'resolved':
      return 'bg-white/[0.05] text-[#9AA9A2] border border-white/10';
    default:
      return 'bg-white/[0.05] text-[#9AA9A2] border border-white/10';
  }
}

export function getDisasterMeta(type: DisasterType): {
  label: string;
  colorHex: string;
  badgeBg: string;
  iconSymbol: string;
  svgPath: string;
} {
  switch (type) {
    case 'cyclone':
      return {
        label: 'Tropical Cyclone',
        colorHex: '#38BDF8',
        badgeBg: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
        iconSymbol: 'CYC',
        svgPath:
          '<path d="M21 4H3"/><path d="M18 8H6"/><path d="M19 12H9"/><path d="M16 16h-6"/><path d="M11 20H9"/>',
      };
    case 'wildfire':
      return {
        label: 'Wildfire',
        colorHex: '#F97316',
        badgeBg: 'bg-orange-500/10 text-orange-300 border-orange-500/30',
        iconSymbol: 'FIR',
        svgPath:
          '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      };
    case 'flood':
      return {
        label: 'Flood Hazard',
        colorHex: '#53D9D0',
        badgeBg: 'bg-[#53D9D0]/10 text-[#53D9D0] border-[#53D9D0]/30',
        iconSymbol: 'FLD',
        svgPath:
          '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
      };
    case 'earthquake':
      return {
        label: 'Seismic Activity',
        colorHex: '#EAB308',
        badgeBg: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30',
        iconSymbol: 'EQK',
        svgPath: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      };
    case 'landslide':
      return {
        label: 'Landslide',
        colorHex: '#A78BFA',
        badgeBg: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
        iconSymbol: 'GEO',
        svgPath: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
      };
    case 'severe_weather':
      return {
        label: 'Severe Weather',
        colorHex: '#5ED29C',
        badgeBg: 'bg-[#5ED29C]/10 text-[#9AF0C5] border-[#5ED29C]/30',
        iconSymbol: 'WXR',
        svgPath:
          '<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',
      };
    default:
      return {
        label: 'Hazard Event',
        colorHex: '#9AA9A2',
        badgeBg: 'bg-white/5 text-white/70 border-white/10',
        iconSymbol: 'EVT',
        svgPath:
          '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
      };
  }
}

export function getResourceCategoryMeta(cat: ResourceCategory): {
  label: string;
  shortCode: string;
  svgPath: string;
} {
  switch (cat) {
    case 'hospital':
      return {
        label: 'Medical & Trauma Center',
        shortCode: 'MED',
        svgPath: '<path d="M12 6v12"/><path d="M6 12h12"/>',
      };
    case 'shelter':
      return {
        label: 'Evacuation Shelter',
        shortCode: 'SHL',
        svgPath:
          '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
      };
    case 'fire_station':
      return {
        label: 'Rescue & Boat Depot',
        shortCode: 'RES',
        svgPath:
          '<circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/>',
      };
    case 'police':
      return {
        label: 'Civil Defense / Police',
        shortCode: 'CIV',
        svgPath: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      };
    case 'relief_center':
      return {
        label: 'Relief & Rations Hub',
        shortCode: 'LOG',
        svgPath:
          '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
      };
    case 'airdrop_hub':
      return {
        label: 'Air Operations Base',
        shortCode: 'AIR',
        svgPath: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
      };
  }
}

export function formatCompactNumber(num: number | undefined | null): string {
  const safe = typeof num === 'number' && Number.isFinite(num) ? num : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1)}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(1)}K`;
  }
  return safe.toLocaleString();
}

export function formatTimeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function formatDistance(meters: number, units: 'metric' | 'imperial' = 'metric'): string {
  if (units === 'imperial') {
    return `${(meters * 3.28084).toFixed(1)} ft`;
  }
  return `${meters.toFixed(2)} m`;
}

export function formatTemp(c: number | undefined, units: 'metric' | 'imperial' = 'metric'): string {
  if (c === undefined || Number.isNaN(c)) return '--';
  if (units === 'imperial') {
    return `${((c * 9) / 5 + 32).toFixed(1)}°F`;
  }
  return `${c.toFixed(1)}°C`;
}

export function formatSpeed(kph: number | undefined, units: 'metric' | 'imperial' = 'metric'): string {
  if (kph === undefined || Number.isNaN(kph)) return '--';
  if (units === 'imperial') {
    return `${(kph * 0.621371).toFixed(0)} mph`;
  }
  return `${Math.round(kph)} km/h`;
}
