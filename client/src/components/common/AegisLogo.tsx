import React from 'react';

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
        onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ED29C]/60 rounded-lg' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-b from-[#132920] to-[#0B1210] border border-[#5ED29C]/25 group-hover:border-[#5ED29C]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-[18px] h-[18px]"
          aria-hidden="true"
        >
          <path
            d="M12 2.75 19.5 5.7v6.15c0 4.65-3.25 8.15-7.5 9.65-4.25-1.5-7.5-5-7.5-9.65V5.7L12 2.75Z"
            stroke="#5ED29C"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11.5" r="2.2" fill="#53D9D0" />
          <path
            d="M12 6.5v2.3M12 14.2v2.3M7.5 11.5h2.1M14.4 11.5h2.1"
            stroke="#9AF0C5"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>

      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-extrabold tracking-[0.18em] text-[14px] text-[#F5F8F6]">
              AEGIS
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ED29C]" aria-hidden="true" />
          </div>
          {subtitle && (
            <p className="font-sans font-medium text-[10px] tracking-[0.06em] text-[#9AA9A2] mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </Wrapper>
  );
};
