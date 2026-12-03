import React from 'react';
import { motion } from 'motion/react';
import { DisasterIncident } from '../../types/disaster';
import {
  getDisasterMeta,
  formatCompactNumber,
  formatTimeAgo,
} from '../../utils/disasterUtils';
import { MapPin, Eye } from 'lucide-react';
import { feedRowVariants, MOTION_SPRINGS } from '../../utils/motionTokens';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { DisasterTypeIcon } from '../common/DisasterIcon';

interface IncidentCardProps {
  incident: DisasterIncident;
  isSelected: boolean;
  railLayoutId?: string;
  onSelect: (incident: DisasterIncident) => void;
  onOpenModal: (incident: DisasterIncident) => void;
  showDemoBadges?: boolean;
}

export const IncidentCard = React.forwardRef<HTMLDivElement, IncidentCardProps>(
  (
    {
      incident,
      isSelected,
      railLayoutId = 'activeIncidentRail',
      onSelect,
      onOpenModal,
      showDemoBadges = true,
    },
    ref
  ) => {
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
            ? 'bg-[#10201A] border-[#5ED29C]/50 shadow-[0_12px_28px_-14px_rgba(94,210,156,0.28)]'
            : 'bg-[#090F0D] border-white/[0.09] hover:border-white/25 hover:bg-[#0E1613] hover:-translate-y-0.5'
        }`}
      >
        {isSelected && (
          <motion.span
            layoutId={railLayoutId}
            transition={MOTION_SPRINGS.reticle}
            className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r bg-gradient-to-b from-[#5ED29C] to-[#53D9D0]"
          />
        )}

        {/* Top row: Type, Severity, and Threat Score */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div
            className="flex items-center gap-1.5 font-mono text-[10px] font-bold"
            style={{ color: meta.colorHex }}
          >
            <DisasterTypeIcon type={incident.type} className="w-3.5 h-3.5 shrink-0" />
            <span className="uppercase tracking-wider">{meta.label}</span>
          </div>

          <div className="flex items-center gap-1.5 tabular-nums">
            {showDemoBadges && incident.isDemoScenario && (
              <AegisBadge tone="warning" pill={false}>
                Demo
              </AegisBadge>
            )}
            <RiskTierBadge tier={incident.severity} dot={false} />
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#070B0A] border border-white/15 text-[#5ED29C]">
              {incident.threatScore}/100
            </span>
          </div>
        </div>

        {/* Title */}
        <h4 className="text-[14px] font-semibold tracking-[-0.015em] text-[#F5F8F6] mb-1.5 group-hover:text-[#9AF0C5] transition-colors leading-snug">
          {incident.title}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-[#9AA9A2] mb-3">
          <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/80 shrink-0" />
          <span className="truncate">
            {(incident.location?.name || 'Unknown Sector').replace(/,\s*$/, '')},{' '}
            {(incident.location?.country || 'International').replace(/,\s*$/, '')}
          </span>
        </div>

        {/* Key Telemetry Metrics */}
        <div className="aegis-well grid grid-cols-2 gap-2.5 p-2.5 text-[11px] font-mono tabular-nums mb-3">
          <div>
            <span className="text-[#9AA9A2] text-[10px] block">EXPOSED</span>
            <span className="text-[#F5F8F6] font-bold">
              {formatCompactNumber(impact.affectedPopulation)}
            </span>
          </div>
          <div>
            <span className="text-[#9AA9A2] text-[10px] block">DISPLACED</span>
            <span className="text-orange-300 font-bold">
              {formatCompactNumber(impact.displacedCount)}
            </span>
          </div>
          {telemetry.waterLevelMeters !== undefined && (
            <div>
              <span className="text-[#9AA9A2] text-[10px] block">WATER LEVEL</span>
              <span className="text-[#5ED29C] font-bold">{telemetry.waterLevelMeters} m</span>
            </div>
          )}
          {telemetry.windSpeedKph !== undefined && (
            <div>
              <span className="text-[#9AA9A2] text-[10px] block">WIND SPEED</span>
              <span className="text-[#53D9D0] font-bold">{telemetry.windSpeedKph} km/h</span>
            </div>
          )}
          {telemetry.magnitude !== undefined && (
            <div>
              <span className="text-[#9AA9A2] text-[10px] block">MAGNITUDE</span>
              <span className="text-yellow-300 font-bold">{telemetry.magnitude} M</span>
            </div>
          )}
          {telemetry.containmentPercentage !== undefined && (
            <div>
              <span className="text-[#9AA9A2] text-[10px] block">CONTAINMENT</span>
              <span className="text-orange-300 font-bold">
                {telemetry.containmentPercentage}%
              </span>
            </div>
          )}
        </div>

        <p className="text-xs text-[#9AA9A2] mb-3 line-clamp-2 leading-relaxed">
          {incident.aiSummary}
        </p>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.07] text-[11px] text-[#9AA9A2] font-mono tabular-nums">
          <span>Updated {formatTimeAgo(incident.updatedAt)}</span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(incident);
            }}
            className="px-3 py-1 rounded-lg bg-[#10201A] hover:bg-[#5ED29C] text-[#F5F8F6] hover:text-[#070B0A] border border-white/15 hover:border-[#5ED29C] font-sans font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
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
