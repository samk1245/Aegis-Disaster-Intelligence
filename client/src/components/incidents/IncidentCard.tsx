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
        className={`p-3.5 rounded-xl border transition-colors duration-150 cursor-pointer text-left relative overflow-hidden group ${
          isSelected
            ? 'bg-[#121C18] border-[#5ED29C]/55 shadow-lg'
            : 'bg-[#0A100E] border-white/10 hover:border-white/20 hover:bg-[#0D1412]'
        }`}
      >
        {isSelected && (
          <motion.span
            layoutId={railLayoutId}
            transition={MOTION_SPRINGS.reticle}
            className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r bg-[#5ED29C]"
          />
        )}

        {/* Top row: Type, Severity, and Threat Score */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div
            className="flex items-center gap-1.5 font-mono text-[10px] font-semibold"
            style={{ color: meta.colorHex }}
          >
            <span>{meta.iconSymbol}</span>
            <span className="uppercase">{meta.label}</span>
          </div>

          <div className="flex items-center gap-1.5 tabular-nums">
            {incident.isDemoScenario && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/[0.06] text-amber-300 border border-white/10 uppercase">
                Demo
              </span>
            )}
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
                incident.severity
              )}`}
            >
              {incident.severity}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#070B0A] border border-white/10 text-[#5ED29C]">
              {incident.threatScore}/100
            </span>
          </div>
        </div>

        {/* Title */}
        <h4 className="text-sm font-semibold text-[#F4F7F5] mb-1 group-hover:text-[#80E8B5] transition-colors leading-snug">
          {incident.title}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-white/55 mb-2.5">
          <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/75 shrink-0" />
          <span className="truncate">
            {(incident.location?.name || 'Unknown Sector').replace(/,\s*$/, '')},{' '}
            {(incident.location?.country || 'International').replace(/,\s*$/, '')}
          </span>
        </div>

        {/* Key Telemetry Metrics */}
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-[#070B0A] border border-white/[0.08] text-[10px] font-mono tabular-nums mb-2.5">
          <div>
            <span className="text-white/45 block">EXPOSED</span>
            <span className="text-[#F4F7F5] font-semibold">
              {formatCompactNumber(impact.affectedPopulation)}
            </span>
          </div>
          <div>
            <span className="text-white/45 block">DISPLACED</span>
            <span className="text-amber-300 font-semibold">
              {formatCompactNumber(impact.displacedCount)}
            </span>
          </div>
          {telemetry.waterLevelMeters !== undefined && (
            <div>
              <span className="text-white/45 block">WATER LEVEL</span>
              <span className="text-[#5ED29C] font-semibold">{telemetry.waterLevelMeters} m</span>
            </div>
          )}
          {telemetry.windSpeedKph !== undefined && (
            <div>
              <span className="text-white/45 block">WIND SPEED</span>
              <span className="text-[#80E8B5] font-semibold">{telemetry.windSpeedKph} km/h</span>
            </div>
          )}
          {telemetry.magnitude !== undefined && (
            <div>
              <span className="text-white/45 block">MAGNITUDE</span>
              <span className="text-yellow-300 font-semibold">{telemetry.magnitude} M</span>
            </div>
          )}
          {telemetry.containmentPercentage !== undefined && (
            <div>
              <span className="text-white/45 block">CONTAINMENT</span>
              <span className="text-amber-300 font-semibold">
                {telemetry.containmentPercentage}%
              </span>
            </div>
          )}
        </div>

        <p className="text-[11px] text-white/65 mb-3 line-clamp-2 leading-relaxed">
          {incident.aiSummary}
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-[10px] text-white/45 font-mono tabular-nums">
          <span>Updated {formatTimeAgo(incident.updatedAt)}</span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(incident);
            }}
            className="px-2.5 py-1 rounded-md bg-[#121C18] hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/10 hover:border-[#5ED29C] font-jakarta font-semibold flex items-center gap-1 transition-colors cursor-pointer"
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
