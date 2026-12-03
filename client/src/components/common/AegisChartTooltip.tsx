import React from 'react';

interface TooltipEntry {
  name?: string;
  value?: string | number;
  color?: string;
  unit?: string;
}

interface AegisChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  unitSuffix?: string;
}

export const AegisChartTooltip: React.FC<AegisChartTooltipProps> = ({
  active,
  label,
  payload,
  unitSuffix = '',
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="min-w-[155px] rounded-xl bg-[#0B1210]/95 backdrop-blur-md border border-[#5ED29C]/25 px-3.5 py-2.5 shadow-[0_16px_36px_-12px_rgba(0,0,0,0.92)] font-mono text-[11px] tabular-nums">
      {label !== undefined && (
        <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9AA9A2] pb-1.5 mb-1.5 border-b border-white/10">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#F5F8F6]/80">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || '#5ED29C' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-bold text-[#F5F8F6]">
              {entry.value}
              {entry.unit || unitSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
