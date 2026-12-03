import React from 'react';
import { getRiskTierMeta, RiskTier } from '../../utils/disasterUtils';

export type AegisBadgeTone =
  | 'critical'
  | 'high'
  | 'moderate'
  | 'low'
  | 'safe'
  | 'accent'
  | 'cyan'
  | 'neutral'
  | 'warning';

interface AegisBadgeProps {
  children: React.ReactNode;
  tone?: AegisBadgeTone;
  dot?: boolean;
  pulseDot?: boolean;
  pill?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<AegisBadgeTone, { badge: string; dot: string }> = {
  critical: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    dot: 'bg-rose-400',
  },
  high: {
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
    dot: 'bg-orange-400',
  },
  moderate: {
    badge: 'bg-yellow-500/15 text-yellow-200 border-yellow-500/30',
    dot: 'bg-yellow-400',
  },
  low: {
    badge: 'bg-[#53D9D0]/15 text-[#53D9D0] border-[#53D9D0]/35',
    dot: 'bg-[#53D9D0]',
  },
  safe: {
    badge: 'bg-[#5ED29C]/15 text-[#9AF0C5] border-[#5ED29C]/35',
    dot: 'bg-[#5ED29C]',
  },
  accent: {
    badge: 'bg-[#10251D] text-[#9AF0C5] border-[#5ED29C]/35',
    dot: 'bg-[#5ED29C]',
  },
  cyan: {
    badge: 'bg-[#0C2122] text-[#53D9D0] border-[#53D9D0]/35',
    dot: 'bg-[#53D9D0]',
  },
  warning: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  neutral: {
    badge: 'bg-white/[0.05] text-[#9AA9A2] border-white/10',
    dot: 'bg-[#9AA9A2]',
  },
};

export const AegisBadge: React.FC<AegisBadgeProps> = ({
  children,
  tone = 'neutral',
  dot = false,
  pulseDot = false,
  pill = true,
  className = '',
}) => {
  const styles = TONE_CLASSES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 ${
        pill ? 'rounded-full' : 'rounded-md'
      } border font-mono text-[10px] font-semibold uppercase tracking-[0.06em] whitespace-nowrap ${styles.badge} ${className}`}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {pulseDot && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.dot}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${styles.dot}`} />
        </span>
      )}
      {children}
    </span>
  );
};

export const RiskTierBadge: React.FC<{
  tier: RiskTier;
  labelOverride?: string;
  dot?: boolean;
  className?: string;
}> = ({ tier, labelOverride, dot = true, className = '' }) => {
  const meta = getRiskTierMeta(tier);
  return (
    <AegisBadge tone={tier} dot={dot} pulseDot={tier === 'critical'} className={className}>
      {labelOverride || meta.label}
    </AegisBadge>
  );
};
