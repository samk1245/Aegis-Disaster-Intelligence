import React from 'react';
import { Shield } from 'lucide-react';

interface AegisLogoProps {
  subtitle?: string;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export const AegisLogo: React.FC<AegisLogoProps> = ({
  subtitle,
  compact = false,
  onClick,
  className = '',
}) => {
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 text-left group ${
        onClick ? 'cursor-pointer focus:outline-none' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-[#0D1412] border border-white/15 group-hover:border-[#5ED29C]/60 transition-colors shrink-0">
        <Shield className="w-[18px] h-[18px] text-[#F4F7F5] stroke-[1.75]" />
        <span className="absolute w-1.5 h-1.5 rounded-full bg-[#5ED29C] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_8px_rgba(94,210,156,0.75)]" />
      </div>

      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-sans font-extrabold tracking-[0.2em] text-sm text-[#F4F7F5]">
              AEGIS
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ED29C]" aria-hidden="true" />
          </div>
          {subtitle && (
            <p className="font-jakarta text-[10px] tracking-[0.06em] text-white/60 mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </Wrapper>
  );
};
