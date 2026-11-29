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
            ? 'bg-[#11192e] border-cyan-500/70 shadow-lg'
            : 'bg-[#0b101c] border-slate-800/80 hover:border-slate-700 hover:bg-[#0e1526]'
        }`}
      >
        {/* Shared target selection rail */}
        {isSelected && (
          <motion.span
            layoutId={railLayoutId}
            transition={MOTION_SPRINGS.reticle}
            className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r bg-cyan-400"
          />
        )}

        {/* Top row: Type, Severity, and Threat Score */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div
            className="flex items-center gap-1.5 font-mono text-[11px] font-semibold"
            style={{ color: meta.colorHex }}
          >
            <span>{meta.iconSymbol}</span>
            <span className="uppercase">{meta.label}</span>
          </div>

          <div className="flex items-center gap-1.5 tabular-nums">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
                incident.severity
              )}`}
            >
              {incident.severity}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0d1424] border border-slate-700 text-cyan-300">
              {incident.threatScore}/100
            </span>
          </div>
        </div>

        {/* Title */}
        <h4 className="text-sm font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors leading-snug">
          {incident.title}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">
            {(incident.location?.name || 'Unknown Sector').replace(/,\s*$/, '')},{' '}
            {(incident.location?.country || 'International').replace(/,\s*$/, '')}
          </span>
        </div>

        {/* Key Telemetry Metrics */}
        <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-[#070c17] border border-slate-800/80 text-[10px] font-mono tabular-nums mb-2.5">
          <div>
            <span className="text-slate-500 block">POPULATION:</span>
            <span className="text-slate-200 font-bold">
              {formatCompactNumber(impact.affectedPopulation)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">EVACUATED:</span>
            <span className="text-amber-400 font-bold">
              {formatCompactNumber(impact.displacedCount)}
            </span>
          </div>
          {telemetry.windSpeedKph !== undefined && (
            <div>
              <span className="text-slate-500 block">WIND SPEED:</span>
              <span className="text-cyan-400 font-bold">{telemetry.windSpeedKph} km/h</span>
            </div>
          )}
          {telemetry.magnitude !== undefined && (
            <div>
              <span className="text-slate-500 block">MAGNITUDE:</span>
              <span className="text-yellow-400 font-bold">{telemetry.magnitude} M</span>
            </div>
          )}
          {telemetry.waterLevelMeters !== undefined && (
            <div>
              <span className="text-slate-500 block">WATER LEVEL:</span>
              <span className="text-blue-400 font-bold">{telemetry.waterLevelMeters}m</span>
            </div>
          )}
          {telemetry.containmentPercentage !== undefined && (
            <div>
              <span className="text-slate-500 block">CONTAINMENT:</span>
              <span className="text-orange-400 font-bold">
                {telemetry.containmentPercentage}%
              </span>
            </div>
          )}
        </div>

        {/* AI Summary Snip */}
        <p className="text-[11px] text-slate-300 mb-3 line-clamp-2 leading-relaxed">
          {incident.aiSummary}
        </p>

        {/* Footer info & Action button */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-[10px] text-slate-500 font-mono tabular-nums">
          <span>Updated {formatTimeAgo(incident.updatedAt)}</span>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(incident);
            }}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Eye className="w-3 h-3 text-cyan-400" />
            <span>Briefing</span>
          </motion.button>
        </div>
      </motion.div>
    );
  }
);

IncidentCard.displayName = 'IncidentCard';
