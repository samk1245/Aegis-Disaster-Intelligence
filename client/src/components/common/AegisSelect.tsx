import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

export interface AegisSelectOption<T extends string | number = string> {
  value: T;
  label: string;
  hint?: string;
}

interface AegisSelectProps<T extends string | number = string> {
  options: AegisSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  id?: string;
  icon?: React.ReactNode;
  className?: string;
  menuAlign?: 'left' | 'right';
}

export function AegisSelect<T extends string | number = string>({
  options,
  value,
  onChange,
  ariaLabel,
  id,
  icon,
  className = '',
  menuAlign = 'left',
}: AegisSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`aegis-input w-full px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer ${
          open ? 'border-[#53D9D0]/60 ring-2 ring-[#5ED29C]/15' : ''
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {icon && <span className="shrink-0 text-[#5ED29C]">{icon}</span>}
          <span className="truncate text-[13px] font-medium text-[#F5F8F6]">
            {selectedOption?.label}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#9AA9A2] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#53D9D0]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: 5, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.985 }}
            transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
            className={`absolute z-[900] mt-1.5 min-w-full w-max max-w-[300px] rounded-xl bg-[#0D1412]/98 backdrop-blur-md border border-[#5ED29C]/25 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.92)] p-1 max-h-64 overflow-y-auto ${
              menuAlign === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={String(opt.value)}
                  role="option"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#10251D] text-[#9AF0C5] font-semibold'
                      : 'text-[#F5F8F6]/85 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span className="min-w-0 truncate">
                    {opt.label}
                    {opt.hint && (
                      <span className="block text-[10px] font-mono text-[#9AA9A2] font-normal">
                        {opt.hint}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#5ED29C] shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
