import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { modalBackdropVariants, modalPanelVariants } from '../../utils/motionTokens';

interface AegisModalProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  badges?: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const AegisModal: React.FC<AegisModalProps> = ({
  title,
  subtitle,
  eyebrow,
  icon,
  badges,
  onClose,
  footer,
  maxWidthClass = 'max-w-3xl',
  children,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      variants={modalBackdropVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={onClose}
      className="fixed inset-0 z-[1300] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        variants={modalPanelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
        className={`aegis-card aegis-card-featured relative w-full ${maxWidthClass} max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-[#F5F8F6]`}
      >
        <div className="px-5 py-4 border-b border-white/10 bg-[#080D0B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {icon && (
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#10251D] border border-[#5ED29C]/25 shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {(eyebrow || badges) && (
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {eyebrow && <span className="eyebrow-label text-[#5ED29C]">{eyebrow}</span>}
                  {badges}
                </div>
              )}
              <h2 className="card-heading text-[#F5F8F6] truncate">{title}</h2>
              {subtitle && <p className="secondary-copy truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="p-2 rounded-xl bg-[#10201A] hover:bg-white/10 border border-white/10 text-[#9AA9A2] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">{children}</div>

        {footer && (
          <div className="px-5 py-4 border-t border-white/10 bg-[#080D0B] flex flex-wrap items-center justify-between gap-3">
            {footer}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
