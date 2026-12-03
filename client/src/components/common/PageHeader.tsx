import React from 'react';
import { RevealText } from './RevealText';
import { ScrollReveal } from './ScrollReveal';

interface PageHeaderProps {
  eyebrow: string;
  icon?: React.ReactNode;
  title: string;
  description: string;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

/**
 * Standardized command-module header across all AEGIS views.
 * - Medium uppercase eyebrow label
 * - Bold (700) Manrope responsive page heading with subtle reveal
 * - Regular Inter secondary description
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  icon,
  title,
  description,
  badges,
  actions,
  compact = false,
  className = '',
}) => {
  return (
    <ScrollReveal yOffset={14} durationMs={460} scaleFrom={0.99}>
      <section
        className={`aegis-card aegis-card-featured ${
          compact ? 'px-5 py-4' : 'p-5 sm:p-6'
        } flex flex-col xl:flex-row xl:items-center justify-between gap-4 ${className}`}
      >
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {icon && (
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#10251D] border border-[#5ED29C]/30 text-[#5ED29C] shrink-0">
                {icon}
              </span>
            )}
            <span className="eyebrow-label text-[#5ED29C]">{eyebrow}</span>
            {badges}
          </div>

          <RevealText
            as="h1"
            mode="line"
            durationMs={560}
            className="page-heading text-[#F5F8F6]"
          >
            {title}
          </RevealText>

          <p className="secondary-copy mt-1.5 max-w-2xl">{description}</p>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
        )}
      </section>
    </ScrollReveal>
  );
};
