import React, { useState } from 'react';

interface AegisTooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom';
}

export const AegisTooltip: React.FC<AegisTooltipProps> = ({
  content,
  children,
  position = 'bottom',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-[1100] px-2.5 py-1 rounded-lg bg-[#0B1210] border border-[#5ED29C]/30 text-[10px] font-mono text-[#F5F8F6] whitespace-nowrap shadow-xl transition-opacity duration-150 ${
            position === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {content}
        </span>
      )}
    </span>
  );
};
