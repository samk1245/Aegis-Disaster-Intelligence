import { DisasterType, SeverityLevel, IncidentStatus, ResourceCategory } from '../types/disaster';

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case 'critical':
      return 'text-rose-400';
    case 'high':
      return 'text-amber-400';
    case 'moderate':
      return 'text-yellow-300';
    case 'low':
      return 'text-[#5ED29C]';
    default:
      return 'text-white/60';
  }
}

export function getSeverityBadgeClass(severity: SeverityLevel): string {
  switch (severity) {
    case 'critical':
      return 'bg-rose-500/15 text-rose-300 border border-rose-500/35';
    case 'high':
      return 'bg-amber-500/15 text-amber-300 border border-amber-500/35';
    case 'moderate':
      return 'bg-yellow-500/15 text-yellow-200 border border-yellow-500/30';
    case 'low':
      return 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/35';
    default:
      return 'bg-white/5 text-white/65 border border-white/10';
  }
}

export function getStatusBadgeClass(status: IncidentStatus): string {
  switch (status) {
    case 'evacuating':
      return 'bg-rose-950/70 text-rose-200 border border-rose-500/45';
    case 'active':
      return 'bg-amber-950/60 text-amber-200 border border-amber-500/40';
    case 'monitoring':
      return 'bg-[#121C18] text-[#80E8B5] border border-[#5ED29C]/35';
    case 'contained':
      return 'bg-emerald-950/60 text-[#5ED29C] border border-[#5ED29C]/40';
    case 'resolved':
      return 'bg-white/5 text-white/60 border border-white/10';
    default:
      return 'bg-white/5 text-white/60 border border-white/10';
  }
}

export function getDisasterMeta(type: DisasterType): {
  label: string;
  colorHex: string;
  badgeBg: string;
  iconSymbol: string;
} {
  switch (type) {
    case 'cyclone':
      return {
        label: 'Tropical Cyclone',
        colorHex: '#38bdf8',
        badgeBg: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
        iconSymbol: '🌀',
      };
    case 'wildfire':
      return {
        label: 'Wildfire',
        colorHex: '#f59e0b',
        badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        iconSymbol: '🔥',
      };
    case 'flood':
      return {
        label: 'Flood Hazard',
        colorHex: '#5ED29C',
        badgeBg: 'bg-[#5ED29C]/10 text-[#5ED29C] border-[#5ED29C]/30',
        iconSymbol: '🌊',
      };
    case 'earthquake':
      return {
        label: 'Seismic Activity',
        colorHex: '#eab308',
        badgeBg: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30',
        iconSymbol: '⚡',
      };
    case 'landslide':
      return {
        label: 'Landslide',
        colorHex: '#a78bfa',
        badgeBg: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
        iconSymbol: '⛰️',
      };
    case 'severe_weather':
      return {
        label: 'Severe Weather',
        colorHex: '#67e8f9',
        badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
        iconSymbol: '🌧️',
      };
    default:
      return {
        label: 'Hazard Event',
        colorHex: '#94a3b8',
        badgeBg: 'bg-white/5 text-white/70 border-white/10',
        iconSymbol: '⚠️',
      };
  }
}

export function getResourceCategoryMeta(cat: ResourceCategory): { label: string; icon: string } {
  switch (cat) {
    case 'hospital':
      return { label: 'Medical & Trauma Center', icon: '🏥' };
    case 'shelter':
      return { label: 'Evacuation Shelter', icon: '🛡️' };
    case 'fire_station':
      return { label: 'Rescue & Boat Depot', icon: '🚤' };
    case 'police':
      return { label: 'Civil Defense / Police', icon: '🚔' };
    case 'relief_center':
      return { label: 'Relief & Rations Hub', icon: '📦' };
    case 'airdrop_hub':
      return { label: 'Air Operations Base', icon: '🚁' };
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
