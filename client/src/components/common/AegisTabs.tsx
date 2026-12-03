import { useId } from 'react';
import { motion } from 'motion/react';
import { MOTION_SPRINGS } from '../../utils/motionTokens';

export interface AegisTabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface AegisTabsProps<T extends string> {
  options: readonly AegisTabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  size?: 'xs' | 'sm';
  className?: string;
  ariaLabel?: string;
}

export function AegisTabs<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  className = '',
  ariaLabel = 'Filter options',
}: AegisTabsProps<T>) {
  const instanceId = useId();
  const padClass = size === 'xs' ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px]';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0A100E] border border-white/10 ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative ${padClass} rounded-lg font-sans font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer select-none whitespace-nowrap ${
              active ? 'text-[#070B0A] font-semibold' : 'text-[#9AA9A2] hover:text-[#F5F8F6]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`aegis-tab-${instanceId}`}
                transition={MOTION_SPRINGS.reticle}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#5ED29C] to-[#53D9D0] pointer-events-none"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {opt.count !== undefined && (
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active ? 'text-[#070B0A]/80' : 'text-[#9AA9A2]/80'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
