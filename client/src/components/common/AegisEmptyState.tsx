import React from 'react';
import { Filter } from 'lucide-react';
import { AegisButton } from './AegisButton';

interface AegisEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const AegisEmptyState: React.FC<AegisEmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 rounded-2xl border border-dashed border-white/10 bg-[#080D0B]/70 ${className}`}
    >
      <div className="w-10 h-10 rounded-xl bg-[#10251D]/70 border border-[#5ED29C]/25 flex items-center justify-center text-[#5ED29C] mb-3">
        {icon || <Filter className="w-4 h-4" />}
      </div>
      <h4 className="card-heading text-[#F5F8F6] mb-1">{title}</h4>
      {description && <p className="secondary-copy max-w-sm">{description}</p>}
      {actionLabel && onAction && (
        <AegisButton variant="secondary" size="xs" onClick={onAction} className="mt-4">
          {actionLabel}
        </AegisButton>
      )}
    </div>
  );
};
