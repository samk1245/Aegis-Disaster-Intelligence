import { DisasterType, SeverityLevel, IncidentStatus, ResourceCategory } from '../types/disaster';

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case 'critical':
      return 'text-rose-500';
    case 'high':
      return 'text-amber-500';
    case 'moderate':
      return 'text-yellow-400';
    case 'low':
      return 'text-emerald-400';
    default:
      return 'text-slate-400';
  }
}

export function getSeverityBadgeClass(severity: SeverityLevel): string {
  switch (severity) {
    case 'critical':
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/30';
    case 'high':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
    case 'moderate':
      return 'bg-yellow-500/10 text-yellow-300 border border-yellow-500/30';
    case 'low':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
    default:
      return 'bg-slate-800 text-slate-400 border border-slate-700';
  }
}

export function getStatusBadgeClass(status: IncidentStatus): string {
  switch (status) {
    case 'evacuating':
      return 'bg-rose-950/90 text-rose-300 border border-rose-600/60';
    case 'active':
      return 'bg-amber-950/80 text-amber-300 border border-amber-700/50';
    case 'monitoring':
      return 'bg-sky-950/80 text-sky-300 border border-sky-700/50';
    case 'contained':
      return 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/50';
    case 'resolved':
      return 'bg-slate-900 text-slate-400 border border-slate-700';
    default:
      return 'bg-slate-900 text-slate-400';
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
        colorHex: '#06b6d4',
        badgeBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
        iconSymbol: '🌀'
      };
    case 'wildfire':
      return {
        label: 'Wildfire',
        colorHex: '#f97316',
        badgeBg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
        iconSymbol: '🔥'
      };
    case 'flood':
      return {
        label: 'Flash Flood',
        colorHex: '#3b82f6',
        badgeBg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        iconSymbol: '🌊'
      };
    case 'earthquake':
      return {
        label: 'Earthquake',
        colorHex: '#eab308',
        badgeBg: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
        iconSymbol: '⚡'
      };
    case 'landslide':
      return {
        label: 'Landslide',
        colorHex: '#a855f7',
        badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
        iconSymbol: '⛰️'
      };
    case 'severe_weather':
      return {
        label: 'Severe Weather',
        colorHex: '#38bdf8',
        badgeBg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
        iconSymbol: '❄️'
      };
    default:
      return {
        label: 'Unknown Hazard',
        colorHex: '#94a3b8',
        badgeBg: 'bg-slate-800 text-slate-400 border-slate-700',
        iconSymbol: '⚠️'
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
      return { label: 'Fire & Rescue Depot', icon: '🚒' };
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
