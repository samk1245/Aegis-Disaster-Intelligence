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
  className?: string;
}

/**
 * Consistent command-module header across all AEGIS views.
 * Establishes clear typographic hierarchy:
 *  - 10-12px uppercase emerald eyebrow label
 *  - 30-46px bold responsive clamp() page heading with smooth entrance reveal
 *  - High-contrast secondary operational description
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  icon,
  title,
  description,
  badges,
  actions,
  className = '',
}) => {
  return (
    <ScrollReveal yOffset={18} durationMs={520} scaleFrom={0.99}>
      <section
        className={`aegis-card aegis-card-featured p-5 sm:p-6 flex flex-col xl:flex-row xl:items-end justify-between gap-5 ${className}`}
      >
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
            {icon && (
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#121C18] border border-[#5ED29C]/30 text-[#5ED29C] shrink-0">
                {icon}
              </span>
            )}
            <span className="eyebrow-label text-[#5ED29C]">{eyebrow}</span>
            {badges}
          </div>

          <RevealText
            as="h1"
            mode="line"
            durationMs={640}
            className="page-heading text-[#F4F7F5]"
          >
            {title}
          </RevealText>

          <p className="secondary-copy mt-2.5 max-w-2xl">{description}</p>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
        )}
      </section>
    </ScrollReveal>
  );
};
