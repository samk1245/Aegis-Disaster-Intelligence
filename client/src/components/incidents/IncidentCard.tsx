import React from 'react';
import { motion } from 'motion/react';
import { DisasterIncident } from '../../types/disaster';
import {
  getDisasterMeta,
  getSeverityBadgeClass,
  formatCompactNumber,
  formatTimeAgo,
} from '../../utils/disasterUtils';
import { MapPin, Eye } from 'lucide-react';
import { feedRowVariants, MOTION_SPRINGS } from '../../utils/motionTokens';

interface IncidentCardProps {
  incident: DisasterIncident;
  isSelected: boolean;
  railLayoutId?: string;
  onSelect: (incident: DisasterIncident) => void;
  onOpenModal: (incident: DisasterIncident) => void;
}

export const IncidentCard = React.forwardRef<HTMLDivElement, IncidentCardProps>(
  ({ incident, isSelected, railLayoutId = 'activeIncidentRail', onSelect, onOpenModal }, ref) => {
    const meta = getDisasterMeta(incident.type);
    const telemetry = incident.telemetry || {};
    const impact = incident.impact || {
      affectedPopulation: 0,
      displacedCount: 0,
      casualties: 0,
      injured: 0,
      infrastructureRisk: 'moderate' as const,
    };

    return (
      <motion.div
        ref={ref}
        layout="position"
        variants={feedRowVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={MOTION_SPRINGS.panel}
        onClick={() => onSelect(incident)}
        className={`p-4 rounded-xl border transition-all duration-300 ease-aegis cursor-pointer text-left relative overflow-hidden group ${
          isSelected
            ? 'bg-[#121C18] border-[#5ED29C]/55 shadow-[0_12px_28px_-14px_rgba(94,210,156,0.28)]'
            : 'bg-[#090F0D] border-white/10 hover:border-white/25 hover:bg-[#0E1613] hover:-translate-y-0.5'
        }`}
      >
        {isSelected && (
          <motion.span
            layoutId={railLayoutId}
            transition={MOTION_SPRINGS.reticle}
            className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r bg-[#5ED29C]"
          />
        )}

        {/* Top row: Type, Severity, and Threat Score */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div
            className="flex items-center gap-1.5 font-mono text-[11px] font-bold"
            style={{ color: meta.colorHex }}
          >
            <span>{meta.iconSymbol}</span>
            <span className="uppercase tracking-wider">{meta.label}</span>
          </div>

          <div className="flex items-center gap-1.5 tabular-nums">
            {incident.isDemoScenario && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/[0.06] text-amber-300 border border-white/10 uppercase">
                Demo
              </span>
            )}
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
                incident.severity
              )}`}
            >
              {incident.severity}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#070B0A] border border-white/15 text-[#5ED29C]">
              {incident.threatScore}/100
            </span>
          </div>
        </div>

        {/* Title */}
        <h4 className="text-[15px] font-bold tracking-[-0.015em] text-[#F4F7F5] mb-1.5 group-hover:text-[#80E8B5] transition-colors leading-snug">
          {incident.title}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-white/68 mb-3">
          <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/80 shrink-0" />
          <span className="truncate">
            {(incident.location?.name || 'Unknown Sector').replace(/,\s*$/, '')},{' '}
            {(incident.location?.country || 'International').replace(/,\s*$/, '')}
          </span>
        </div>

        {/* Key Telemetry Metrics */}
        <div className="aegis-well grid grid-cols-2 gap-2.5 p-2.5 text-[11px] font-mono tabular-nums mb-3">
          <div>
            <span className="text-white/55 text-[10px] block">EXPOSED</span>
            <span className="text-[#F4F7F5] font-bold">
              {formatCompactNumber(impact.affectedPopulation)}
            </span>
          </div>
          <div>
            <span className="text-white/55 text-[10px] block">DISPLACED</span>
            <span className="text-amber-300 font-bold">
              {formatCompactNumber(impact.displacedCount)}
            </span>
          </div>
          {telemetry.waterLevelMeters !== undefined && (
            <div>
              <span className="text-white/55 text-[10px] block">WATER LEVEL</span>
              <span className="text-[#5ED29C] font-bold">{telemetry.waterLevelMeters} m</span>
            </div>
          )}
          {telemetry.windSpeedKph !== undefined && (
            <div>
              <span className="text-white/55 text-[10px] block">WIND SPEED</span>
              <span className="text-[#80E8B5] font-bold">{telemetry.windSpeedKph} km/h</span>
            </div>
          )}
          {telemetry.magnitude !== undefined && (
            <div>
              <span className="text-white/55 text-[10px] block">MAGNITUDE</span>
              <span className="text-yellow-300 font-bold">{telemetry.magnitude} M</span>
            </div>
          )}
          {telemetry.containmentPercentage !== undefined && (
            <div>
              <span className="text-white/55 text-[10px] block">CONTAINMENT</span>
              <span className="text-amber-300 font-bold">
                {telemetry.containmentPercentage}%
              </span>
            </div>
          )}
        </div>

        <p className="text-xs text-white/70 mb-3 line-clamp-2 leading-relaxed">
          {incident.aiSummary}
        </p>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08] text-[11px] text-white/55 font-mono tabular-nums">
          <span>Updated {formatTimeAgo(incident.updatedAt)}</span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(incident);
            }}
            className="px-3 py-1 rounded-lg bg-[#121C18] hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/15 hover:border-[#5ED29C] font-jakarta font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-3 h-3" />
            <span>Briefing</span>
          </button>
        </div>
      </motion.div>
    );
  }
);

IncidentCard.displayName = 'IncidentCard';
