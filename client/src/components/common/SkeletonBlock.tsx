import React from 'react';

interface SkeletonBlockProps {
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({ className = 'h-24 w-full rounded-2xl' }) => {
  return (
    <div
      aria-hidden="true"
      className={`aegis-skeleton border border-white/[0.06] ${className}`}
    />
  );
};
